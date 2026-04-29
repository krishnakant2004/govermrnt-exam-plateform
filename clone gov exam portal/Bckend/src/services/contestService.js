const pool = require("../config/database"); 

class ContestService {
  // Update contest statuses based on time
  static async updateContestStatuses() {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      // Update contests to 'ongoing' if start time has passed
      await client.query(
        `UPDATE contests 
         SET status = 'ongoing'
         WHERE status = 'scheduled' 
         AND start_time <= CURRENT_TIMESTAMP
         AND end_time > CURRENT_TIMESTAMP`
      );

      // Get contests that ended
      const endedContests = await client.query(
        `SELECT id FROM contests
         WHERE status = 'ongoing' 
         AND end_time <= CURRENT_TIMESTAMP`
      );

      // Process ended contests
      for (const contest of endedContests.rows) {
        // Calculate rankings
        await ContestController.calculateRankings(contest.id);

        // Send notifications to participants
        await this.notifyContestResults(contest.id);
      }

      await client.query('COMMIT');
      console.log('Contest statuses updated');
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error updating contest statuses:', error);
    } finally {
      client.release();
    }
  }

  static async notifyContestResults(contestId) {
    try {
      const participants = await pool.query(
        `SELECT cp.user_id, cp.rank, cp.total_score, c.title
         FROM contest_participants cp
         JOIN contests c ON cp.contest_id = c.id
         WHERE cp.contest_id = $1 AND cp.submitted_at IS NOT NULL`,
        [contestId]
      );

      for (const participant of participants.rows) {
        await pool.query(
          `INSERT INTO notifications (user_id, type, title, message, link)
           VALUES ($1, 'contest_result', 'Contest Results Available', $2, $3)`,
          [
            participant.user_id,
            `Your results for "${participant.title}" are available. Rank: ${participant.rank}`,
            `/contests/${contestId}/results`
          ]
        );
      }
    } catch (error) {
      console.error('Error notifying contest results:', error);
    }
  }

  // Send reminders for upcoming contests
  static async sendContestReminders() {
    try {
      // Get contests starting in next hour
      const contests = await pool.query(
        `SELECT id, title, start_time
         FROM contests
         WHERE status = 'scheduled'
         AND start_time BETWEEN CURRENT_TIMESTAMP AND CURRENT_TIMESTAMP + INTERVAL '1 hour'`
      );

      for (const contest of contests.rows) {
        // Get registered participants
        const participants = await pool.query(
          'SELECT user_id FROM contest_participants WHERE contest_id = $1',
          [contest.id]
        );

        for (const participant of participants.rows) {
          await pool.query(
            `INSERT INTO notifications (user_id, type, title, message, link)
             VALUES ($1, 'contest_reminder', 'Contest Starting Soon', $2, $3)`,
            [
              participant.user_id,
              `"${contest.title}" is starting in less than an hour!`,
              `/contests/${contest.id}`
            ]
          );
        }
      }

      console.log('Contest reminders sent');
    } catch (error) {
      console.error('Error sending contest reminders:', error);
    }
  }
}

module.exports = ContestService;