const pool = require("../config/database"); 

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