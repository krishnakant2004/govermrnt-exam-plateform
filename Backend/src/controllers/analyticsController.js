const pool = require("../config/database"); 

class AnalyticsController {
  static async getDashboard(req, res, next) {
    try {
      const userId = req.user.id;

      // Get overall stats
      const statsResult = await pool.query(
        `SELECT 
          sp.total_study_hours,
          sp.practice_streak,
          sp.longest_streak,
          sp.total_points,
          COUNT(DISTINCT ps.id) as total_practice_sessions,
          SUM(ps.correct_answers) as total_correct,
          SUM(ps.total_questions) as total_attempted,
          COUNT(DISTINCT cp.contest_id) as contests_participated,
          COUNT(DISTINCT ub.badge_id) as badges_earned
         FROM student_profiles sp
         LEFT JOIN practice_sessions ps ON sp.user_id = ps.user_id AND ps.ended_at IS NOT NULL
         LEFT JOIN contest_participants cp ON sp.user_id = cp.user_id AND cp.submitted_at IS NOT NULL
         LEFT JOIN user_badges ub ON sp.user_id = ub.user_id
         WHERE sp.user_id = $1
         GROUP BY sp.id`,
        [userId]
      );

      const stats = statsResult.rows[0] || {};

      // Get subject-wise performance
      const subjectPerf = await pool.query(
        `SELECT s.name as subject_name, 
                usp.total_questions_attempted,
                usp.correct_answers,
                usp.accuracy_percentage
         FROM user_subject_performance usp
         JOIN subjects s ON usp.subject_id = s.id
         WHERE usp.user_id = $1
         ORDER BY s.display_order`,
        [userId]
      );

      // Get recent activity
      const recentActivity = await pool.query(
        `SELECT date, questions_attempted, correct_answers, accuracy_percentage, study_time_minutes
         FROM daily_performance
         WHERE user_id = $1
         ORDER BY date DESC
         LIMIT 30`,
        [userId]
      );

      // Get recent badges
      const recentBadges = await pool.query(
        `SELECT b.name, b.description, b.icon_url, ub.earned_at
         FROM user_badges ub
         JOIN badges b ON ub.badge_id = b.id
         WHERE ub.user_id = $1
         ORDER BY ub.earned_at DESC
         LIMIT 5`,
        [userId]
      );

      res.json({
        overview: {
          totalStudyHours: parseFloat(stats.total_study_hours || 0),
          currentStreak: parseInt(stats.practice_streak || 0),
          longestStreak: parseInt(stats.longest_streak || 0),
          totalPoints: parseInt(stats.total_points || 0),
          totalPracticeSessions: parseInt(stats.total_practice_sessions || 0),
          totalQuestionsAttempted: parseInt(stats.total_attempted || 0),
          totalCorrectAnswers: parseInt(stats.total_correct || 0),
          overallAccuracy: Helpers.calculateAccuracy(stats.total_correct, stats.total_attempted),
          contestsParticipated: parseInt(stats.contests_participated || 0),
          badgesEarned: parseInt(stats.badges_earned || 0)
        },
        subjectPerformance: subjectPerf.rows,
        recentActivity: recentActivity.rows,
        recentBadges: recentBadges.rows
      });

    } catch (error) {
      next(error);
    }
  }

  static async getSubjectPerformance(req, res, next) {
    try {
      const result = await pool.query(
        `SELECT s.name as subject_name,
                s.code as subject_code,
                usp.total_questions_attempted,
                usp.correct_answers,
                usp.accuracy_percentage,
                usp.average_time_seconds,
                usp.last_practiced_at
         FROM user_subject_performance usp
         JOIN subjects s ON usp.subject_id = s.id
         WHERE usp.user_id = $1
         ORDER BY s.display_order`,
        [req.user.id]
      );

      res.json({ subjectPerformance: result.rows });

    } catch (error) {
      next(error);
    }
  }

  static async getTopicPerformance(req, res, next) {
    try {
      const { subjectId } = req.query;

      let query = `
        SELECT t.name as topic_name,
               s.name as subject_name,
               utp.total_questions_attempted,
               utp.correct_answers,
               utp.accuracy_percentage,
               utp.strength_level,
               utp.last_practiced_at
        FROM user_topic_performance utp
        JOIN topics t ON utp.topic_id = t.id
        JOIN subjects s ON t.subject_id = s.id
        WHERE utp.user_id = $1
      `;

      const params = [req.user.id];

      if (subjectId) {
        query += ' AND t.subject_id = $2';
        params.push(subjectId);
      }

      query += ' ORDER BY utp.accuracy_percentage DESC';

      const result = await pool.query(query, params);

      res.json({ topicPerformance: result.rows });

    } catch (error) {
      next(error);
    }
  }

  static async getProgressTrends(req, res, next) {
    try {
      const { days = 30 } = req.query;

      const result = await pool.query(
        `SELECT date,
                questions_attempted,
                correct_answers,
                accuracy_percentage,
                study_time_minutes,
                points_earned
         FROM daily_performance
         WHERE user_id = $1 AND date >= CURRENT_DATE - INTERVAL '${parseInt(days)} days'
         ORDER BY date ASC`,
        [req.user.id]
      );

      res.json({ trends: result.rows });

    } catch (error) {
      next(error);
    }
  }

  static async getContestHistory(req, res, next) {
    try {
      const { page = 1, limit = 20 } = req.query;
      const offset = (page - 1) * limit;

      const result = await pool.query(
        `SELECT c.title,
                c.contest_type,
                cp.total_score,
                cp.rank,
                cp.percentile,
                cp.correct_answers,
                cp.wrong_answers,
                cp.time_taken_minutes,
                cp.submitted_at
         FROM contest_participants cp
         JOIN contests c ON cp.contest_id = c.id
         WHERE cp.user_id = $1 AND cp.submitted_at IS NOT NULL
         ORDER BY cp.submitted_at DESC
         LIMIT $2 OFFSET $3`,
        [req.user.id, limit, offset]
      );

      const countResult = await pool.query(
        'SELECT COUNT(*) FROM contest_participants WHERE user_id = $1 AND submitted_at IS NOT NULL',
        [req.user.id]
      );

      res.json({
        contests: result.rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: parseInt(countResult.rows[0].count),
          pages: Math.ceil(countResult.rows[0].count / limit)
        }
      });

    } catch (error) {
      next(error);
    }
  }
}

module.exports = AnalyticsController;