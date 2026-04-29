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