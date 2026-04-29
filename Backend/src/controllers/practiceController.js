const pool = require("../config/database"); 

class PracticeController {
  static async startPractice(req, res, next) {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      const { subjectId, topicId, examTypeId, practiceMode = 'topic_wise', limit = 20 } = req.body;
      console.log(`subject Id: ${subjectId}`);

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
        questionQuery += ` AND q.subject_id = $${paramCount}`;
        queryParams.push(subjectId);
        paramCount++;
      }
      
      if (topicId) {
        questionQuery += ` AND q.topic_id = $${paramCount}`;
        queryParams.push(topicId);
        paramCount++;
      }
      
      if (practiceMode === 'difficulty_based' && req.body.difficulty) {
        questionQuery += ` AND q.difficulty = $${paramCount}`;
        queryParams.push(req.body.difficulty);
        paramCount++;
      }
      
      questionQuery += ` ORDER BY RANDOM() LIMIT $${paramCount}`;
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