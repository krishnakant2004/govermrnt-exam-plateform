const pool = require("../config/database"); 

class LeaderboardController {
  static async getOverallLeaderboard(req, res, next) {
    try {
      const { page = 1, limit = 50 } = req.query;
      const offset = (page - 1) * limit;

      const result = await pool.query(
        `SELECT 
          ROW_NUMBER() OVER (ORDER BY sp.total_points DESC, sp.practice_streak DESC) as rank,
          u.id, u.username, u.first_name, u.last_name, u.profile_picture_url,
          sp.total_points, sp.practice_streak,
          COUNT(DISTINCT ub.badge_id) as badges_count,
          CASE WHEN u.id = $1 THEN true ELSE false END as is_current_user
         FROM users u
         JOIN student_profiles sp ON u.id = sp.user_id
         LEFT JOIN user_badges ub ON u.id = ub.user_id
         WHERE u.role = 'student' AND u.status = 'active'
         GROUP BY u.id, sp.total_points, sp.practice_streak
         ORDER BY sp.total_points DESC, sp.practice_streak DESC
         LIMIT $2 OFFSET $3`,
        [req.user.id, limit, offset]
      );

      res.json({ leaderboard: result.rows });

    } catch (error) {
      next(error);
    }
  }

  static async getSubjectLeaderboard(req, res, next) {
    try {
      const { subjectId } = req.params;
      const { page = 1, limit = 50 } = req.query;
      const offset = (page - 1) * limit;

      const result = await pool.query(
        `SELECT 
          ROW_NUMBER() OVER (ORDER BY usp.accuracy_percentage DESC, usp.total_questions_attempted DESC) as rank,
          u.id, u.username, u.first_name, u.last_name, u.profile_picture_url,
          usp.total_questions_attempted, usp.correct_answers, usp.accuracy_percentage,
          CASE WHEN u.id = $1 THEN true ELSE false END as is_current_user
         FROM user_subject_performance usp
         JOIN users u ON usp.user_id = u.id
         WHERE usp.subject_id = $2 AND u.status = 'active'
         ORDER BY usp.accuracy_percentage DESC, usp.total_questions_attempted DESC
         LIMIT $3 OFFSET $4`,
        [req.user.id, subjectId, limit, offset]
      );

      res.json({ leaderboard: result.rows });

    } catch (error) {
      next(error);
    }
  }

  static async getMonthlyLeaderboard(req, res, next) {
    try {
      const { page = 1, limit = 50 } = req.query;
      const offset = (page - 1) * limit;

      const result = await pool.query(
        `SELECT 
          ROW_NUMBER() OVER (ORDER BY SUM(dp.points_earned) DESC) as rank,
          u.id, u.username, u.first_name, u.last_name, u.profile_picture_url,
          SUM(dp.points_earned) as monthly_points,
          SUM(dp.questions_attempted) as monthly_questions,
          CASE WHEN u.id = $1 THEN true ELSE false END as is_current_user
         FROM daily_performance dp
         JOIN users u ON dp.user_id = u.id
         WHERE dp.date >= DATE_TRUNC('month', CURRENT_DATE)
           AND u.status = 'active'
         GROUP BY u.id
         ORDER BY monthly_points DESC
         LIMIT $2 OFFSET $3`,
        [req.user.id, limit, offset]
      );

      res.json({ leaderboard: result.rows });

    } catch (error) {
      next(error);
    }
  }
}

module.exports = LeaderboardController;
