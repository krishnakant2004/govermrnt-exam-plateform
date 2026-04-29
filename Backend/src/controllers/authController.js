const pool = require('../config/database');
const Helpers = require('../utils/helpers');

class AuthController {
  static async register(req, res, next) {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      const { email, username, password, firstName, lastName, role = 'student' } = req.body;

      // Check if user exists
      const existingUser = await client.query(
        'SELECT id FROM users WHERE email = $1 OR username = $2',
        [email, username]
      );

      if (existingUser.rows.length > 0) {
        return res.status(409).json({ error: 'Email or username already exists' });
      }

      // Hash password
      const passwordHash = await Helpers.hashPassword(password);

      // Create user
      const userResult = await client.query(
        `INSERT INTO users (email, username, password_hash, first_name, last_name, role)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, email, username, role, created_at`,
        [email, username, passwordHash, firstName, lastName, role]
      );

      const user = userResult.rows[0];

      // Create profile based on role
      if (role === 'student') {
        await client.query(
          'INSERT INTO student_profiles (user_id) VALUES ($1)',
          [user.id]
        );
      } else if (role === 'educator') {
        await client.query(
          'INSERT INTO educator_profiles (user_id) VALUES ($1)',
          [user.id]
        );
      }

      await client.query('COMMIT');

      // Generate tokens
      const token = Helpers.generateToken(user.id, user.role);
      const refreshToken = Helpers.generateRefreshToken(user.id);

      res.status(201).json({
        message: 'Registration successful',
        user: Helpers.sanitizeUser(user),
        token,
        refreshToken
      });

    } catch (error) {
      await client.query('ROLLBACK');
      next(error);
    } finally {
      client.release();
    }
  }

  static async login(req, res, next) {
    try {
      const { email, password } = req.body;

      // Find user
      const result = await pool.query(
        `SELECT u.*, sp.target_exam, sp.total_points, sp.practice_streak
         FROM users u
         LEFT JOIN student_profiles sp ON u.id = sp.user_id
         WHERE u.email = $1`,
        [email]
      );

      if (result.rows.length === 0) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const user = result.rows[0];

      // Check password
      const isValid = await Helpers.comparePassword(password, user.password_hash);
      
      if (!isValid) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      // Check user status
      if (user.status !== 'active') {
        return res.status(403).json({ error: 'Account is not active' });
      }

      // Update last login
      await pool.query(
        'UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = $1',
        [user.id]
      );

      // Generate tokens
      const token = Helpers.generateToken(user.id, user.role);
      const refreshToken = Helpers.generateRefreshToken(user.id);

      res.json({
        message: 'Login successful',
        user: Helpers.sanitizeUser(user),
        token,
        refreshToken
      });

    } catch (error) {
      next(error);
    }
  }

  static async getProfile(req, res, next) {
    try {
      const userId = req.user.id;

      let query;
      if (req.user.role === 'student') {
        query = `
          SELECT u.*, sp.*,
                 COUNT(DISTINCT ps.id) as total_practice_sessions,
                 COUNT(DISTINCT cp.contest_id) as contests_participated,
                 COUNT(DISTINCT ub.badge_id) as badges_earned
          FROM users u
          LEFT JOIN student_profiles sp ON u.id = sp.user_id
          LEFT JOIN practice_sessions ps ON u.id = ps.user_id
          LEFT JOIN contest_participants cp ON u.id = cp.user_id
          LEFT JOIN user_badges ub ON u.id = ub.user_id
          WHERE u.id = $1
          GROUP BY u.id, sp.id
        `;
      } else if (req.user.role === 'educator') {
        query = `
          SELECT u.*, ep.*,
                 COUNT(DISTINCT q.id) as questions_created,
                 COUNT(DISTINCT c.id) as contests_created
          FROM users u
          LEFT JOIN educator_profiles ep ON u.id = ep.user_id
          LEFT JOIN questions q ON u.id = q.created_by
          LEFT JOIN contests c ON u.id = c.created_by
          WHERE u.id = $1
          GROUP BY u.id, ep.id
        `;
      } else {
        query = 'SELECT * FROM users WHERE id = $1';
      }

      const result = await pool.query(query, [userId]);
      
      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json({
        profile: Helpers.sanitizeUser(result.rows[0])
      });

    } catch (error) {
      next(error);
    }
  }

  static async updateProfile(req, res, next) {
    try {
      const userId = req.user.id;
      const updates = req.body;

      const allowedFields = ['first_name', 'last_name', 'phone', 'profile_picture_url'];
      const fields = [];
      const values = [];
      let paramCount = 1;

      Object.keys(updates).forEach(key => {
        if (allowedFields.includes(key)) {
          fields.push(`${key} = $${paramCount}`);
          values.push(updates[key]);
          paramCount++;
        }
      });

      if (fields.length === 0) {
        return res.status(400).json({ error: 'No valid fields to update' });
      }

      values.push(userId);

      const query = `
        UPDATE users 
        SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
        WHERE id = $${paramCount}
        RETURNING *
      `;

      const result = await pool.query(query, values);

      res.json({
        message: 'Profile updated successfully',
        user: Helpers.sanitizeUser(result.rows[0])
      });

    } catch (error) {
      next(error);
    }
  }
}

module.exports = AuthController;