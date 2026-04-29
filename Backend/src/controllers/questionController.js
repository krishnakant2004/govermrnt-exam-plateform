const pool = require("../config/database"); 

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