const BadgeController = require('../controllers/badgeController');

class BadgeService {
  // This service runs as a background job to check and award badges
  static async processBadgeChecks() {
    try {
      // Get all active students who practiced today
      const result = await pool.query(
        `SELECT DISTINCT user_id 
         FROM daily_performance 
         WHERE date = CURRENT_DATE`
      );

      // Check badges for each user
      for (const row of result.rows) {
        await BadgeController.checkAndAwardBadges(row.user_id);
      }

      console.log('Badge checks completed');
    } catch (error) {
      console.error('Error processing badge checks:', error);
    }
  }

  // Check for subject mastery badges
  static async checkSubjectMasteryBadges(userId, subjectId) {
    const client = await pool.connect();
    
    try {
      const result = await client.query(
        `SELECT s.name, usp.accuracy_percentage, usp.total_questions_attempted
         FROM user_subject_performance usp
         JOIN subjects s ON usp.subject_id = s.id
         WHERE usp.user_id = $1 AND usp.subject_id = $2`,
        [userId, subjectId]
      );

      if (result.rows.length === 0) return;

      const perf = result.rows[0];

      // Award mastery badge if 90%+ accuracy and 100+ questions
      if (perf.accuracy_percentage >= 90 && perf.total_questions_attempted >= 100) {
        const badgeName = `${perf.name} Master`;
        
        await client.query(
          `INSERT INTO user_badges (user_id, badge_id)
           SELECT $1, id FROM badges WHERE name = $2
           ON CONFLICT (user_id, badge_id) DO NOTHING`,
          [userId, badgeName]
        );

        // Create notification
        await client.query(
          `INSERT INTO notifications (user_id, type, title, message)
           VALUES ($1, 'badge_earned', 'New Badge Earned!', $2)`,
          [userId, `You've earned the ${badgeName} badge!`]
        );
      }

    } catch (error) {
      console.error('Error checking subject mastery badges:', error);
    } finally {
      client.release();
    }
  }
}

module.exports = BadgeService;