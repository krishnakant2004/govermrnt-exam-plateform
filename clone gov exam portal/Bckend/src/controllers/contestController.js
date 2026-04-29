const pool = require("../config/database"); 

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