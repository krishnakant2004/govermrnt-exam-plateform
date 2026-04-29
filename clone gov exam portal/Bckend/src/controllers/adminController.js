const pool = require("../config/database"); 

class AdminController {
  static async getDashboardStats(req, res, next) {
    try {
      const stats = await pool.query(`
        SELECT 
          (SELECT COUNT(*) FROM users WHERE role = 'student') as total_students,
          (SELECT COUNT(*) FROM users WHERE role = 'educator') as total_educators,
          (SELECT COUNT(*) FROM questions WHERE status = 'published') as total_questions,
          (SELECT COUNT(*) FROM questions WHERE status = 'under_review') as pending_questions,
          (SELECT COUNT(*) FROM contests WHERE status = 'scheduled') as upcoming_contests,
          (SELECT COUNT(*) FROM contests WHERE status = 'ongoing') as ongoing_contests,
          (SELECT COUNT(*) FROM contest_participants WHERE submitted_at IS NOT NULL) as total_contest_submissions,
          (SELECT COUNT(*) FROM practice_sessions WHERE ended_at IS NOT NULL) as total_practice_sessions
      `);

      // Recent activity
      const recentUsers = await pool.query(
        `SELECT id, username, email, role, created_at 
         FROM users 
         ORDER BY created_at DESC 
         LIMIT 10`
      );

      const recentQuestions = await pool.query(
        `SELECT q.id, q.question_text, q.status, q.created_at, u.username as created_by
         FROM questions q
         JOIN users u ON q.created_by = u.id
         ORDER BY q.created_at DESC
         LIMIT 10`
      );

      res.json({
        stats: stats.rows[0],
        recentUsers: recentUsers.rows,
        recentQuestions: recentQuestions.rows
      });

    } catch (error) {
      next(error);
    }
  }

  static async getAllUsers(req, res, next) {
    try {
      const { page = 1, limit = 20, role, status, search } = req.query;
      const offset = (page - 1) * limit;

      const conditions = [];
      const params = [];
      let paramCount = 1;

      if (role) {
        conditions.push(`u.role = ${paramCount}`);
        params.push(role);
        paramCount++;
      }

      if (status) {
        conditions.push(`u.status = ${paramCount}`);
        params.push(status);
        paramCount++;
      }

      if (search) {
        conditions.push(`(u.username ILIKE ${paramCount} OR u.email ILIKE ${paramCount} OR u.first_name ILIKE ${paramCount})`);
        params.push(`%${search}%`);
        paramCount++;
      }

      const whereClause = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';

      const query = `
        SELECT u.id, u.email, u.username, u.first_name, u.last_name, 
               u.role, u.status, u.created_at, u.last_login_at
        FROM users u
        ${whereClause}
        ORDER BY u.created_at DESC
        LIMIT ${paramCount} OFFSET ${paramCount + 1}
      `;

      params.push(limit, offset);

      const result = await pool.query(query, params);

      const countQuery = `SELECT COUNT(*) FROM users u ${whereClause}`;
      const countResult = await pool.query(countQuery, params.slice(0, -2));

      res.json({
        users: result.rows,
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

  static async updateUserStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const validStatuses = ['active', 'inactive', 'suspended', 'pending'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
      }

      const result = await pool.query(
        `UPDATE users 
         SET status = $1, updated_at = CURRENT_TIMESTAMP
         WHERE id = $2
         RETURNING *`,
        [status, id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json({
        message: 'User status updated successfully',
        user: Helpers.sanitizeUser(result.rows[0])
      });

    } catch (error) {
      next(error);
    }
  }

  static async deleteUser(req, res, next) {
    try {
      const { id } = req.params;

      if (id === req.user.id) {
        return res.status(400).json({ error: 'Cannot delete your own account' });
      }

      await pool.query('DELETE FROM users WHERE id = $1', [id]);

      res.json({ message: 'User deleted successfully' });

    } catch (error) {
      next(error);
    }
  }

  static async getPendingQuestions(req, res, next) {
    try {
      const { page = 1, limit = 20 } = req.query;
      const offset = (page - 1) * limit;

      const result = await pool.query(
        `SELECT q.*, 
                s.name as subject_name,
                t.name as topic_name,
                u.username as created_by_username
         FROM questions q
         LEFT JOIN subjects s ON q.subject_id = s.id
         LEFT JOIN topics t ON q.topic_id = t.id
         JOIN users u ON q.created_by = u.id
         WHERE q.status = 'under_review'
         ORDER BY q.created_at DESC
         LIMIT $1 OFFSET $2`,
        [limit, offset]
      );

      const countResult = await pool.query(
        "SELECT COUNT(*) FROM questions WHERE status = 'under_review'"
      );

      res.json({
        questions: result.rows,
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

  static async bulkApproveQuestions(req, res, next) {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      const { questionIds } = req.body;

      if (!Array.isArray(questionIds) || questionIds.length === 0) {
        return res.status(400).json({ error: 'Invalid question IDs' });
      }

      const result = await client.query(
        `UPDATE questions 
         SET status = 'published', 
             approved_by = $1, 
             approved_at = CURRENT_TIMESTAMP
         WHERE id = ANY($2::uuid[])
         RETURNING id`,
        [req.user.id, questionIds]
      );

      await client.query('COMMIT');

      res.json({
        message: `${result.rows.length} questions approved successfully`,
        approvedCount: result.rows.length
      });

    } catch (error) {
      await client.query('ROLLBACK');
      next(error);
    } finally {
      client.release();
    }
  }

  static async getSystemSettings(req, res, next) {
    try {
      const result = await pool.query(
        'SELECT * FROM system_settings ORDER BY setting_key'
      );

      const settings = {};
      result.rows.forEach(row => {
        settings[row.setting_key] = row.setting_value;
      });

      res.json({ settings });

    } catch (error) {
      next(error);
    }
  }

  static async updateSystemSetting(req, res, next) {
    try {
      const { key, value } = req.body;

      const result = await pool.query(
        `INSERT INTO system_settings (setting_key, setting_value, updated_by)
         VALUES ($1, $2, $3)
         ON CONFLICT (setting_key)
         DO UPDATE SET 
           setting_value = $2,
           updated_by = $3,
           updated_at = CURRENT_TIMESTAMP
         RETURNING *`,
        [key, value, req.user.id]
      );

      res.json({
        message: 'Setting updated successfully',
        setting: result.rows[0]
      });

    } catch (error) {
      next(error);
    }
  }

  static async getAuditLogs(req, res, next) {
    try {
      const { page = 1, limit = 50, userId, action, entityType } = req.query;
      const offset = (page - 1) * limit;

      const conditions = [];
      const params = [];
      let paramCount = 1;

      if (userId) {
        conditions.push(`user_id = ${paramCount}`);
        params.push(userId);
        paramCount++;
      }

      if (action) {
        conditions.push(`action = ${paramCount}`);
        params.push(action);
        paramCount++;
      }

      if (entityType) {
        conditions.push(`entity_type = ${paramCount}`);
        params.push(entityType);
        paramCount++;
      }

      const whereClause = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';

      const query = `
        SELECT al.*, u.username
        FROM audit_logs al
        LEFT JOIN users u ON al.user_id = u.id
        ${whereClause}
        ORDER BY al.created_at DESC
        LIMIT ${paramCount} OFFSET ${paramCount + 1}
      `;

      params.push(limit, offset);

      const result = await pool.query(query, params);

      res.json({ logs: result.rows });

    } catch (error) {
      next(error);
    }
  }

  static async exportData(req, res, next) {
    try {
      const { type } = req.query; // users, questions, contests, etc.

      let query;
      let filename;

      switch (type) {
        case 'users':
          query = `
            SELECT u.*, sp.target_exam, sp.total_points, sp.practice_streak
            FROM users u
            LEFT JOIN student_profiles sp ON u.id = sp.user_id
            WHERE u.role = 'student'
          `;
          filename = 'users_export.csv';
          break;

        case 'questions':
          query = `
            SELECT q.*, s.name as subject_name, t.name as topic_name
            FROM questions q
            LEFT JOIN subjects s ON q.subject_id = s.id
            LEFT JOIN topics t ON q.topic_id = t.id
            WHERE q.status = 'published'
          `;
          filename = 'questions_export.csv';
          break;

        case 'contests':
          query = `
            SELECT c.*, COUNT(cp.id) as participants
            FROM contests c
            LEFT JOIN contest_participants cp ON c.id = cp.contest_id
            GROUP BY c.id
          `;
          filename = 'contests_export.csv';
          break;

        default:
          return res.status(400).json({ error: 'Invalid export type' });
      }

      const result = await pool.query(query);

      // Convert to CSV
      const csv = convertToCSV(result.rows);

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.send(csv);

    } catch (error) {
      next(error);
    }
  }
}

function convertToCSV(data) {
  if (data.length === 0) return '';

  const headers = Object.keys(data[0]);
  const csvRows = [headers.join(',')];

  for (const row of data) {
    const values = headers.map(header => {
      const value = row[header];
      return typeof value === 'string' ? `"${value.replace(/"/g, '""')}"` : value;
    });
    csvRows.push(values.join(','));
  }

  return csvRows.join('\n');
}

module.exports = AdminController;