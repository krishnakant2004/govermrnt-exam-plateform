// ============================================
// GOVERNMENT EXAM PREPARATION PLATFORM
// Complete Node.js Backend Implementation
// ============================================

// ============================================
// FILE: package.json
// ============================================
/*
{
  "name": "exam-platform-backend",
  "version": "1.0.0",
  "description": "Government Exam Preparation Platform Backend",
  "main": "src/server.js",
  "scripts": {
    "start": "node src/server.js",
    "dev": "nodemon src/server.js",
    "test": "jest"
  },
  "dependencies": {
    "express": "^4.18.2",
    "pg": "^8.11.3",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.2",
    "dotenv": "^16.3.1",
    "cors": "^2.8.5",
    "helmet": "^7.1.0",
    "express-rate-limit": "^7.1.5",
    "express-validator": "^7.0.1",
    "multer": "^1.4.5-lts.1",
    "uuid": "^9.0.1",
    "morgan": "^1.10.0",
    "compression": "^1.7.4",
    "joi": "^17.11.0"
  },
  "devDependencies": {
    "nodemon": "^3.0.2",
    "jest": "^29.7.0"
  }
}
*/

// ============================================
// FILE: .env.example
// ============================================
/*
NODE_ENV=development
PORT=5000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=exam_platform
DB_USER=postgres
DB_PASSWORD=your_password

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your_refresh_token_secret
JWT_REFRESH_EXPIRE=30d

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads

# Email (for future notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_password

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000
*/

// ============================================
// FILE: src/config/database.js
// ============================================

const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('connect', () => {
  console.log('Database connected successfully');
});

pool.on('error', (err) => {
  console.error('Unexpected database error:', err);
  process.exit(-1);
});

module.exports = pool;

// ============================================
// FILE: src/config/constants.js
// ============================================

module.exports = {
  USER_ROLES: {
    ADMIN: 'admin',
    EDUCATOR: 'educator',
    STUDENT: 'student'
  },
  USER_STATUS: {
    ACTIVE: 'active',
    INACTIVE: 'inactive',
    SUSPENDED: 'suspended',
    PENDING: 'pending'
  },
  QUESTION_DIFFICULTY: {
    EASY: 'easy',
    MEDIUM: 'medium',
    HARD: 'hard',
    EXPERT: 'expert'
  },
  CONTEST_STATUS: {
    DRAFT: 'draft',
    SCHEDULED: 'scheduled',
    ONGOING: 'ongoing',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled'
  },
  CONTEST_VISIBILITY: {
    PUBLIC: 'public',
    PRIVATE: 'private',
    RESTRICTED: 'restricted'
  },
  NOTIFICATION_TYPES: {
    CONTEST_REMINDER: 'contest_reminder',
    CONTEST_RESULT: 'contest_result',
    BADGE_EARNED: 'badge_earned',
    ACHIEVEMENT_UNLOCKED: 'achievement_unlocked',
    NEW_FOLLOWER: 'new_follower',
    MESSAGE_RECEIVED: 'message_received',
    GROUP_INVITE: 'group_invite',
    COMMENT_REPLY: 'comment_reply',
    STREAK_REMINDER: 'streak_reminder'
  }
};

// ============================================
// FILE: src/middleware/auth.js
// ============================================

const jwt = require('jsonwebtoken');
const pool = require('../config/database');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ error: 'No authentication token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const result = await pool.query(
      'SELECT id, email, username, role, status FROM users WHERE id = $1',
      [decoded.id]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'User not found' });
    }

    const user = result.rows[0];

    if (user.status !== 'active') {
      return res.status(403).json({ error: 'Account is not active' });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired' });
    }
    res.status(500).json({ error: 'Authentication failed' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        error: 'Access denied. Insufficient permissions.' 
      });
    }
    next();
  };
};

module.exports = { auth, authorize };

// ============================================
// FILE: src/middleware/errorHandler.js
// ============================================

const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Validation Error',
      details: err.details
    });
  }

  if (err.code === '23505') { // PostgreSQL unique violation
    return res.status(409).json({
      error: 'Duplicate entry',
      message: 'Resource already exists'
    });
  }

  if (err.code === '23503') { // PostgreSQL foreign key violation
    return res.status(400).json({
      error: 'Invalid reference',
      message: 'Referenced resource does not exist'
    });
  }

  res.status(err.statusCode || 500).json({
    error: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = errorHandler;

// ============================================
// FILE: src/middleware/validator.js
// ============================================

const Joi = require('joi');

const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false });
    
    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));
      
      return res.status(400).json({
        error: 'Validation failed',
        details: errors
      });
    }
    
    next();
  };
};

// Validation Schemas
const schemas = {
  register: Joi.object({
    email: Joi.string().email().required(),
    username: Joi.string().alphanum().min(3).max(50).required(),
    password: Joi.string().min(6).required(),
    firstName: Joi.string().max(100),
    lastName: Joi.string().max(100),
    role: Joi.string().valid('student', 'educator').default('student')
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  }),

  createQuestion: Joi.object({
    subjectId: Joi.string().uuid().required(),
    topicId: Joi.string().uuid(),
    questionText: Joi.string().required(),
    optionA: Joi.string().required(),
    optionB: Joi.string().required(),
    optionC: Joi.string(),
    optionD: Joi.string(),
    optionE: Joi.string(),
    correctAnswer: Joi.string().valid('A', 'B', 'C', 'D', 'E').required(),
    explanation: Joi.string(),
    difficulty: Joi.string().valid('easy', 'medium', 'hard', 'expert'),
    tags: Joi.array().items(Joi.string()),
    timeLimitSeconds: Joi.number().min(10).max(600),
    examTypeIds: Joi.array().items(Joi.string().uuid())
  }),

  createContest: Joi.object({
    title: Joi.string().min(5).max(255).required(),
    description: Joi.string(),
    examTypeId: Joi.string().uuid(),
    contestType: Joi.string().valid('practice', 'mock_test', 'contest', 'championship'),
    visibility: Joi.string().valid('public', 'private', 'restricted'),
    startTime: Joi.date().iso().required(),
    endTime: Joi.date().iso().greater(Joi.ref('startTime')).required(),
    durationMinutes: Joi.number().min(1).max(300).required(),
    questionIds: Joi.array().items(Joi.string().uuid()).min(1).required(),
    negativeMarking: Joi.boolean(),
    negativeMarksPerQuestion: Joi.number().min(0).max(1)
  })
};

module.exports = { validateRequest, schemas };

// ============================================
// FILE: src/utils/helpers.js
// ============================================

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

class Helpers {
  static async hashPassword(password) {
    return await bcrypt.hash(password, 10);
  }

  static async comparePassword(password, hash) {
    return await bcrypt.compare(password, hash);
  }

  static generateToken(userId, role) {
    return jwt.sign(
      { id: userId, role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE }
    );
  }

  static generateRefreshToken(userId) {
    return jwt.sign(
      { id: userId },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: process.env.JWT_REFRESH_EXPIRE }
    );
  }

  static calculateAccuracy(correct, total) {
    if (total === 0) return 0;
    return Math.round((correct / total) * 100 * 100) / 100;
  }

  static calculatePercentile(rank, totalParticipants) {
    if (totalParticipants <= 1) return 100;
    return Math.round(((totalParticipants - rank) / totalParticipants) * 100 * 100) / 100;
  }

  static sanitizeUser(user) {
    const { password_hash, ...sanitized } = user;
    return sanitized;
  }
}

module.exports = Helpers;

// ============================================
// FILE: src/controllers/authController.js
// ============================================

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

// ============================================
// FILE: src/controllers/questionController.js
// ============================================

class QuestionController {
  static async createQuestion(req, res, next) {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      const {
        subjectId, topicId, questionText, optionA, optionB, optionC, optionD, optionE,
        correctAnswer, explanation, difficulty, tags, timeLimitSeconds, examTypeIds
      } = req.body;

      // Create question
      const questionResult = await client.query(
        `INSERT INTO questions (
          subject_id, topic_id, created_by, question_text, 
          option_a, option_b, option_c, option_d, option_e,
          correct_answer, explanation, difficulty, tags, time_limit_seconds,
          status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
        RETURNING *`,
        [
          subjectId, topicId, req.user.id, questionText,
          optionA, optionB, optionC, optionD, optionE,
          correctAnswer, explanation, difficulty || 'medium', 
          tags || [], timeLimitSeconds || 60,
          req.user.role === 'admin' ? 'published' : 'under_review'
        ]
      );

      const question = questionResult.rows[0];

      // Link to exam types
      if (examTypeIds && examTypeIds.length > 0) {
        for (const examTypeId of examTypeIds) {
          await client.query(
            'INSERT INTO question_exam_types (question_id, exam_type_id) VALUES ($1, $2)',
            [question.id, examTypeId]
          );
        }
      }

      await client.query('COMMIT');

      res.status(201).json({
        message: 'Question created successfully',
        question
      });

    } catch (error) {
      await client.query('ROLLBACK');
      next(error);
    } finally {
      client.release();
    }
  }

  static async getQuestions(req, res, next) {
    try {
      const {
        subjectId, topicId, difficulty, examTypeId,
        page = 1, limit = 20, search, status = 'published'
      } = req.query;

      const offset = (page - 1) * limit;
      const conditions = ['q.status = $1'];
      const params = [status];
      let paramCount = 2;

      if (subjectId) {
        conditions.push(`q.subject_id = $${paramCount}`);
        params.push(subjectId);
        paramCount++;
      }

      if (topicId) {
        conditions.push(`q.topic_id = $${paramCount}`);
        params.push(topicId);
        paramCount++;
      }

      if (difficulty) {
        conditions.push(`q.difficulty = $${paramCount}`);
        params.push(difficulty);
        paramCount++;
      }

      if (search) {
        conditions.push(`q.question_text ILIKE $${paramCount}`);
        params.push(`%${search}%`);
        paramCount++;
      }

      const whereClause = conditions.join(' AND ');

      const query = `
        SELECT q.*, 
               s.name as subject_name,
               t.name as topic_name,
               u.username as created_by_username,
               ROUND((q.correct_attempts::DECIMAL / NULLIF(q.total_attempts, 0)) * 100, 2) as success_rate
        FROM questions q
        LEFT JOIN subjects s ON q.subject_id = s.id
        LEFT JOIN topics t ON q.topic_id = t.id
        LEFT JOIN users u ON q.created_by = u.id
        WHERE ${whereClause}
        ORDER BY q.created_at DESC
        LIMIT $${paramCount} OFFSET $${paramCount + 1}
      `;

      params.push(limit, offset);

      const result = await pool.query(query, params);

      // Get total count
      const countQuery = `SELECT COUNT(*) FROM questions q WHERE ${whereClause}`;
      const countResult = await pool.query(countQuery, params.slice(0, -2));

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

  static async getQuestionById(req, res, next) {
    try {
      const { id } = req.params;

      const result = await pool.query(
        `SELECT q.*, 
                s.name as subject_name,
                t.name as topic_name,
                u.username as created_by_username,
                ARRAY_AGG(DISTINCT et.name) as exam_types
         FROM questions q
         LEFT JOIN subjects s ON q.subject_id = s.id
         LEFT JOIN topics t ON q.topic_id = t.id
         LEFT JOIN users u ON q.created_by = u.id
         LEFT JOIN question_exam_types qet ON q.id = qet.question_id
         LEFT JOIN exam_types et ON qet.exam_type_id = et.id
         WHERE q.id = $1
         GROUP BY q.id, s.name, t.name, u.username`,
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Question not found' });
      }

      res.json({ question: result.rows[0] });

    } catch (error) {
      next(error);
    }
  }

  static async updateQuestion(req, res, next) {
    try {
      const { id } = req.params;
      const updates = req.body;

      // Check ownership or admin
      const checkResult = await pool.query(
        'SELECT created_by FROM questions WHERE id = $1',
        [id]
      );

      if (checkResult.rows.length === 0) {
        return res.status(404).json({ error: 'Question not found' });
      }

      if (checkResult.rows[0].created_by !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Not authorized to update this question' });
      }

      const allowedFields = [
        'question_text', 'option_a', 'option_b', 'option_c', 'option_d', 'option_e',
        'correct_answer', 'explanation', 'difficulty', 'tags', 'time_limit_seconds'
      ];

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

      values.push(id);

      const query = `
        UPDATE questions 
        SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
        WHERE id = $${paramCount}
        RETURNING *
      `;

      const result = await pool.query(query, values);

      res.json({
        message: 'Question updated successfully',
        question: result.rows[0]
      });

    } catch (error) {
      next(error);
    }
  }

  static async deleteQuestion(req, res, next) {
    try {
      const { id } = req.params;

      // Check ownership or admin
      const checkResult = await pool.query(
        'SELECT created_by FROM questions WHERE id = $1',
        [id]
      );

      if (checkResult.rows.length === 0) {
        return res.status(404).json({ error: 'Question not found' });
      }

      if (checkResult.rows[0].created_by !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Not authorized to delete this question' });
      }

      await pool.query('DELETE FROM questions WHERE id = $1', [id]);

      res.json({ message: 'Question deleted successfully' });

    } catch (error) {
      next(error);
    }
  }

  static async approveQuestion(req, res, next) {
    try {
      const { id } = req.params;

      if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Only admins can approve questions' });
      }

      const result = await pool.query(
        `UPDATE questions 
         SET status = 'published', approved_by = $1, approved_at = CURRENT_TIMESTAMP
         WHERE id = $2
         RETURNING *`,
        [req.user.id, id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Question not found' });
      }

      res.json({
        message: 'Question approved successfully',
        question: result.rows[0]
      });

    } catch (error) {
      next(error);
    }
  }
}

module.exports = QuestionController;

// ============================================
// FILE: src/controllers/contestController.js
// ============================================

class ContestController {
  static async createContest(req, res, next) {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      const {
        title, description, examTypeId, contestType, visibility,
        startTime, endTime, durationMinutes, questionIds,
        negativeMarking, negativeMarksPerQuestion
      } = req.body;

      // Create contest
      const contestResult = await client.query(
        `INSERT INTO contests (
          title, description, created_by, exam_type_id, contest_type,
          visibility, start_time, end_time, duration_minutes,
          total_marks, negative_marking, negative_marks_per_question,
          status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 'scheduled')
        RETURNING *`,
        [
          title, description, req.user.id, examTypeId, contestType || 'contest',
          visibility || 'public', startTime, endTime, durationMinutes,
          questionIds.length, negativeMarking || false, negativeMarksPerQuestion || 0
        ]
      );

      const contest = contestResult.rows[0];

      // Add questions to contest
      for (let i = 0; i < questionIds.length; i++) {
        await client.query(
          `INSERT INTO contest_questions (contest_id, question_id, question_order, marks, negative_marks)
           VALUES ($1, $2, $3, $4, $5)`,
          [contest.id, questionIds[i], i + 1, 1, negativeMarksPerQuestion || 0]
        );
      }

      await client.query('COMMIT');

      res.status(201).json({
        message: 'Contest created successfully',
        contest
      });

    } catch (error) {
      await client.query('ROLLBACK');
      next(error);
    } finally {
      client.release();
    }
  }

  static async getContests(req, res, next) {
    try {
      const {
        status, visibility, examTypeId,
        page = 1, limit = 20, upcoming = false
      } = req.query;

      const offset = (page - 1) * limit;
      const conditions = [];
      const params = [];
      let paramCount = 1;

      if (status) {
        conditions.push(`c.status = $${paramCount}`);
        params.push(status);
        paramCount++;
      }

      if (visibility) {
        conditions.push(`c.visibility = $${paramCount}`);
        params.push(visibility);
        paramCount++;
      } else if (req.user.role === 'student') {
        conditions.push(`c.visibility = 'public' OR c.created_by = $${paramCount}`);
        params.push(req.user.id);
        paramCount++;
      }

      if (examTypeId) {
        conditions.push(`c.exam_type_id = $${paramCount}`);
        params.push(examTypeId);
        paramCount++;
      }

      if (upcoming === 'true') {
        conditions.push(`c.start_time > CURRENT_TIMESTAMP`);
      }

      const whereClause = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';

      const query = `
        SELECT c.*,
               et.name as exam_type_name,
               u.username as created_by_username,
               COUNT(DISTINCT cq.id) as total_questions,
               COUNT(DISTINCT cp.user_id) as participants_count
        FROM contests c
        LEFT JOIN exam_types et ON c.exam_type_id = et.id
        LEFT JOIN users u ON c.created_by = u.id
        LEFT JOIN contest_questions cq ON c.id = cq.contest_id
        LEFT JOIN contest_participants cp ON c.id = cp.contest_id
        ${whereClause}
        GROUP BY c.id, et.name, u.username
        ORDER BY c.start_time DESC
        LIMIT $${paramCount} OFFSET $${paramCount + 1}
      `;

      params.push(limit, offset);

      const result = await pool.query(query, params);

      const countQuery = `SELECT COUNT(*) FROM contests c ${whereClause}`;
      const countResult = await pool.query(countQuery, params.slice(0, -2));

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

  static async getContestById(req, res, next) {
    try {
      const { id } = req.params;

      const result = await pool.query(
        `SELECT c.*,
                et.name as exam_type_name,
                u.username as created_by_username,
                COUNT(DISTINCT cq.id) as total_questions,
                COUNT(DISTINCT cp.user_id) as participants_count,
                EXISTS(
                  SELECT 1 FROM contest_participants 
                  WHERE contest_id = c.id AND user_id = $2
                ) as is_registered
         FROM contests c
         LEFT JOIN exam_types et ON c.exam_type_id = et.id
         LEFT JOIN users u ON c.created_by = u.id
         LEFT JOIN contest_questions cq ON c.id = cq.contest_id
         LEFT JOIN contest_participants cp ON c.id = cp.contest_id
         WHERE c.id = $1
         GROUP BY c.id, et.name, u.username`,
        [id, req.user.id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Contest not found' });
      }

      res.json({ contest: result.rows[0] });

    } catch (error) {
      next(error);
    }
  }

  static async registerForContest(req, res, next) {
    try {
      const { id } = req.params;

      // Check if contest exists and is eligible
      const contestResult = await pool.query(
        'SELECT * FROM contests WHERE id = $1',
        [id]
      );

      if (contestResult.rows.length === 0) {
        return res.status(404).json({ error: 'Contest not found' });
      }

      const contest = contestResult.rows[0];

      if (contest.status === 'completed' || contest.status === 'cancelled') {
        return res.status(400).json({ error: 'Contest is not available for registration' });
      }

      if (new Date() > new Date(contest.end_time)) {
        return res.status(400).json({ error: 'Contest has ended' });
      }

      // Check if already registered
      const existingReg = await pool.query(
        'SELECT id FROM contest_participants WHERE contest_id = $1 AND user_id = $2',
        [id, req.user.id]
      );

      if (existingReg.rows.length > 0) {
        return res.status(409).json({ error: 'Already registered for this contest' });
      }

      // Register
      await pool.query(
        'INSERT INTO contest_participants (contest_id, user_id) VALUES ($1, $2)',
        [id, req.user.id]
      );

      // Update participant count
      await pool.query(
        'UPDATE contests SET current_participants = current_participants + 1 WHERE id = $1',
        [id]
      );

      res.json({ message: 'Successfully registered for contest' });

    } catch (error) {
      next(error);
    }
  }

  static async startContest(req, res, next) {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      const { id } = req.params;

      // Get participant record
      const participantResult = await client.query(
        `SELECT cp.*, c.duration_minutes, c.end_time
         FROM contest_participants cp
         JOIN contests c ON cp.contest_id = c.id
         WHERE cp.contest_id = $1 AND cp.user_id = $2`,
        [id, req.user.id]
      );

      if (participantResult.rows.length === 0) {
        return res.status(404).json({ error: 'Not registered for this contest' });
      }

      const participant = participantResult.rows[0];

      if (participant.started_at) {
        return res.status(400).json({ error: 'Contest already started' });
      }

      // Start contest
      await client.query(
        'UPDATE contest_participants SET started_at = CURRENT_TIMESTAMP WHERE id = $1',
        [participant.id]
      );

      // Get contest questions
      const questionsResult = await client.query(
        `SELECT q.id, q.question_text, q.question_image_url,
                q.option_a, q.option_b, q.option_c, q.option_d, q.option_e,
                q.time_limit_seconds, cq.marks, cq.negative_marks, cq.question_order
         FROM contest_questions cq
         JOIN questions q ON cq.question_id = q.id
         WHERE cq.contest_id = $1
         ORDER BY ${participant.randomize_questions ? 'RANDOM()' : 'cq.question_order'}`,
        [id]
      );

      await client.query('COMMIT');

      res.json({
        message: 'Contest started',
        questions: questionsResult.rows,
        duration: participant.duration_minutes,
        endTime: participant.end_time
      });

    } catch (error) {
      await client.query('ROLLBACK');
      next(error);
    } finally {
      client.release();
    }
  }

  static async submitAnswer(req, res, next) {
    try {
      const { id, questionId } = req.params;
      const { answer, timeSpent } = req.body;

      // Get participant
      const participantResult = await pool.query(
        'SELECT id FROM contest_participants WHERE contest_id = $1 AND user_id = $2',
        [id, req.user.id]
      );

      if (participantResult.rows.length === 0) {
        return res.status(404).json({ error: 'Not registered for this contest' });
      }

      // Get question details
      const questionResult = await pool.query(
        `SELECT q.correct_answer, cq.marks, cq.negative_marks
         FROM questions q
         JOIN contest_questions cq ON q.id = cq.question_id
         WHERE q.id = $1 AND cq.contest_id = $2`,
        [questionId, id]
      );

      if (questionResult.rows.length === 0) {
        return res.status(404).json({ error: 'Question not found in this contest' });
      }

      const question = questionResult.rows[0];
      const isCorrect = answer === question.correct_answer;
      const marksObtained = isCorrect ? question.marks : -question.negative_marks;

      // Save submission
      await pool.query(
        `INSERT INTO contest_submissions (
          contest_participant_id, question_id, selected_answer,
          is_correct, time_spent_seconds, marks_obtained
        ) VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (contest_participant_id, question_id)
        DO UPDATE SET 
          selected_answer = $3,
          is_correct = $4,
          time_spent_seconds = $5,
          marks_obtained = $6,
          answered_at = CURRENT_TIMESTAMP`,
        [
          participantResult.rows[0].id, questionId, answer,
          isCorrect, timeSpent, marksObtained
        ]
      );

      res.json({
        message: 'Answer submitted',
        isCorrect
      });

    } catch (error) {
      next(error);
    }
  }

  static async submitContest(req, res, next) {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      const { id } = req.params;

      // Get participant
      const participantResult = await client.query(
        'SELECT * FROM contest_participants WHERE contest_id = $1 AND user_id = $2',
        [id, req.user.id]
      );

      if (participantResult.rows.length === 0) {
        return res.status(404).json({ error: 'Not registered for this contest' });
      }

      const participant = participantResult.rows[0];

      if (participant.submitted_at) {
        return res.status(400).json({ error: 'Contest already submitted' });
      }

      // Calculate results
      const submissionsResult = await client.query(
        `SELECT 
          COUNT(*) as total_answered,
          SUM(CASE WHEN is_correct THEN 1 ELSE 0 END) as correct_count,
          SUM(CASE WHEN is_correct THEN 0 ELSE 1 END) as wrong_count,
          SUM(marks_obtained) as total_score
         FROM contest_submissions
         WHERE contest_participant_id = $1`,
        [participant.id]
      );

      const stats = submissionsResult.rows[0];

      // Get total questions
      const totalQuestionsResult = await client.query(
        'SELECT COUNT(*) as total FROM contest_questions WHERE contest_id = $1',
        [id]
      );

      const totalQuestions = parseInt(totalQuestionsResult.rows[0].total);
      const unanswered = totalQuestions - parseInt(stats.total_answered);

      // Calculate time taken
      const timeTaken = Math.floor(
        (new Date() - new Date(participant.started_at)) / (1000 * 60)
      );

      // Update participant record
      await client.query(
        `UPDATE contest_participants 
         SET submitted_at = CURRENT_TIMESTAMP,
             time_taken_minutes = $1,
             total_score = $2,
             correct_answers = $3,
             wrong_answers = $4,
             unanswered = $5
         WHERE id = $6`,
        [
          timeTaken,
          stats.total_score,
          stats.correct_count,
          stats.wrong_count,
          unanswered,
          participant.id
        ]
      );

      await client.query('COMMIT');

      // Calculate rank asynchronously (will be done by background job in production)
      this.calculateRankings(id).catch(console.error);

      res.json({
        message: 'Contest submitted successfully',
        results: {
          totalScore: stats.total_score,
          correctAnswers: stats.correct_count,
          wrongAnswers: stats.wrong_count,
          unanswered,
          timeTaken
        }
      });

    } catch (error) {
      await client.query('ROLLBACK');
      next(error);
    } finally {
      client.release();
    }
  }

  static async calculateRankings(contestId) {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      // Get all participants sorted by score
      const result = await client.query(
        `SELECT id, user_id, total_score, time_taken_minutes
         FROM contest_participants
         WHERE contest_id = $1 AND submitted_at IS NOT NULL
         ORDER BY total_score DESC, time_taken_minutes ASC`,
        [contestId]
      );

      const totalParticipants = result.rows.length;

      // Update ranks and percentiles
      for (let i = 0; i < result.rows.length; i++) {
        const rank = i + 1;
        const percentile = Helpers.calculatePercentile(rank, totalParticipants);

        await client.query(
          'UPDATE contest_participants SET rank = $1, percentile = $2 WHERE id = $3',
          [rank, percentile, result.rows[i].id]
        );
      }

      // Update contest status
      await client.query(
        "UPDATE contests SET status = 'completed' WHERE id = $1",
        [contestId]
      );

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error calculating rankings:', error);
    } finally {
      client.release();
    }
  }

  static async getContestLeaderboard(req, res, next) {
    try {
      const { id } = req.params;
      const { page = 1, limit = 50 } = req.query;
      const offset = (page - 1) * limit;

      const result = await pool.query(
        `SELECT cp.rank, cp.total_score, cp.correct_answers, cp.wrong_answers,
                cp.time_taken_minutes, cp.percentile,
                u.username, u.first_name, u.last_name, u.profile_picture_url,
                CASE WHEN cp.user_id = $2 THEN true ELSE false END as is_current_user
         FROM contest_participants cp
         JOIN users u ON cp.user_id = u.id
         WHERE cp.contest_id = $1 AND cp.submitted_at IS NOT NULL
         ORDER BY cp.rank
         LIMIT $3 OFFSET $4`,
        [id, req.user.id, limit, offset]
      );

      // Get total participants
      const countResult = await pool.query(
        'SELECT COUNT(*) FROM contest_participants WHERE contest_id = $1 AND submitted_at IS NOT NULL',
        [id]
      );

      res.json({
        leaderboard: result.rows,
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

module.exports = ContestController;

// ============================================
// FILE: src/server.js - Main Application
// ============================================

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const pool = require('./config/database');
require('dotenv').config();

const { auth, authorize } = require('./middleware/auth');
const errorHandler = require('./middleware/errorHandler');
const { validateRequest, schemas } = require('./middleware/validator');
const Helpers = require('./utils/helpers');

const AuthController = require('./controllers/authController');
const QuestionController = require('./controllers/questionController');
const ContestController = require('./controllers/contestController');
const JobScheduler = require('./jobs/scheduler');

const app = express();

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(compression());
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: 'Too many requests, please try again later'
});
app.use('/api/', limiter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// API Routes
const apiRoutes = require('./routes/index');
app.use('/api', apiRoutes);

// Error handling
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Initialize background jobs
JobScheduler.initialize();

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM signal received: closing HTTP server');
  await pool.end();
  process.exit(0);
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
});

module.exports = app;ContestLeaderboard);

// Practice Routes
const PracticeController = require('./controllers/practiceController');
app.post('/api/practice/start', auth, authorize('student'), PracticeController.startPractice);
app.post('/api/practice/:sessionId/submit', auth, authorize('student'), PracticeController.submitAnswer);
app.post('/api/practice/:sessionId/end', auth, authorize('student'), PracticeController.endSession);
app.get('/api/practice/history', auth, authorize('student'), PracticeController.getPracticeHistory);

// Analytics Routes
const AnalyticsController = require('./controllers/analyticsController');
app.get('/api/analytics/dashboard', auth, authorize('student'), AnalyticsController.getDashboard);
app.get('/api/analytics/subject-performance', auth, authorize('student'), AnalyticsController.getSubjectPerformance);
app.get('/api/analytics/topic-performance', auth, authorize('student'), AnalyticsController.getTopicPerformance);
app.get('/api/analytics/progress-trends', auth, authorize('student'), AnalyticsController.getProgressTrends);
app.get('/api/analytics/contest-history', auth, authorize('student'), AnalyticsController.getContestHistory);

// Social Routes
const SocialController = require('./controllers/socialController');
app.post('/api/social/follow/:userId', auth, SocialController.followUser);
app.delete('/api/social/unfollow/:userId', auth, SocialController.unfollowUser);
app.get('/api/social/followers', auth, SocialController.getFollowers);
app.get('/api/social/following', auth, SocialController.getFollowing);

// Study Group Routes
app.post('/api/groups', auth, SocialController.createGroup);
app.get('/api/groups', auth, SocialController.getGroups);
app.get('/api/groups/:id', auth, SocialController.getGroupById);
app.post('/api/groups/:id/join', auth, SocialController.joinGroup);
app.delete('/api/groups/:id/leave', auth, SocialController.leaveGroup);

// Forum Routes
app.post('/api/forum/posts', auth, SocialController.createPost);
app.get('/api/forum/posts', auth, SocialController.getPosts);
app.post('/api/forum/posts/:id/like', auth, SocialController.likePost);
app.post('/api/forum/posts/:id/reply', auth, SocialController.replyToPost);

// Notification Routes
const NotificationController = require('./controllers/notificationController');
app.get('/api/notifications', auth, NotificationController.getNotifications);
app.put('/api/notifications/:id/read', auth, NotificationController.markAsRead);
app.put('/api/notifications/read-all', auth, NotificationController.markAllAsRead);

// Leaderboard Routes
const LeaderboardController = require('./controllers/leaderboardController');
app.get('/api/leaderboards/overall', auth, LeaderboardController.getOverallLeaderboard);
app.get('/api/leaderboards/subject/:subjectId', auth, LeaderboardController.getSubjectLeaderboard);
app.get('/api/leaderboards/monthly', auth, LeaderboardController.getMonthlyLeaderboard);

// Badge Routes
const BadgeController = require('./controllers/badgeController');
app.get('/api/badges', auth, BadgeController.getAllBadges);
app.get('/api/badges/my-badges', auth, authorize('student'), BadgeController.getMyBadges);

// Subject & Topic Routes
const SubjectController = require('./controllers/subjectController');
app.get('/api/subjects', auth, SubjectController.getSubjects);
app.get('/api/subjects/:id/topics', auth, SubjectController.getTopicsBySubject);
app.get('/api/exam-types', auth, SubjectController.getExamTypes);

// Error handling
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
});

module.exports = app;

// ============================================
// FILE: src/controllers/practiceController.js
// ============================================

class PracticeController {
  static async startPractice(req, res, next) {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      const { subjectId, topicId, examTypeId, practiceMode = 'topic_wise', limit = 20 } = req.body;

      // Create practice session
      const sessionResult = await client.query(
        `INSERT INTO practice_sessions (user_id, subject_id, topic_id, exam_type_id, practice_mode)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [req.user.id, subjectId, topicId, examTypeId, practiceMode]
      );

      const session = sessionResult.rows[0];

      // Get questions based on practice mode
      let questionQuery = `
        SELECT q.id, q.question_text, q.question_image_url,
               q.option_a, q.option_b, q.option_c, q.option_d, q.option_e,
               q.time_limit_seconds, q.difficulty
        FROM questions q
        WHERE q.status = 'published'
      `;

      const queryParams = [];
      let paramCount = 1;

      if (subjectId) {
        questionQuery += ` AND q.subject_id = ${paramCount}`;
        queryParams.push(subjectId);
        paramCount++;
      }

      if (topicId) {
        questionQuery += ` AND q.topic_id = ${paramCount}`;
        queryParams.push(topicId);
        paramCount++;
      }

      if (practiceMode === 'difficulty_based' && req.body.difficulty) {
        questionQuery += ` AND q.difficulty = ${paramCount}`;
        queryParams.push(req.body.difficulty);
        paramCount++;
      }

      questionQuery += ` ORDER BY RANDOM() LIMIT ${paramCount}`;
      queryParams.push(limit);

      const questionsResult = await client.query(questionQuery, queryParams);

      await client.query('COMMIT');

      res.json({
        session: {
          id: session.id,
          startedAt: session.started_at
        },
        questions: questionsResult.rows
      });

    } catch (error) {
      await client.query('ROLLBACK');
      next(error);
    } finally {
      client.release();
    }
  }

  static async submitAnswer(req, res, next) {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      const { sessionId } = req.params;
      const { questionId, answer, timeSpent } = req.body;

      // Verify session belongs to user
      const sessionCheck = await client.query(
        'SELECT id FROM practice_sessions WHERE id = $1 AND user_id = $2',
        [sessionId, req.user.id]
      );

      if (sessionCheck.rows.length === 0) {
        return res.status(404).json({ error: 'Practice session not found' });
      }

      // Get correct answer
      const questionResult = await client.query(
        'SELECT correct_answer, subject_id, topic_id, explanation FROM questions WHERE id = $1',
        [questionId]
      );

      if (questionResult.rows.length === 0) {
        return res.status(404).json({ error: 'Question not found' });
      }

      const question = questionResult.rows[0];
      const isCorrect = answer === question.correct_answer;

      // Save submission
      await client.query(
        `INSERT INTO practice_submissions (
          practice_session_id, question_id, selected_answer, is_correct, time_spent_seconds
        ) VALUES ($1, $2, $3, $4, $5)`,
        [sessionId, questionId, answer, isCorrect, timeSpent]
      );

      // Update user question stats
      await client.query(
        `INSERT INTO user_question_stats (user_id, question_id, total_attempts, correct_attempts, last_attempted_at)
         VALUES ($1, $2, 1, $3, CURRENT_TIMESTAMP)
         ON CONFLICT (user_id, question_id)
         DO UPDATE SET
           total_attempts = user_question_stats.total_attempts + 1,
           correct_attempts = user_question_stats.correct_attempts + $3,
           last_attempted_at = CURRENT_TIMESTAMP`,
        [req.user.id, questionId, isCorrect ? 1 : 0]
      );

      // Update subject performance
      await client.query(
        `INSERT INTO user_subject_performance (
          user_id, subject_id, total_questions_attempted, correct_answers, last_practiced_at
        ) VALUES ($1, $2, 1, $3, CURRENT_TIMESTAMP)
        ON CONFLICT (user_id, subject_id)
        DO UPDATE SET
          total_questions_attempted = user_subject_performance.total_questions_attempted + 1,
          correct_answers = user_subject_performance.correct_answers + $3,
          accuracy_percentage = (
            (user_subject_performance.correct_answers + $3)::DECIMAL / 
            (user_subject_performance.total_questions_attempted + 1)
          ) * 100,
          last_practiced_at = CURRENT_TIMESTAMP`,
        [req.user.id, question.subject_id, isCorrect ? 1 : 0]
      );

      // Update topic performance if topic exists
      if (question.topic_id) {
        await client.query(
          `INSERT INTO user_topic_performance (
            user_id, topic_id, total_questions_attempted, correct_answers, last_practiced_at
          ) VALUES ($1, $2, 1, $3, CURRENT_TIMESTAMP)
          ON CONFLICT (user_id, topic_id)
          DO UPDATE SET
            total_questions_attempted = user_topic_performance.total_questions_attempted + 1,
            correct_answers = user_topic_performance.correct_answers + $3,
            accuracy_percentage = (
              (user_topic_performance.correct_answers + $3)::DECIMAL / 
              (user_topic_performance.total_questions_attempted + 1)
            ) * 100,
            last_practiced_at = CURRENT_TIMESTAMP`,
          [req.user.id, question.topic_id, isCorrect ? 1 : 0]
        );
      }

      await client.query('COMMIT');

      res.json({
        isCorrect,
        correctAnswer: question.correct_answer,
        explanation: question.explanation
      });

    } catch (error) {
      await client.query('ROLLBACK');
      next(error);
    } finally {
      client.release();
    }
  }

  static async endSession(req, res, next) {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      const { sessionId } = req.params;

      // Get session stats
      const statsResult = await client.query(
        `SELECT 
          COUNT(*) as total_questions,
          SUM(CASE WHEN is_correct THEN 1 ELSE 0 END) as correct_answers,
          SUM(CASE WHEN is_correct THEN 0 ELSE 1 END) as wrong_answers
         FROM practice_submissions
         WHERE practice_session_id = $1`,
        [sessionId]
      );

      const stats = statsResult.rows[0];
      const timeTaken = Math.floor((new Date() - new Date()) / (1000 * 60)); // Calculate from started_at

      // Update session
      await client.query(
        `UPDATE practice_sessions 
         SET ended_at = CURRENT_TIMESTAMP,
             total_questions = $1,
             correct_answers = $2,
             wrong_answers = $3,
             time_spent_minutes = $4
         WHERE id = $5`,
        [stats.total_questions, stats.correct_answers, stats.wrong_answers, timeTaken, sessionId]
      );

      // Update daily performance
      await client.query(
        `INSERT INTO daily_performance (
          user_id, date, questions_attempted, correct_answers, study_time_minutes
        ) VALUES ($1, CURRENT_DATE, $2, $3, $4)
        ON CONFLICT (user_id, date)
        DO UPDATE SET
          questions_attempted = daily_performance.questions_attempted + $2,
          correct_answers = daily_performance.correct_answers + $3,
          study_time_minutes = daily_performance.study_time_minutes + $4,
          accuracy_percentage = (
            (daily_performance.correct_answers + $3)::DECIMAL / 
            (daily_performance.questions_attempted + $2)
          ) * 100`,
        [req.user.id, stats.total_questions, stats.correct_answers, timeTaken]
      );

      // Update student profile stats
      await client.query(
        `UPDATE student_profiles
         SET total_study_hours = total_study_hours + ($1 / 60.0)
         WHERE user_id = $2`,
        [timeTaken, req.user.id]
      );

      await client.query('COMMIT');

      res.json({
        message: 'Practice session ended',
        stats: {
          totalQuestions: parseInt(stats.total_questions),
          correctAnswers: parseInt(stats.correct_answers),
          wrongAnswers: parseInt(stats.wrong_answers),
          accuracy: Helpers.calculateAccuracy(stats.correct_answers, stats.total_questions),
          timeTaken
        }
      });

    } catch (error) {
      await client.query('ROLLBACK');
      next(error);
    } finally {
      client.release();
    }
  }

  static async getPracticeHistory(req, res, next) {
    try {
      const { page = 1, limit = 20 } = req.query;
      const offset = (page - 1) * limit;

      const result = await pool.query(
        `SELECT ps.*,
                s.name as subject_name,
                t.name as topic_name
         FROM practice_sessions ps
         LEFT JOIN subjects s ON ps.subject_id = s.id
         LEFT JOIN topics t ON ps.topic_id = t.id
         WHERE ps.user_id = $1 AND ps.ended_at IS NOT NULL
         ORDER BY ps.started_at DESC
         LIMIT $2 OFFSET $3`,
        [req.user.id, limit, offset]
      );

      const countResult = await pool.query(
        'SELECT COUNT(*) FROM practice_sessions WHERE user_id = $1 AND ended_at IS NOT NULL',
        [req.user.id]
      );

      res.json({
        sessions: result.rows,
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

module.exports = PracticeController;

// ============================================
// FILE: src/controllers/analyticsController.js
// ============================================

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

// ============================================
// FILE: src/controllers/socialController.js
// ============================================

class SocialController {
  static async followUser(req, res, next) {
    try {
      const { userId } = req.params;

      if (userId === req.user.id) {
        return res.status(400).json({ error: 'Cannot follow yourself' });
      }

      // Check if user exists
      const userExists = await pool.query(
        'SELECT id FROM users WHERE id = $1',
        [userId]
      );

      if (userExists.rows.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }

      await pool.query(
        `INSERT INTO user_follows (follower_id, following_id)
         VALUES ($1, $2)
         ON CONFLICT (follower_id, following_id) DO NOTHING`,
        [req.user.id, userId]
      );

      // Create notification
      await pool.query(
        `INSERT INTO notifications (user_id, type, title, message)
         VALUES ($1, 'new_follower', 'New Follower', $2)`,
        [userId, `${req.user.username} started following you`]
      );

      res.json({ message: 'Successfully followed user' });

    } catch (error) {
      next(error);
    }
  }

  static async unfollowUser(req, res, next) {
    try {
      const { userId } = req.params;

      await pool.query(
        'DELETE FROM user_follows WHERE follower_id = $1 AND following_id = $2',
        [req.user.id, userId]
      );

      res.json({ message: 'Successfully unfollowed user' });

    } catch (error) {
      next(error);
    }
  }

  static async getFollowers(req, res, next) {
    try {
      const result = await pool.query(
        `SELECT u.id, u.username, u.first_name, u.last_name, u.profile_picture_url,
                uf.followed_at
         FROM user_follows uf
         JOIN users u ON uf.follower_id = u.id
         WHERE uf.following_id = $1
         ORDER BY uf.followed_at DESC`,
        [req.user.id]
      );

      res.json({ followers: result.rows });

    } catch (error) {
      next(error);
    }
  }

  static async getFollowing(req, res, next) {
    try {
      const result = await pool.query(
        `SELECT u.id, u.username, u.first_name, u.last_name, u.profile_picture_url,
                uf.followed_at
         FROM user_follows uf
         JOIN users u ON uf.following_id = u.id
         WHERE uf.follower_id = $1
         ORDER BY uf.followed_at DESC`,
        [req.user.id]
      );

      res.json({ following: result.rows });

    } catch (error) {
      next(error);
    }
  }

  static async createGroup(req, res, next) {
    try {
      const { name, description, examTypeId, visibility = 'public', maxMembers } = req.body;

      const result = await pool.query(
        `INSERT INTO study_groups (name, description, created_by, exam_type_id, visibility, max_members, current_members)
         VALUES ($1, $2, $3, $4, $5, $6, 1)
         RETURNING *`,
        [name, description, req.user.id, examTypeId, visibility, maxMembers]
      );

      const group = result.rows[0];

      // Add creator as admin member
      await pool.query(
        `INSERT INTO study_group_members (group_id, user_id, role)
         VALUES ($1, $2, 'admin')`,
        [group.id, req.user.id]
      );

      res.status(201).json({
        message: 'Study group created successfully',
        group
      });

    } catch (error) {
      next(error);
    }
  }

  static async getGroups(req, res, next) {
    try {
      const { page = 1, limit = 20, examTypeId } = req.query;
      const offset = (page - 1) * limit;

      let query = `
        SELECT sg.*,
               u.username as created_by_username,
               et.name as exam_type_name,
               EXISTS(
                 SELECT 1 FROM study_group_members 
                 WHERE group_id = sg.id AND user_id = $1
               ) as is_member
        FROM study_groups sg
        LEFT JOIN users u ON sg.created_by = u.id
        LEFT JOIN exam_types et ON sg.exam_type_id = et.id
        WHERE sg.visibility = 'public' OR sg.created_by = $1
      `;

      const params = [req.user.id];
      let paramCount = 2;

      if (examTypeId) {
        query += ` AND sg.exam_type_id = ${paramCount}`;
        params.push(examTypeId);
        paramCount++;
      }

      query += ` ORDER BY sg.created_at DESC LIMIT ${paramCount} OFFSET ${paramCount + 1}`;
      params.push(limit, offset);

      const result = await pool.query(query, params);

      res.json({ groups: result.rows });

    } catch (error) {
      next(error);
    }
  }

  static async getGroupById(req, res, next) {
    try {
      const { id } = req.params;

      const result = await pool.query(
        `SELECT sg.*,
                u.username as created_by_username,
                et.name as exam_type_name
         FROM study_groups sg
         LEFT JOIN users u ON sg.created_by = u.id
         LEFT JOIN exam_types et ON sg.exam_type_id = et.id
         WHERE sg.id = $1`,
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Study group not found' });
      }

      // Get members
      const membersResult = await pool.query(
        `SELECT u.id, u.username, u.first_name, u.last_name, u.profile_picture_url,
                sgm.role, sgm.joined_at
         FROM study_group_members sgm
         JOIN users u ON sgm.user_id = u.id
         WHERE sgm.group_id = $1
         ORDER BY sgm.joined_at`,
        [id]
      );

      res.json({
        group: result.rows[0],
        members: membersResult.rows
      });

    } catch (error) {
      next(error);
    }
  }

  static async joinGroup(req, res, next) {
    try {
      const { id } = req.params;

      // Check if group exists and has space
      const groupResult = await pool.query(
        'SELECT * FROM study_groups WHERE id = $1',
        [id]
      );

      if (groupResult.rows.length === 0) {
        return res.status(404).json({ error: 'Study group not found' });
      }

      const group = groupResult.rows[0];

      if (group.max_members && group.current_members >= group.max_members) {
        return res.status(400).json({ error: 'Group is full' });
      }

      // Check if already a member
      const memberCheck = await pool.query(
        'SELECT id FROM study_group_members WHERE group_id = $1 AND user_id = $2',
        [id, req.user.id]
      );

      if (memberCheck.rows.length > 0) {
        return res.status(409).json({ error: 'Already a member of this group' });
      }

      // Join group
      await pool.query(
        `INSERT INTO study_group_members (group_id, user_id)
         VALUES ($1, $2)`,
        [id, req.user.id]
      );

      // Update member count
      await pool.query(
        'UPDATE study_groups SET current_members = current_members + 1 WHERE id = $1',
        [id]
      );

      res.json({ message: 'Successfully joined the study group' });

    } catch (error) {
      next(error);
    }
  }

  static async leaveGroup(req, res, next) {
    try {
      const { id } = req.params;

      await pool.query(
        'DELETE FROM study_group_members WHERE group_id = $1 AND user_id = $2',
        [id, req.user.id]
      );

      await pool.query(
        'UPDATE study_groups SET current_members = current_members - 1 WHERE id = $1',
        [id]
      );

      res.json({ message: 'Successfully left the study group' });

    } catch (error) {
      next(error);
    }
  }

  static async createPost(req, res, next) {
    try {
      const { groupId, questionId, title, content } = req.body;

      const result = await pool.query(
        `INSERT INTO forum_posts (user_id, group_id, question_id, title, content)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [req.user.id, groupId, questionId, title, content]
      );

      res.status(201).json({
        message: 'Post created successfully',
        post: result.rows[0]
      });

    } catch (error) {
      next(error);
    }
  }

  static async getPosts(req, res, next) {
    try {
      const { groupId, questionId, page = 1, limit = 20 } = req.query;
      const offset = (page - 1) * limit;

      let query = `
        SELECT fp.*,
               u.username, u.first_name, u.last_name, u.profile_picture_url,
               COUNT(fpr.id) as reply_count
        FROM forum_posts fp
        JOIN users u ON fp.user_id = u.id
        LEFT JOIN forum_posts fpr ON fp.id = fpr.parent_post_id
        WHERE fp.parent_post_id IS NULL
      `;

      const params = [];
      let paramCount = 1;

      if (groupId) {
        query += ` AND fp.group_id = ${paramCount}`;
        params.push(groupId);
        paramCount++;
      }

      if (questionId) {
        query += ` AND fp.question_id = ${paramCount}`;
        params.push(questionId);
        paramCount++;
      }

      query += ` GROUP BY fp.id, u.username, u.first_name, u.last_name, u.profile_picture_url
                 ORDER BY fp.created_at DESC
                 LIMIT ${paramCount} OFFSET ${paramCount + 1}`;

      params.push(limit, offset);

      const result = await pool.query(query, params);

      res.json({ posts: result.rows });

    } catch (error) {
      next(error);
    }
  }

  static async likePost(req, res, next) {
    try {
      const { id } = req.params;

      await pool.query(
        `INSERT INTO forum_post_likes (post_id, user_id)
         VALUES ($1, $2)
         ON CONFLICT (post_id, user_id) DO NOTHING`,
        [id, req.user.id]
      );

      await pool.query(
        'UPDATE forum_posts SET likes_count = likes_count + 1 WHERE id = $1',
        [id]
      );

      res.json({ message: 'Post liked successfully' });

    } catch (error) {
      next(error);
    }
  }

  static async replyToPost(req, res, next) {
    try {
      const { id } = req.params;
      const { content } = req.body;

      const result = await pool.query(
        `INSERT INTO forum_posts (user_id, parent_post_id, content)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [req.user.id, id, content]
      );

      res.status(201).json({
        message: 'Reply posted successfully',
        reply: result.rows[0]
      });

    } catch (error) {
      next(error);
    }
  }
}

module.exports = SocialController;

// ============================================
// FILE: src/controllers/notificationController.js
// ============================================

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

// ============================================
// FILE: src/controllers/leaderboardController.js
// ============================================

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

// ============================================
// FILE: src/controllers/badgeController.js
// ============================================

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

// ============================================
// FILE: src/controllers/subjectController.js
// ============================================

class SubjectController {
  static async getSubjects(req, res, next) {
    try {
      const result = await pool.query(
        `SELECT s.*,
                COUNT(DISTINCT t.id) as topics_count,
                COUNT(DISTINCT q.id) as questions_count
         FROM subjects s
         LEFT JOIN topics t ON s.id = t.subject_id
         LEFT JOIN questions q ON s.id = q.subject_id AND q.status = 'published'
         WHERE s.is_active = true
         GROUP BY s.id
         ORDER BY s.display_order`,
        []
      );

      res.json({ subjects: result.rows });

    } catch (error) {
      next(error);
    }
  }

  static async getTopicsBySubject(req, res, next) {
    try {
      const { id } = req.params;

      const result = await pool.query(
        `SELECT t.*,
                COUNT(DISTINCT q.id) as questions_count,
                utp.accuracy_percentage,
                utp.total_questions_attempted
         FROM topics t
         LEFT JOIN questions q ON t.id = q.topic_id AND q.status = 'published'
         LEFT JOIN user_topic_performance utp ON t.id = utp.topic_id AND utp.user_id = $1
         WHERE t.subject_id = $2 AND t.is_active = true
         GROUP BY t.id, utp.accuracy_percentage, utp.total_questions_attempted
         ORDER BY t.display_order`,
        [req.user.id, id]
      );

      res.json({ topics: result.rows });

    } catch (error) {
      next(error);
    }
  }

  static async getExamTypes(req, res, next) {
    try {
      const result = await pool.query(
        `SELECT et.*,
                COUNT(DISTINCT c.id) as contests_count,
                COUNT(DISTINCT ets.subject_id) as subjects_count
         FROM exam_types et
         LEFT JOIN contests c ON et.id = c.exam_type_id
         LEFT JOIN exam_type_subjects ets ON et.id = ets.exam_type_id
         WHERE et.is_active = true
         GROUP BY et.id
         ORDER BY et.name`,
        []
      );

      res.json({ examTypes: result.rows });

    } catch (error) {
      next(error);
    }
  }
}

module.exports = SubjectController;

// ============================================
// FILE: src/services/badgeService.js
// ============================================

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

// ============================================
// FILE: src/services/contestService.js
// ============================================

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

// ============================================
// FILE: src/jobs/scheduler.js
// ============================================

const cron = require('node-cron');
const BadgeService = require('../services/badgeService');
const ContestService = require('../services/contestService');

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

// ============================================
// FILE: src/utils/emailService.js
// ============================================

const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD
      }
    });
  }

  async sendWelcomeEmail(email, username) {
    try {
      await this.transporter.sendMail({
        from: process.env.SMTP_USER,
        to: email,
        subject: 'Welcome to Exam Preparation Platform',
        html: `
          <h1>Welcome ${username}!</h1>
          <p>Thank you for joining our exam preparation platform.</p>
          <p>Start practicing now and achieve your goals!</p>
        `
      });
    } catch (error) {
      console.error('Error sending welcome email:', error);
    }
  }

  async sendContestReminder(email, username, contestTitle, startTime) {
    try {
      await this.transporter.sendMail({
        from: process.env.SMTP_USER,
        to: email,
        subject: `Contest Reminder: ${contestTitle}`,
        html: `
          <h1>Hi ${username},</h1>
          <p>This is a reminder that the contest "${contestTitle}" is starting soon!</p>
          <p>Start Time: ${new Date(startTime).toLocaleString()}</p>
          <p>Good luck!</p>
        `
      });
    } catch (error) {
      console.error('Error sending contest reminder:', error);
    }
  }

  async sendPasswordReset(email, resetToken) {
    try {
      const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
      
      await this.transporter.sendMail({
        from: process.env.SMTP_USER,
        to: email,
        subject: 'Password Reset Request',
        html: `
          <h1>Password Reset</h1>
          <p>You requested a password reset. Click the link below to reset your password:</p>
          <a href="${resetUrl}">Reset Password</a>
          <p>If you didn't request this, please ignore this email.</p>
          <p>This link expires in 1 hour.</p>
        `
      });
    } catch (error) {
      console.error('Error sending password reset email:', error);
    }
  }
}

module.exports = new EmailService();

// ============================================
// FILE: src/utils/fileUpload.js
// ============================================

const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directory exists
const uploadDir = process.env.UPLOAD_PATH || './uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let subDir = 'others';
    
    if (file.fieldname === 'profilePicture') {
      subDir = 'profiles';
    } else if (file.fieldname === 'questionImage') {
      subDir = 'questions';
    } else if (file.fieldname === 'studyMaterial') {
      subDir = 'materials';
    }
    
    const dir = path.join(uploadDir, subDir);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);
  
  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only images and documents are allowed.'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024 // 5MB default
  }
});

module.exports = upload;

// ============================================
// FILE: README.md
// ============================================

/*
# Government Exam Preparation Platform - Backend

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Database Setup
```bash
# Create PostgreSQL database
createdb exam_platform

# Run the schema.sql file to create tables
psql -d exam_platform -f schema.sql
```

### 3. Environment Configuration
```bash
cp .env.example .env
# Edit .env with your configuration
```

### 4. Start Development Server
```bash
npm run dev
```

### 5. Start Production Server
```bash
npm start
```

## API Documentation

### Authentication
- POST /api/auth/register - Register new user
- POST /api/auth/login - Login user
- GET /api/auth/profile - Get user profile
- PUT /api/auth/profile - Update user profile

### Questions
- POST /api/questions - Create question (Educator/Admin)
- GET /api/questions - Get all questions
- GET /api/questions/:id - Get question by ID
- PUT /api/questions/:id - Update question
- DELETE /api/questions/:id - Delete question
- PUT /api/questions/:id/approve - Approve question (Admin)

### Contests
- POST /api/contests - Create contest (Educator/Admin)
- GET /api/contests - Get all contests
- GET /api/contests/:id - Get contest by ID
- POST /api/contests/:id/register - Register for contest
- POST /api/contests/:id/start - Start contest
- POST /api/contests/:id/questions/:questionId/submit - Submit answer
- POST /api/contests/:id/submit - Submit contest
- GET /api/contests/:id/leaderboard - Get contest leaderboard

### Practice
- POST /api/practice/start - Start practice session
- POST /api/practice/:sessionId/submit - Submit practice answer
- POST /api/practice/:sessionId/end - End practice session
- GET /api/practice/history - Get practice history

### Analytics
- GET /api/analytics/dashboard - Get student dashboard
- GET /api/analytics/subject-performance - Get subject performance
- GET /api/analytics/topic-performance - Get topic performance
- GET /api/analytics/progress-trends - Get progress trends
- GET /api/analytics/contest-history - Get contest history

### Social
- POST /api/social/follow/:userId - Follow user
- DELETE /api/social/unfollow/:userId - Unfollow user
- GET /api/social/followers - Get followers
- GET /api/social/following - Get following
- POST /api/groups - Create study group
- GET /api/groups - Get all groups
- POST /api/groups/:id/join - Join group
- POST /api/forum/posts - Create forum post
- GET /api/forum/posts - Get forum posts

### Leaderboards
- GET /api/leaderboards/overall - Overall leaderboard
- GET /api/leaderboards/subject/:subjectId - Subject leaderboard
- GET /api/leaderboards/monthly - Monthly leaderboard

### Other
- GET /api/subjects - Get all subjects
- GET /api/subjects/:id/topics - Get topics by subject
- GET /api/exam-types - Get exam types
- GET /api/badges - Get all badges
- GET /api/notifications - Get notifications

## Project Structure

```
src/
├── config/
│   ├── database.js       # Database configuration
│   └── constants.js      # Application constants
├── controllers/
│   ├── authController.js
│   ├── questionController.js
│   ├── contestController.js
│   ├── practiceController.js
│   ├── analyticsController.js
│   ├── socialController.js
│   ├── notificationController.js
│   ├── leaderboardController.js
│   ├── badgeController.js
│   └── subjectController.js
├── middleware/
│   ├── auth.js           # Authentication middleware
│   ├── errorHandler.js   # Error handling
│   └── validator.js      # Request validation
├── services/
│   ├── badgeService.js   # Badge awarding logic
│   └── contestService.js # Contest management
├── jobs/
│   └── scheduler.js      # Background jobs
├── utils/
│   ├── helpers.js        # Helper functions
│   ├── emailService.js   # Email notifications
│   └── fileUpload.js     # File upload handling
└── server.js             # Main application file
```

## Security Features

- JWT authentication
- Password hashing with bcrypt
- Role-based access control
- Request validation
- Rate limiting
- SQL injection prevention
- XSS protection
- CORS configuration

## Performance Optimizations

- Database indexes
- Connection pooling
- Query optimization
- Response compression
- Caching (implement Redis for production)

## Testing

```bash
npm test
```

## Deployment

### Using Docker
```bash
docker build -t exam-platform-backend .
docker run -p 5000:5000 exam-platform-backend
```

### Using PM2
```bash
pm2 start src/server.js --name exam-platform
pm2 save
pm2 startup
```

## License
MIT
*/

// ============================================
// FILE: Dockerfile
// ============================================

/*
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy application code
COPY . .

# Expose port
EXPOSE 5000

# Set environment to production
ENV NODE_ENV=production

# Start application
CMD ["node", "src/server.js"]
*/

// ============================================
// FILE: docker-compose.yml
// ============================================

/*
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    container_name: exam_platform_db
    environment:
      POSTGRES_DB: exam_platform
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: your_password
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./schema.sql:/docker-entrypoint-initdb.d/schema.sql
    networks:
      - exam_network

  backend:
    build: .
    container_name: exam_platform_backend
    depends_on:
      - postgres
    environment:
      NODE_ENV: production
      PORT: 5000
      DB_HOST: postgres
      DB_PORT: 5432
      DB_NAME: exam_platform
      DB_USER: postgres
      DB_PASSWORD: your_password
      JWT_SECRET: your_super_secret_jwt_key
      JWT_EXPIRE: 7d
    ports:
      - "5000:5000"
    volumes:
      - ./uploads:/app/uploads
    networks:
      - exam_network

  redis:
    image: redis:7-alpine
    container_name: exam_platform_redis
    ports:
      - "6379:6379"
    networks:
      - exam_network

volumes:
  postgres_data:

networks:
  exam_network:
    driver: bridge
*/

// ============================================
// FILE: src/utils/cache.js - Redis Caching
// ============================================

const redis = require('redis');

class CacheService {
  constructor() {
    if (process.env.REDIS_URL) {
      this.client = redis.createClient({
        url: process.env.REDIS_URL
      });

      this.client.on('error', (err) => {
        console.error('Redis Client Error:', err);
      });

      this.client.connect().then(() => {
        console.log('Redis connected successfully');
      });
    } else {
      console.log('Redis not configured, caching disabled');
      this.client = null;
    }
  }

  async get(key) {
    if (!this.client) return null;
    
    try {
      const data = await this.client.get(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Cache get error:', error);
      return null;
    }
  }

  async set(key, value, expirationInSeconds = 3600) {
    if (!this.client) return;
    
    try {
      await this.client.setEx(
        key,
        expirationInSeconds,
        JSON.stringify(value)
      );
    } catch (error) {
      console.error('Cache set error:', error);
    }
  }

  async delete(key) {
    if (!this.client) return;
    
    try {
      await this.client.del(key);
    } catch (error) {
      console.error('Cache delete error:', error);
    }
  }

  async clear() {
    if (!this.client) return;
    
    try {
      await this.client.flushAll();
    } catch (error) {
      console.error('Cache clear error:', error);
    }
  }
}

module.exports = new CacheService();

// ============================================
// FILE: src/middleware/cache.js - Cache Middleware
// ============================================

const cache = require('../utils/cache');

const cacheMiddleware = (duration = 300) => {
  return async (req, res, next) => {
    if (req.method !== 'GET') {
      return next();
    }

    const key = `cache:${req.originalUrl}`;
    
    try {
      const cachedData = await cache.get(key);
      
      if (cachedData) {
        return res.json(cachedData);
      }

      // Store original json function
      const originalJson = res.json.bind(res);
      
      // Override json function
      res.json = (data) => {
        cache.set(key, data, duration).catch(console.error);
        return originalJson(data);
      };

      next();
    } catch (error) {
      console.error('Cache middleware error:', error);
      next();
    }
  };
};

module.exports = cacheMiddleware;

// ============================================
// FILE: src/controllers/adminController.js
// ============================================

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

// ============================================
// FILE: src/routes/index.js - Centralized Routes
// ============================================

const express = require('express');
const router = express.Router();

const { auth, authorize } = require('../middleware/auth');
const { validateRequest, schemas } = require('../middleware/validator');
const cacheMiddleware = require('../middleware/cache');

const AuthController = require('../controllers/authController');
const QuestionController = require('../controllers/questionController');
const ContestController = require('../controllers/contestController');
const PracticeController = require('../controllers/practiceController');
const AnalyticsController = require('../controllers/analyticsController');
const SocialController = require('../controllers/socialController');
const NotificationController = require('../controllers/notificationController');
const LeaderboardController = require('../controllers/leaderboardController');
const BadgeController = require('../controllers/badgeController');
const SubjectController = require('../controllers/subjectController');
const AdminController = require('../controllers/adminController');

// ==================== PUBLIC ROUTES ====================

// Auth Routes
router.post('/auth/register', validateRequest(schemas.register), AuthController.register);
router.post('/auth/login', validateRequest(schemas.login), AuthController.login);

// ==================== AUTHENTICATED ROUTES ====================

// Profile Routes
router.get('/auth/profile', auth, AuthController.getProfile);
router.put('/auth/profile', auth, AuthController.updateProfile);

// Question Routes
router.post('/questions', auth, authorize('admin', 'educator'), 
  validateRequest(schemas.createQuestion), QuestionController.createQuestion);
router.get('/questions', auth, cacheMiddleware(300), QuestionController.getQuestions);
router.get('/questions/:id', auth, QuestionController.getQuestionById);
router.put('/questions/:id', auth, authorize('admin', 'educator'), 
  QuestionController.updateQuestion);
router.delete('/questions/:id', auth, authorize('admin', 'educator'),
  QuestionController.deleteQuestion);
router.put('/questions/:id/approve', auth, authorize('admin'),
  QuestionController.approveQuestion);

// Contest Routes
router.post('/contests', auth, authorize('admin', 'educator'),
  validateRequest(schemas.createContest), ContestController.createContest);
router.get('/contests', auth, ContestController.getContests);
router.get('/contests/:id', auth, ContestController.getContestById);
router.post('/contests/:id/register', auth, authorize('student'),
  ContestController.registerForContest);
router.post('/contests/:id/start', auth, authorize('student'),
  ContestController.startContest);
router.post('/contests/:id/questions/:questionId/submit', auth, authorize('student'),
  ContestController.submitAnswer);
router.post('/contests/:id/submit', auth, authorize('student'),
  ContestController.submitContest);
router.get('/contests/:id/leaderboard', auth, ContestController.getContestLeaderboard);

// Practice Routes
router.post('/practice/start', auth, authorize('student'), PracticeController.startPractice);
router.post('/practice/:sessionId/submit', auth, authorize('student'), 
  PracticeController.submitAnswer);
router.post('/practice/:sessionId/end', auth, authorize('student'), 
  PracticeController.endSession);
router.get('/practice/history', auth, authorize('student'), 
  PracticeController.getPracticeHistory);

// Analytics Routes
router.get('/analytics/dashboard', auth, authorize('student'), 
  AnalyticsController.getDashboard);
router.get('/analytics/subject-performance', auth, authorize('student'), 
  AnalyticsController.getSubjectPerformance);
router.get('/analytics/topic-performance', auth, authorize('student'), 
  AnalyticsController.getTopicPerformance);
router.get('/analytics/progress-trends', auth, authorize('student'), 
  AnalyticsController.getProgressTrends);
router.get('/analytics/contest-history', auth, authorize('student'), 
  AnalyticsController.getContestHistory);

// Social Routes
router.post('/social/follow/:userId', auth, SocialController.followUser);
router.delete('/social/unfollow/:userId', auth, SocialController.unfollowUser);
router.get('/social/followers', auth, SocialController.getFollowers);
router.get('/social/following', auth, SocialController.getFollowing);

// Study Group Routes
router.post('/groups', auth, SocialController.createGroup);
router.get('/groups', auth, SocialController.getGroups);
router.get('/groups/:id', auth, SocialController.getGroupById);
router.post('/groups/:id/join', auth, SocialController.joinGroup);
router.delete('/groups/:id/leave', auth, SocialController.leaveGroup);

// Forum Routes
router.post('/forum/posts', auth, SocialController.createPost);
router.get('/forum/posts', auth, SocialController.getPosts);
router.post('/forum/posts/:id/like', auth, SocialController.likePost);
router.post('/forum/posts/:id/reply', auth, SocialController.replyToPost);

// Notification Routes
router.get('/notifications', auth, NotificationController.getNotifications);
router.put('/notifications/:id/read', auth, NotificationController.markAsRead);
router.put('/notifications/read-all', auth, NotificationController.markAllAsRead);

// Leaderboard Routes
router.get('/leaderboards/overall', auth, cacheMiddleware(600), 
  LeaderboardController.getOverallLeaderboard);
router.get('/leaderboards/subject/:subjectId', auth, cacheMiddleware(600), 
  LeaderboardController.getSubjectLeaderboard);
router.get('/leaderboards/monthly', auth, cacheMiddleware(300), 
  LeaderboardController.getMonthlyLeaderboard);

// Badge Routes
router.get('/badges', auth, cacheMiddleware(3600), BadgeController.getAllBadges);
router.get('/badges/my-badges', auth, authorize('student'), BadgeController.getMyBadges);

// Subject & Topic Routes
router.get('/subjects', auth, cacheMiddleware(3600), SubjectController.getSubjects);
router.get('/subjects/:id/topics', auth, cacheMiddleware(3600), 
  SubjectController.getTopicsBySubject);
router.get('/exam-types', auth, cacheMiddleware(3600), SubjectController.getExamTypes);

// ==================== ADMIN ROUTES ====================

router.get('/admin/dashboard', auth, authorize('admin'), AdminController.getDashboardStats);
router.get('/admin/users', auth, authorize('admin'), AdminController.getAllUsers);
router.put('/admin/users/:id/status', auth, authorize('admin'), 
  AdminController.updateUserStatus);
router.delete('/admin/users/:id', auth, authorize('admin'), AdminController.deleteUser);
router.get('/admin/questions/pending', auth, authorize('admin'), 
  AdminController.getPendingQuestions);
router.post('/admin/questions/bulk-approve', auth, authorize('admin'), 
  AdminController.bulkApproveQuestions);
router.get('/admin/settings', auth, authorize('admin'), AdminController.getSystemSettings);
router.put('/admin/settings', auth, authorize('admin'), AdminController.updateSystemSetting);
router.get('/admin/audit-logs', auth, authorize('admin'), AdminController.getAuditLogs);
router.get('/admin/export', auth, authorize('admin'), AdminController.exportData);

module.exports = router;

// ============================================
// FILE: src/tests/auth.test.js - Sample Tests
// ============================================

/*
const request = require('supertest');
const app = require('../server');

describe('Authentication Tests', () => {
  describe('POST /api/auth/register', () => {
    it('should register a new user', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'test@example.com',
          username: 'testuser',
          password: 'password123',
          firstName: 'Test',
          lastName: 'User',
          role: 'student'
        });

      expect(res.statusCode).toBe(201);
      expect(res.body).toHaveProperty('token');
      expect(res.body).toHaveProperty('user');
    });

    it('should not register with duplicate email', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'test@example.com',
          username: 'testuser2',
          password: 'password123'
        });

      expect(res.statusCode).toBe(409);
    });
  });

  describe('POST /api/auth/login', () => {
    it('should login with valid credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'password123'
        });

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('token');
    });

    it('should not login with invalid credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'wrongpassword'
        });

      expect(res.statusCode).toBe(401);
    });
  });
});
*/

// ============================================
// FILE: .gitignore
// ============================================

/*
# Dependencies
node_modules/
package-lock.json

# Environment variables
.env
.env.local
.env.production

# Logs
logs/
*.log
npm-debug.log*

# Runtime data
pids/
*.pid
*.seed
*.pid.lock

# Coverage directory
coverage/

# Upload directories
uploads/
temp/

# IDE
.vscode/
.idea/
*.swp
*.swo
*~

# OS
.DS_Store
Thumbs.db

# Build
dist/
build/

# Database
*.db
*.sqlite
*/

// ============================================
// FILE: DEPLOYMENT.md
// ============================================

/*
# Deployment Guide

## Prerequisites
- Node.js 18+ installed
- PostgreSQL 15+ database
- Redis (optional, for caching)
- Domain name and SSL certificate
- Server with at least 2GB RAM

## Step 1: Server Setup

### Install Dependencies
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL
sudo apt install postgresql postgresql-contrib -y

# Install Nginx (for reverse proxy)
sudo apt install nginx -y

# Install PM2 globally
sudo npm install -g pm2
```

## Step 2: Database Setup

```bash
# Switch to postgres user
sudo -u postgres psql

# Create database and user
CREATE DATABASE exam_platform;
CREATE USER exam_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE exam_platform TO exam_user;
\q

# Run schema
psql -U exam_user -d exam_platform -f schema.sql
```

## Step 3: Application Setup

```bash
# Clone repository
git clone https://github.com/yourusername/exam-platform-backend.git
cd exam-platform-backend

# Install dependencies
npm ci --production

# Create .env file
cp .env.example .env
nano .env
# Update with production values

# Test application
npm start
```

## Step 4: PM2 Configuration

```bash
# Create ecosystem file
nano ecosystem.config.js
```

Add:
```javascript
module.exports = {
  apps: [{
    name: 'exam-platform',
    script: 'src/server.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 5000
    },
    error_file: 'logs/err.log',
    out_file: 'logs/out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
  }]
};
```

```bash
# Start with PM2
pm2 start ecosystem.config.js

# Save PM2 configuration
pm2 save

# Setup PM2 to start on boot
pm2 startup
```

## Step 5: Nginx Configuration

```bash
# Create Nginx configuration
sudo nano /etc/nginx/sites-available/exam-platform
```

Add:
```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    client_max_body_size 10M;
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/exam-platform /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

## Step 6: SSL Certificate (Let's Encrypt)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Obtain certificate
sudo certbot --nginx -d api.yourdomain.com

# Auto-renewal is enabled by default
sudo certbot renew --dry-run
```

## Step 7: Firewall Configuration

```bash
# Allow HTTP and HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Enable firewall
sudo ufw enable
```

## Step 8: Monitoring

```bash
# Monitor PM2 processes
pm2 monit

# View logs
pm2 logs exam-platform

# Check status
pm2 status
```

## Database Backup

```bash
# Create backup script
nano backup.sh
```

Add:
```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/var/backups/postgres"
mkdir -p $BACKUP_DIR

pg_dump -U exam_user exam_platform | gzip > $BACKUP_DIR/exam_platform_$DATE.sql.gz

# Keep only last 7 days
find $BACKUP_DIR -name "exam_platform_*.sql.gz" -mtime +7 -delete
```

```bash
# Make executable
chmod +x backup.sh

# Add to crontab for daily backup at 2 AM
crontab -e
# Add: 0 2 * * * /path/to/backup.sh
```

## Performance Optimization

### 1. Enable Compression
Already enabled in application with compression middleware.

### 2. Database Optimization
```sql
-- Create additional indexes for better performance
CREATE INDEX CONCURRENTLY idx_questions_created_at ON questions(created_at DESC);
CREATE INDEX CONCURRENTLY idx_contests_dates ON contests(start_time, end_time);
CREATE INDEX CONCURRENTLY idx_daily_perf_date ON daily_performance(date DESC);

-- Vacuum and analyze
VACUUM ANALYZE;
```

### 3. Redis Caching
```bash
# Install Redis
sudo apt install redis-server -y

# Start Redis
sudo systemctl start redis-server
sudo systemctl enable redis-server

# Add to .env
REDIS_URL=redis://localhost:6379
```

## Monitoring and Logging

### Install monitoring tools
```bash
# Install htop for process monitoring
sudo apt install htop -y

# Setup log rotation
sudo nano /etc/logrotate.d/exam-platform
```

Add:
```
/path/to/exam-platform/logs/*.log {
    daily
    missingok
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 www-data www-data
    sharedscripts
}
```

## Troubleshooting

### Check Application Status
```bash
pm2 status
pm2 logs exam-platform --lines 100
```

### Check Database Connection
```bash
psql -U exam_user -d exam_platform -c "SELECT NOW();"
```

### Check Nginx Status
```bash
sudo systemctl status nginx
sudo nginx -t
```

### Restart Services
```bash
# Restart application
pm2 restart exam-platform

# Restart Nginx
sudo systemctl restart nginx

# Restart PostgreSQL
sudo systemctl restart postgresql
```

## Security Checklist

- [ ] Change default passwords
- [ ] Enable firewall
- [ ] Install fail2ban for brute force protection
- [ ] Regular security updates
- [ ] Enable SSL/TLS
- [ ] Disable root SSH login
- [ ] Use SSH keys instead of passwords
- [ ] Regular database backups
- [ ] Monitor logs for suspicious activity
- [ ] Keep dependencies updated

## Scaling Considerations

### Horizontal Scaling
- Use load balancer (Nginx or AWS ALB)
- Run multiple application instances with PM2 cluster mode
- Use Redis for session storage
- Consider database replication

### Vertical Scaling
- Increase server resources (CPU, RAM)
- Optimize database queries
- Implement caching strategy
- Use CDN for static assets

## CI/CD Pipeline (GitHub Actions)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Deploy to server
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.SERVER_HOST }}
          username: ${{ secrets.SERVER_USER }}
          key: ${{ secrets.SSH_PRIVATE_KEY }}
          script: |
            cd /path/to/exam-platform-backend
            git pull origin main
            npm ci --production
            pm2 restart exam-platform
```

## Cost Estimation (AWS)

### Small Scale (< 1000 users)
- EC2 t3.medium: ~$30/month
- RDS PostgreSQL db.t3.micro: ~$15/month
- ElastiCache Redis: ~$15/month
- Total: ~$60/month

### Medium Scale (1000-10000 users)
- EC2 t3.large x2 (with load balancer): ~$120/month
- RDS PostgreSQL db.t3.medium: ~$60/month
- ElastiCache Redis: ~$25/month
- Total: ~$205/month

### Large Scale (10000+ users)
- EC2 m5.xlarge x3+: ~$500+/month
- RDS PostgreSQL db.r5.large: ~$200/month
- ElastiCache Redis: ~$50/month
- Total: ~$750+/month
*/

// ============================================
// FILE: API_DOCUMENTATION.md
// ============================================

/*
# API Documentation

Base URL: `https://api.yourdomain.com/api`

## Authentication

All authenticated endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

## Response Format

### Success Response
```json
{
  "data": {},
  "message": "Success message"
}
```

### Error Response
```json
{
  "error": "Error message",
  "details": []
}
```

## Endpoints

### Authentication

#### Register User
```
POST /auth/register
```

**Body:**
```json
{
  "email": "user@example.com",
  "username": "username",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "role": "student"
}
```

**Response:** `201 Created`
```json
{
  "message": "Registration successful",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "username": "username",
    "role": "student"
  },
  "token": "jwt_token",
  "refreshToken": "refresh_token"
}
```

#### Login
```
POST /auth/login
```

**Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:** `200 OK`
```json
{
  "message": "Login successful",
  "user": { ... },
  "token": "jwt_token",
  "refreshToken": "refresh_token"
}
```

#### Get Profile
```
GET /auth/profile
Headers: Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "profile": {
    "id": "uuid",
    "email": "user@example.com",
    "username": "username",
    "firstName": "John",
    "lastName": "Doe",
    "role": "student",
    "totalStudyHours": 50.5,
    "practiceStreak": 7,
    "totalPoints": 1500
  }
}
```

### Questions

#### Get All Questions
```
GET /questions?page=1&limit=20&subjectId=uuid&difficulty=medium
Headers: Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (optional): Page number, default 1
- `limit` (optional): Items per page, default 20
- `subjectId` (optional): Filter by subject
- `topicId` (optional): Filter by topic
- `difficulty` (optional): easy, medium, hard, expert
- `search` (optional): Search in question text

**Response:** `200 OK`
```json
{
  "questions": [
    {
      "id": "uuid",
      "questionText": "What is 2 + 2?",
      "optionA": "3",
      "optionB": "4",
      "optionC": "5",
      "optionD": "6",
      "difficulty": "easy",
      "subjectName": "Quantitative Aptitude",
      "topicName": "Arithmetic"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "pages": 5
  }
}
```

#### Create Question
```
POST /questions
Headers: Authorization: Bearer <token>
Role: educator, admin
```

**Body:**
```json
{
  "subjectId": "uuid",
  "topicId": "uuid",
  "questionText": "What is 2 + 2?",
  "optionA": "3",
  "optionB": "4",
  "optionC": "5",
  "optionD": "6",
  "correctAnswer": "B",
  "explanation": "2 + 2 equals 4",
  "difficulty": "easy",
  "tags": ["arithmetic", "basic"],
  "timeLimitSeconds": 60,
  "examTypeIds": ["uuid1", "uuid2"]
}
```

**Response:** `201 Created`

### Contests

#### Get All Contests
```
GET /contests?page=1&limit=20&status=scheduled&upcoming=true
Headers: Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "contests": [
    {
      "id": "uuid",
      "title": "SSC CGL Mock Test 1",
      "description": "Full length mock test",
      "startTime": "2025-10-01T10:00:00Z",
      "endTime": "2025-10-01T12:00:00Z",
      "durationMinutes": 120,
      "totalQuestions": 100,
      "participantsCount": 50,
      "status": "scheduled"
    }
  ]
}
```

#### Register for Contest
```
POST /contests/:id/register
Headers: Authorization: Bearer <token>
Role: student
```

**Response:** `200 OK`

#### Start Contest
```
POST /contests/:id/start
Headers: Authorization: Bearer <token>
Role: student
```

**Response:** `200 OK`
```json
{
  "message": "Contest started",
  "questions": [
    {
      "id": "uuid",
      "questionText": "...",
      "optionA": "...",
      "optionB": "...",
      "optionC": "...",
      "optionD": "..."
    }
  ],
  "duration": 120,
  "endTime": "2025-10-01T12:00:00Z"
}
```

#### Submit Answer
```
POST /contests/:id/questions/:questionId/submit
Headers: Authorization: Bearer <token>
Role: student
```

**Body:**
```json
{
  "answer": "B",
  "timeSpent": 45
}
```

**Response:** `200 OK`
```json
{
  "message": "Answer submitted",
  "isCorrect": true
}
```

#### Submit Contest
```
POST /contests/:id/submit
Headers: Authorization: Bearer <token>
Role: student
```

**Response:** `200 OK`
```json
{
  "message": "Contest submitted successfully",
  "results": {
    "totalScore": 85,
    "correctAnswers": 85,
    "wrongAnswers": 10,
    "unanswered": 5,
    "timeTaken": 115
  }
}
```

#### Get Leaderboard
```
GET /contests/:id/leaderboard?page=1&limit=50
Headers: Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "leaderboard": [
    {
      "rank": 1,
      "username": "topstudent",
      "firstName": "John",
      "lastName": "Doe",
      "totalScore": 95,
      "correctAnswers": 95,
      "timeTaken": 110,
      "percentile": 99.5,
      "isCurrentUser": false
    }
  ]
}
```

### Practice

#### Start Practice Session
```
POST /practice/start
Headers: Authorization: Bearer <token>
Role: student
```

**Body:**
```json
{
  "subjectId": "uuid",
  "topicId": "uuid",
  "practiceMode": "topic_wise",
  "difficulty": "medium",
  "limit": 20
}
```

**Response:** `200 OK`
```json
{
  "session": {
    "id": "uuid",
    "startedAt": "2025-09-30T10:00:00Z"
  },
  "questions": [ ... ]
}
```

#### Submit Practice Answer
```
POST /practice/:sessionId/submit
Headers: Authorization: Bearer <token>
Role: student
```

**Body:**
```json
{
  "questionId": "uuid",
  "answer": "B",
  "timeSpent": 30
}
```

**Response:** `200 OK`
```json
{
  "isCorrect": true,
  "correctAnswer": "B",
  "explanation": "Detailed explanation..."
}
```

### Analytics

#### Get Dashboard
```
GET /analytics/dashboard
Headers: Authorization: Bearer <token>
Role: student
```

**Response:** `200 OK`
```json
{
  "overview": {
    "totalStudyHours": 50.5,
    "currentStreak": 7,
    "totalQuestionsAttempted": 500,
    "totalCorrectAnswers": 425,
    "overallAccuracy": 85,
    "contestsParticipated": 10,
    "badgesEarned": 5
  },
  "subjectPerformance": [ ... ],
  "recentActivity": [ ... ],
  "recentBadges": [ ... ]
}
```

### Social

#### Follow User
```
POST /social/follow/:userId
Headers: Authorization: Bearer <token>
```

#### Create Study Group
```
POST /groups
Headers: Authorization: Bearer <token>
```

**Body:**
```json
{
  "name": "SSC CGL Aspirants 2025",
  "description": "Group for SSC CGL preparation",
  "examTypeId": "uuid",
  "visibility": "public",
  "maxMembers": 100
}
```

### Leaderboards

#### Get Overall Leaderboard
```
GET /leaderboards/overall?page=1&limit=50
Headers: Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "leaderboard": [
    {
      "rank": 1,
      "username": "topuser",
      "totalPoints": 5000,
      "practiceStreak": 30,
      "badgesCount": 20,
      "isCurrentUser": false
    }
  ]
}
```

## Rate Limiting

- 100 requests per 15 minutes per IP
- Authentication endpoints: 5 requests per 15 minutes

## Error Codes

- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `422` - Validation Error
- `429` - Too Many Requests
- `500` - Internal Server Error
*/