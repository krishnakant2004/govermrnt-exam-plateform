const pool = require("../config/database"); 

class NotificationController {
  static async getNotifications(req, res, next) {
    try {
      const { page = 1, limit = 20, unreadOnly = false } = req.query;
      const offset = (page - 1) * limit;

      let query = `
        SELECT * FROM notifications
        WHERE user_id = $1
      `;

      const params = [req.user.id];
      let paramCount = 2;

      if (unreadOnly === 'true') {
        query += ` AND is_read = false`;
      }

      query += ` ORDER BY created_at DESC LIMIT ${paramCount} OFFSET ${paramCount + 1}`;
      params.push(limit, offset);

      const result = await pool.query(query, params);

      // Get unread count
      const unreadResult = await pool.query(
        'SELECT COUNT(*) FROM notifications WHERE user_id = $1 AND is_read = false',
        [req.user.id]
      );

      res.json({
        notifications: result.rows,
        unreadCount: parseInt(unreadResult.rows[0].count)
      });

    } catch (error) {
      next(error);
    }
  }

  static async markAsRead(req, res, next) {
    try {
      const { id } = req.params;

      await pool.query(
        `UPDATE notifications 
         SET is_read = true, read_at = CURRENT_TIMESTAMP
         WHERE id = $1 AND user_id = $2`,
        [id, req.user.id]
      );

      res.json({ message: 'Notification marked as read' });

    } catch (error) {
      next(error);
    }
  }

  static async markAllAsRead(req, res, next) {
    try {
      await pool.query(
        `UPDATE notifications 
         SET is_read = true, read_at = CURRENT_TIMESTAMP
         WHERE user_id = $1 AND is_read = false`,
        [req.user.id]
      );

      res.json({ message: 'All notifications marked as read' });

    } catch (error) {
      next(error);
    }
  }
}

module.exports = NotificationController;