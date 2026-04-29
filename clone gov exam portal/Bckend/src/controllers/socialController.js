const pool = require("../config/database"); 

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