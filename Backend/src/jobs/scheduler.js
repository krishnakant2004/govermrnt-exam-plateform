const cron = require('node-cron');
const BadgeService = require('../services/badgeService');
const ContestService = require('../services/contestService');
const pool = require("../config/database"); 

class JobScheduler {
  static initialize() {
    // Update contest statuses every minute
    cron.schedule('* * * * *', async () => {
      await ContestService.updateContestStatuses();
    });

    // Send contest reminders every 30 minutes
    cron.schedule('*/30 * * * *', async () => {
      await ContestService.sendContestReminders();
    });

    // Process badge checks daily at midnight
    cron.schedule('0 0 * * *', async () => {
      await BadgeService.processBadgeChecks();
    });

    // Check for broken streaks daily at 1 AM
    cron.schedule('0 1 * * *', async () => {
      await this.checkStreaks();
    });

    console.log('Background jobs initialized');
  }

  static async checkStreaks() {
    try {
      // Reset streaks for users who didn't practice yesterday
      await pool.query(
        `UPDATE student_profiles
         SET practice_streak = 0
         WHERE last_practice_date < CURRENT_DATE - INTERVAL '1 day'
         AND practice_streak > 0`
      );

      console.log('Streak checks completed');
    } catch (error) {
      console.error('Error checking streaks:', error);
    }
  }
}

module.exports = JobScheduler;
