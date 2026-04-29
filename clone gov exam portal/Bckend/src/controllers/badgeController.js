const pool = require("../config/database"); 

class BadgeController {
  static async getAllBadges(req, res, next) {
    try {
      const result = await pool.query(
        `SELECT b.*,
                EXISTS(
                  SELECT 1 FROM user_badges 
                  WHERE badge_id = b.id AND user_id = $1
                ) as is_earned
         FROM badges b
         WHERE b.is_active = true
         ORDER BY b.rarity, b.name`,
        [req.user.id]
      );

      res.json({ badges: result.rows });

    } catch (error) {
      next(error);
    }
  }

  static async getMyBadges(req, res, next) {
    try {
      const result = await pool.query(
        `SELECT b.*, ub.earned_at, ub.progress
         FROM user_badges ub
         JOIN badges b ON ub.badge_id = b.id
         WHERE ub.user_id = $1
         ORDER BY ub.earned_at DESC`,
        [req.user.id]
      );

      res.json({ badges: result.rows });

    } catch (error) {
      next(error);
    }
  }

  // Helper method to check and award badges
  static async checkAndAwardBadges(userId) {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      // Get user stats
      const statsResult = await client.query(
        `SELECT 
          sp.practice_streak,
          COUNT(DISTINCT ps.id) as total_sessions,
          SUM(ps.total_questions) as total_questions,
          COUNT(DISTINCT usp.subject_id) as subjects_practiced
         FROM student_profiles sp
         LEFT JOIN practice_sessions ps ON sp.user_id = ps.user_id
         LEFT JOIN user_subject_performance usp ON sp.user_id = usp.user_id
         WHERE sp.user_id = $1
         GROUP BY sp.practice_streak`,
        [userId]
      );

      const stats = statsResult.rows[0];
      const badgesToAward = [];

      // Check various badge criteria
      if (stats.total_questions >= 10) {
        badgesToAward.push('First Steps');
      }

      if (stats.practice_streak >= 7) {
        badgesToAward.push('Consistent Learner');
      }

      if (stats.total_questions >= 1000) {
        badgesToAward.push('Bookworm');
      }

      // Award badges
      for (const badgeName of badgesToAward) {
        await client.query(
          `INSERT INTO user_badges (user_id, badge_id)
           SELECT $1, id FROM badges WHERE name = $2
           ON CONFLICT (user_id, badge_id) DO NOTHING`,
          [userId, badgeName]
        );
      }

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error awarding badges:', error);
    } finally {
      client.release();
    }
  }
}

module.exports = BadgeController;
