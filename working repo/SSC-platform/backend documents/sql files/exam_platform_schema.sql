-- ============================================
-- GOVERNMENT EXAM PREPARATION PLATFORM
-- PostgreSQL Database Schema
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- USER MANAGEMENT
-- ============================================

-- User roles enum
CREATE TYPE user_role AS ENUM ('admin', 'educator', 'student');

-- User status enum
CREATE TYPE user_status AS ENUM ('active', 'inactive', 'suspended', 'pending');

-- Main users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role user_role NOT NULL DEFAULT 'student',
    status user_status NOT NULL DEFAULT 'active',
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    phone VARCHAR(20),
    profile_picture_url TEXT,
    date_of_birth DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_login_at TIMESTAMP WITH TIME ZONE,
    email_verified BOOLEAN DEFAULT FALSE,
    CONSTRAINT email_format CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$')
);



-- Student profiles (extended information for students)
CREATE TABLE student (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    target_exam VARCHAR(100), -- e.g., "SSC CGL 2025"
    bio TEXT,
    education_level VARCHAR(100),
    total_study_hours DECIMAL(10,2) DEFAULT 0,
    practice_streak INT DEFAULT 0,
    longest_streak INT DEFAULT 0,
    last_practice_date DATE,
    total_points INT DEFAULT 0,
    profile_visibility VARCHAR(20) DEFAULT 'public', -- public, private, friends
    allow_followers BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Educator profiles
CREATE TABLE educator (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    specialization TEXT[], -- Array of subjects
    bio TEXT,
    experience_years INT,
    designation VARCHAR(100),                      -- Professor, Assistant Professor, Lecturer, etc.
    department VARCHAR(100),                       -- Computer Science, Mathematics, etc.
    specialization VARCHAR(200),                   -- Area of expertise
    employment_type VARCHAR(50) CHECK (employment_type IN ('full_time', 'part_time', 'contract', 'visiting', 'guest')),
    
    experience_in_institution_years DECIMAL(4,1),  -- Experience in current institution
    total_students_taught INT DEFAULT 0,
    rating DECIMAL(3,2) DEFAULT 0.00,
    verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE educators (
    educator_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    
    -- Professional Information
    designation VARCHAR(100),                      -- Professor, Assistant Professor, Lecturer, etc.
    department VARCHAR(100),                       -- Computer Science, Mathematics, etc.
    qualification VARCHAR(150),                    -- Ph.D., M.Tech, M.Sc, etc.
    specialization VARCHAR(200),                   -- Area of expertise
    employment_type VARCHAR(50) CHECK (employment_type IN ('full_time', 'part_time', 'contract', 'visiting', 'guest')),
    
    experience_in_institution_years DECIMAL(4,1),  -- Experience in current institution
    
);
-- ============================================
-- SUBJECTS AND TOPICS
-- ============================================

-- Exam types (SSC, Railway, Banking, etc.)
CREATE TABLE exam_types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) UNIQUE NOT NULL,
    code VARCHAR(20) UNIQUE NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Subjects (Quantitative Aptitude, Reasoning, English, GK)
CREATE TABLE subjects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) UNIQUE NOT NULL,
    description TEXT,
    icon_url TEXT,
    display_order INT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Topics within subjects
CREATE TABLE topics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    parent_topic_id UUID REFERENCES topics(id), -- For subtopics
    display_order INT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(subject_id, name)
);

-- Link exam types to subjects
CREATE TABLE exam_type_subjects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    exam_type_id UUID NOT NULL REFERENCES exam_types(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    weightage DECIMAL(5,2), -- Percentage weightage in exam
    UNIQUE(exam_type_id, subject_id)
);

-- ============================================
-- QUESTIONS BANK
-- ============================================

CREATE TYPE question_difficulty AS ENUM ('easy', 'medium', 'hard', 'expert');
CREATE TYPE question_status AS ENUM ('draft', 'published', 'archived', 'under_review');

-- Questions table
CREATE TABLE questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    subject_id UUID NOT NULL REFERENCES subjects(id),
    topic_id UUID REFERENCES topics(id),
    created_by UUID NOT NULL REFERENCES users(id),
    question_text TEXT NOT NULL,
    question_image_url TEXT,
    option_a TEXT NOT NULL,
    option_b TEXT NOT NULL,
    option_c TEXT,
    option_d TEXT,
    option_e TEXT,
    correct_answer CHAR(1) NOT NULL CHECK (correct_answer IN ('A', 'B', 'C', 'D', 'E')),
    explanation TEXT,
    explanation_image_url TEXT,
    difficulty question_difficulty NOT NULL DEFAULT 'medium',
    status question_status NOT NULL DEFAULT 'draft',
    points INT DEFAULT 1,
    time_limit_seconds INT DEFAULT 60,
    total_attempts INT DEFAULT 0,
    correct_attempts INT DEFAULT 0,
    tags TEXT[], -- Array of tags
    source VARCHAR(255), -- Source of question
    year_asked INT, -- If from previous year papers
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Question exam type mapping
CREATE TABLE question_exam_types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    exam_type_id UUID NOT NULL REFERENCES exam_types(id) ON DELETE CASCADE,
    UNIQUE(question_id, exam_type_id)
);

-- ============================================
-- CONTESTS AND EXAMS
-- ============================================

CREATE TYPE contest_type AS ENUM ('practice', 'mock_test', 'contest', 'championship');
CREATE TYPE contest_visibility AS ENUM ('public', 'private', 'restricted');
CREATE TYPE contest_status AS ENUM ('draft', 'scheduled', 'ongoing', 'completed', 'cancelled');

-- Contests/Exams table
CREATE TABLE contests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    created_by UUID NOT NULL REFERENCES users(id),
    exam_type_id UUID REFERENCES exam_types(id),
    contest_type contest_type NOT NULL DEFAULT 'practice',
    visibility contest_visibility NOT NULL DEFAULT 'public',
    status contest_status NOT NULL DEFAULT 'draft',
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE NOT NULL,
    duration_minutes INT NOT NULL,
    total_marks INT NOT NULL,
    passing_marks INT,
    negative_marking BOOLEAN DEFAULT FALSE,
    negative_marks_per_question DECIMAL(3,2) DEFAULT 0,
    max_participants INT, -- NULL for unlimited
    current_participants INT DEFAULT 0,
    show_answers_after_completion BOOLEAN DEFAULT TRUE,
    randomize_questions BOOLEAN DEFAULT TRUE,
    randomize_options BOOLEAN DEFAULT TRUE,
    is_recurring BOOLEAN DEFAULT FALSE,
    recurrence_pattern VARCHAR(50), -- daily, weekly, monthly
    region_restriction VARCHAR(100), -- Geographic restriction
    requires_approval BOOLEAN DEFAULT FALSE,
    banner_image_url TEXT,
    rules_text TEXT,
    prize_details TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT valid_time CHECK (end_time > start_time)
);

-- Contest questions mapping
CREATE TABLE contest_questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    contest_id UUID NOT NULL REFERENCES contests(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES questions(id),
    question_order INT NOT NULL,
    marks INT NOT NULL DEFAULT 1,
    negative_marks DECIMAL(3,2) DEFAULT 0,
    UNIQUE(contest_id, question_id),
    UNIQUE(contest_id, question_order)
);

-- Contest participants
CREATE TABLE contest_participants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    contest_id UUID NOT NULL REFERENCES contests(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    registered_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    started_at TIMESTAMP WITH TIME ZONE,
    submitted_at TIMESTAMP WITH TIME ZONE,
    time_taken_minutes INT,
    total_score DECIMAL(8,2) DEFAULT 0,
    correct_answers INT DEFAULT 0,
    wrong_answers INT DEFAULT 0,
    unanswered INT DEFAULT 0,
    rank INT,
    percentile DECIMAL(5,2),
    rating_change INT DEFAULT 0,
    is_approved BOOLEAN DEFAULT TRUE,
    UNIQUE(contest_id, user_id)
);

-- Contest submissions (individual answers)
CREATE TABLE contest_submissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    contest_participant_id UUID NOT NULL REFERENCES contest_participants(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES questions(id),
    selected_answer CHAR(1) CHECK (selected_answer IN ('A', 'B', 'C', 'D', 'E')),
    is_correct BOOLEAN,
    time_spent_seconds INT,
    marks_obtained DECIMAL(5,2) DEFAULT 0,
    answered_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(contest_participant_id, question_id)
);

-- ============================================
-- PRACTICE AND PERFORMANCE TRACKING
-- ============================================

CREATE TYPE practice_mode AS ENUM ('topic_wise', 'random', 'difficulty_based', 'exam_mode');

-- Practice sessions
CREATE TABLE practice_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subject_id UUID REFERENCES subjects(id),
    topic_id UUID REFERENCES topics(id),
    exam_type_id UUID REFERENCES exam_types(id),
    practice_mode practice_mode NOT NULL DEFAULT 'random',
    started_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    ended_at TIMESTAMP WITH TIME ZONE,
    total_questions INT DEFAULT 0,
    correct_answers INT DEFAULT 0,
    wrong_answers INT DEFAULT 0,
    skipped INT DEFAULT 0,
    time_spent_minutes INT
);

-- Practice submissions
CREATE TABLE practice_submissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    practice_session_id UUID NOT NULL REFERENCES practice_sessions(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES questions(id),
    selected_answer CHAR(1) CHECK (selected_answer IN ('A', 'B', 'C', 'D', 'E')),
    is_correct BOOLEAN,
    time_spent_seconds INT,
    attempted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- User question stats (aggregated performance per question)
CREATE TABLE user_question_stats (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    total_attempts INT DEFAULT 0,
    correct_attempts INT DEFAULT 0,
    last_attempted_at TIMESTAMP WITH TIME ZONE,
    UNIQUE(user_id, question_id)
);

-- User subject performance (aggregated by subject)
CREATE TABLE user_subject_performance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    total_questions_attempted INT DEFAULT 0,
    correct_answers INT DEFAULT 0,
    accuracy_percentage DECIMAL(5,2) DEFAULT 0,
    average_time_seconds DECIMAL(8,2),
    last_practiced_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, subject_id)
);

-- User topic performance (aggregated by topic)
CREATE TABLE user_topic_performance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    topic_id UUID NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
    total_questions_attempted INT DEFAULT 0,
    correct_answers INT DEFAULT 0,
    accuracy_percentage DECIMAL(5,2) DEFAULT 0,
    average_time_seconds DECIMAL(8,2),
    strength_level VARCHAR(20), -- weak, moderate, strong, expert
    last_practiced_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, topic_id)
);

-- Daily performance tracking
CREATE TABLE daily_performance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    questions_attempted INT DEFAULT 0,
    correct_answers INT DEFAULT 0,
    accuracy_percentage DECIMAL(5,2) DEFAULT 0,
    study_time_minutes INT DEFAULT 0,
    contests_participated INT DEFAULT 0,
    points_earned INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, date)
);

-- ============================================
-- GAMIFICATION
-- ============================================

-- Badge definitions
CREATE TABLE badges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    icon_url TEXT,
    category VARCHAR(50), -- achievement, streak, contest, subject
    criteria TEXT, -- JSON criteria for earning badge
    points INT DEFAULT 0,
    rarity VARCHAR(20), -- common, rare, epic, legendary
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- User badges
CREATE TABLE user_badges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    badge_id UUID NOT NULL REFERENCES badges(id),
    earned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    progress INT DEFAULT 100, -- For progressive badges
    UNIQUE(user_id, badge_id)
);

-- Achievements/Milestones
CREATE TABLE achievements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(50),
    points_earned INT DEFAULT 0,
    achieved_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- User ratings (for contest performance)
CREATE TABLE user_ratings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    contest_id UUID REFERENCES contests(id),
    rating INT NOT NULL DEFAULT 1000,
    rating_change INT DEFAULT 0,
    rank INT,
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Leaderboards (materialized view for performance)
CREATE TABLE leaderboards (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    leaderboard_type VARCHAR(50) NOT NULL, -- overall, subject, monthly, weekly
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    rank INT NOT NULL,
    score DECIMAL(10,2) NOT NULL,
    subject_id UUID REFERENCES subjects(id),
    period_start DATE,
    period_end DATE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(leaderboard_type, user_id, subject_id, period_start)
);

-- ============================================
-- SOCIAL FEATURES
-- ============================================

-- User follows
CREATE TABLE user_follows (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    follower_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    following_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    followed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(follower_id, following_id),
    CHECK (follower_id != following_id)
);

-- Study groups
CREATE TABLE study_groups (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(150) NOT NULL,
    description TEXT,
    created_by UUID NOT NULL REFERENCES users(id),
    exam_type_id UUID REFERENCES exam_types(id),
    visibility VARCHAR(20) DEFAULT 'public', -- public, private, invite_only
    max_members INT,
    current_members INT DEFAULT 0,
    group_image_url TEXT,
    rules TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Study group members
CREATE TABLE study_group_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    group_id UUID NOT NULL REFERENCES study_groups(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(20) DEFAULT 'member', -- admin, moderator, member
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(group_id, user_id)
);

-- Discussion forums
CREATE TABLE forum_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    group_id UUID REFERENCES study_groups(id) ON DELETE CASCADE,
    question_id UUID REFERENCES questions(id), -- If discussing a question
    title VARCHAR(255),
    content TEXT NOT NULL,
    parent_post_id UUID REFERENCES forum_posts(id), -- For replies
    is_pinned BOOLEAN DEFAULT FALSE,
    is_locked BOOLEAN DEFAULT FALSE,
    views_count INT DEFAULT 0,
    likes_count INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Forum post likes
CREATE TABLE forum_post_likes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID NOT NULL REFERENCES forum_posts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    liked_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(post_id, user_id)
);

-- Question comments/discussions
CREATE TABLE question_comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    comment TEXT NOT NULL,
    parent_comment_id UUID REFERENCES question_comments(id),
    is_approved BOOLEAN DEFAULT TRUE,
    likes_count INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Private messages
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    recipient_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subject VARCHAR(255),
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP WITH TIME ZONE,
    sent_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- NOTIFICATIONS
-- ============================================

CREATE TYPE notification_type AS ENUM (
    'contest_reminder', 'contest_result', 'badge_earned', 
    'achievement_unlocked', 'new_follower', 'message_received',
    'group_invite', 'comment_reply', 'streak_reminder'
);

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type notification_type NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT,
    link TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- CONTENT MANAGEMENT
-- ============================================

-- Study materials
CREATE TABLE study_materials (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    created_by UUID NOT NULL REFERENCES users(id),
    subject_id UUID REFERENCES subjects(id),
    topic_id UUID REFERENCES topics(id),
    content_type VARCHAR(50), -- pdf, video, article, notes
    file_url TEXT,
    thumbnail_url TEXT,
    is_free BOOLEAN DEFAULT TRUE,
    download_count INT DEFAULT 0,
    rating DECIMAL(3,2) DEFAULT 0.00,
    status VARCHAR(20) DEFAULT 'published',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Question bookmarks
CREATE TABLE user_bookmarks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    notes TEXT,
    bookmarked_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, question_id)
);

-- Question reports (for flagging issues)
CREATE TABLE question_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    reported_by UUID NOT NULL REFERENCES users(id),
    reason VARCHAR(50), -- incorrect_answer, typo, unclear, inappropriate
    description TEXT,
    status VARCHAR(20) DEFAULT 'pending', -- pending, reviewed, resolved, rejected
    reviewed_by UUID REFERENCES users(id),
    reviewed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- MONETIZATION
-- ============================================

-- Ad placements
CREATE TABLE ad_campaigns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    ad_provider VARCHAR(100), -- AdSense, custom, etc.
    placement_location VARCHAR(50), -- dashboard, between_questions, sidebar
    ad_content TEXT, -- HTML/Script for ad
    is_active BOOLEAN DEFAULT TRUE,
    impressions INT DEFAULT 0,
    clicks INT DEFAULT 0,
    start_date DATE,
    end_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- User ad interactions (for analytics)
CREATE TABLE ad_interactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ad_campaign_id UUID NOT NULL REFERENCES ad_campaigns(id),
    user_id UUID REFERENCES users(id),
    interaction_type VARCHAR(20), -- impression, click
    interacted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- SYSTEM SETTINGS
-- ============================================

-- Platform settings
CREATE TABLE system_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT,
    description TEXT,
    updated_by UUID REFERENCES users(id),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Audit logs
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50), -- user, question, contest, etc.
    entity_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

-- User indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_status ON users(status);

-- Question indexes
CREATE INDEX idx_questions_subject ON questions(subject_id);
CREATE INDEX idx_questions_topic ON questions(topic_id);
CREATE INDEX idx_questions_difficulty ON questions(difficulty);
CREATE INDEX idx_questions_status ON questions(status);
CREATE INDEX idx_questions_created_by ON questions(created_by);
CREATE INDEX idx_questions_tags ON questions USING GIN(tags);

-- Contest indexes
CREATE INDEX idx_contests_status ON contests(status);
CREATE INDEX idx_contests_start_time ON contests(start_time);
CREATE INDEX idx_contests_visibility ON contests(visibility);
CREATE INDEX idx_contests_exam_type ON contests(exam_type_id);

-- Contest participant indexes
CREATE INDEX idx_contest_participants_contest ON contest_participants(contest_id);
CREATE INDEX idx_contest_participants_user ON contest_participants(user_id);
CREATE INDEX idx_contest_participants_rank ON contest_participants(rank);

-- Performance indexes
CREATE INDEX idx_practice_sessions_user ON practice_sessions(user_id);
CREATE INDEX idx_practice_sessions_subject ON practice_sessions(subject_id);
CREATE INDEX idx_user_subject_perf_user ON user_subject_performance(user_id);
CREATE INDEX idx_user_topic_perf_user ON user_topic_performance(user_id);
CREATE INDEX idx_daily_perf_user_date ON daily_performance(user_id, date);

-- Social indexes
CREATE INDEX idx_user_follows_follower ON user_follows(follower_id);
CREATE INDEX idx_user_follows_following ON user_follows(following_id);
CREATE INDEX idx_forum_posts_user ON forum_posts(user_id);
CREATE INDEX idx_forum_posts_group ON forum_posts(group_id);
CREATE INDEX idx_forum_posts_question ON forum_posts(question_id);

-- Notification indexes
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_unread ON notifications(user_id, is_read);
CREATE INDEX idx_notifications_created ON notifications(created_at);

-- ============================================
-- FUNCTIONS AND TRIGGERS
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at trigger to relevant tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_student_profiles_updated_at BEFORE UPDATE ON student_profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_contests_updated_at BEFORE UPDATE ON contests
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_questions_updated_at BEFORE UPDATE ON questions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to update question statistics
CREATE OR REPLACE FUNCTION update_question_stats()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE questions 
        SET total_attempts = total_attempts + 1,
            correct_attempts = correct_attempts + CASE WHEN NEW.is_correct THEN 1 ELSE 0 END
        WHERE id = NEW.question_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for practice submissions
CREATE TRIGGER update_question_stats_practice
AFTER INSERT ON practice_submissions
FOR EACH ROW EXECUTE FUNCTION update_question_stats();

-- Trigger for contest submissions
CREATE TRIGGER update_question_stats_contest
AFTER INSERT ON contest_submissions
FOR EACH ROW EXECUTE FUNCTION update_question_stats();

-- Function to update streak
CREATE OR REPLACE FUNCTION update_user_streak()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE student_profiles 
        SET 
            last_practice_date = CURRENT_DATE,
            practice_streak = CASE 
                WHEN last_practice_date = CURRENT_DATE - INTERVAL '1 day' 
                THEN practice_streak + 1
                WHEN last_practice_date = CURRENT_DATE 
                THEN practice_streak
                ELSE 1
            END,
            longest_streak = GREATEST(longest_streak, 
                CASE 
                    WHEN last_practice_date = CURRENT_DATE - INTERVAL '1 day' 
                    THEN practice_streak + 1
                    WHEN last_practice_date = CURRENT_DATE 
                    THEN practice_streak
                    ELSE 1
                END
            )
        WHERE user_id = NEW.user_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER maintain_practice_streak
AFTER INSERT ON practice_sessions
FOR EACH ROW EXECUTE FUNCTION update_user_streak();

-- ============================================
-- VIEWS FOR COMMON QUERIES
-- ============================================

-- View for student dashboard
CREATE VIEW student_dashboard AS
SELECT 
    u.id as user_id,
    u.username,
    u.first_name,
    u.last_name,
    sp.target_exam,
    sp.total_study_hours,
    sp.practice_streak,
    sp.total_points,
    COUNT(DISTINCT ps.id) as total_practice_sessions,
    SUM(ps.correct_answers) as total_correct_answers,
    SUM(ps.total_questions) as total_questions_attempted,
    ROUND(
        CASE 
            WHEN SUM(ps.total_questions) > 0 
            THEN (SUM(ps.correct_answers)::DECIMAL / SUM(ps.total_questions)) * 100 
            ELSE 0 
        END, 2
    ) as overall_accuracy,
    COUNT(DISTINCT cp.contest_id) as contests_participated,
    COUNT(DISTINCT ub.badge_id) as badges_earned
FROM users u
LEFT JOIN student_profiles sp ON u.id = sp.user_id
LEFT JOIN practice_sessions ps ON u.id = ps.user_id
LEFT JOIN contest_participants cp ON u.id = cp.user_id
LEFT JOIN user_badges ub ON u.id = ub.user_id
WHERE u.role = 'student'
GROUP BY u.id, u.username, u.first_name, u.last_name, sp.target_exam, 
         sp.total_study_hours, sp.practice_streak, sp.total_points;

-- View for contest leaderboard
CREATE VIEW contest_leaderboard AS
SELECT 
    cp.contest_id,
    c.title as contest_title,
    u.id as user_id,
    u.username,
    u.first_name,
    u.last_name,
    cp.total_score,
    cp.rank,
    cp.percentile,
    cp.correct_answers,
    cp.wrong_answers,
    cp.time_taken_minutes
FROM contest_participants cp
JOIN users u ON cp.user_id = u.id
JOIN contests c ON cp.contest_id = c.id
WHERE cp.submitted_at IS NOT NULL
ORDER BY cp.contest_id, cp.rank;

-- View for question difficulty analysis
CREATE VIEW question_difficulty_analysis AS
SELECT 
    q.id as question_id,
    q.subject_id,
    s.name as subject_name,
    q.topic_id,
    t.name as topic_name,
    q.difficulty as assigned_difficulty,
    q.total_attempts,
    q.correct_attempts,
    ROUND(
        CASE 
            WHEN q.total_attempts > 0 
            THEN (q.correct_attempts::DECIMAL / q.total_attempts) * 100 
            ELSE 0 
        END, 2
    ) as success_rate,
    CASE 
        WHEN q.total_attempts > 0 AND 
             (q.correct_attempts::DECIMAL / q.total_attempts) > 0.8 
        THEN 'easy'
        WHEN q.total_attempts > 0 AND 
             (q.correct_attempts::DECIMAL / q.total_attempts) > 0.5 
        THEN 'medium'
        WHEN q.total_attempts > 0 
        THEN 'hard'
        ELSE 'not_enough_data'
    END as actual_difficulty
FROM questions q
LEFT JOIN subjects s ON q.subject_id = s.id
LEFT JOIN topics t ON q.topic_id = t.id;

-- ============================================
-- SAMPLE DATA INSERTIONS (Optional)
-- ============================================

-- Insert de
fault exam types
INSERT INTO exam_types (name, code, description) VALUES
('SSC CGL', 'SSC_CGL', 'Staff Selection Commission Combined Graduate Level'),
('SSC CHSL', 'SSC_CHSL', 'Staff Selection Commission Combined Higher Secondary Level'),
('Railway RRB NTPC', 'RRB_NTPC', 'Railway Recruitment Board Non-Technical Popular Categories'),
('IBPS PO', 'IBPS_PO', 'Institute of Banking Personnel Selection Probationary Officer'),
('IBPS Clerk', 'IBPS_CLERK', 'Institute of Banking Personnel Selection Clerk'),
('SBI PO', 'SBI_PO', 'State Bank of India Probationary Officer');

-- Insert default subjects
INSERT INTO subjects (name, code, description, display_order) VALUES
('Quantitative Aptitude', 'QUANT', 'Mathematical and numerical ability', 1),
('Logical Reasoning', 'REASONING', 'Logical and analytical reasoning', 2),
('English Language', 'ENGLISH', 'English grammar, vocabulary, and comprehension', 3),
('General Knowledge', 'GK', 'Current affairs and general awareness', 4),
('Computer Knowledge', 'COMPUTER', 'Basic computer and IT knowledge', 5);

-- Insert default badges
INSERT INTO badges (name, description, category, points, rarity) VALUES
('First Steps', 'Attempted your first 10 questions', 'achievement', 10, 'common'),
('Consistent Learner', 'Practiced for 7 consecutive days', 'streak', 50, 'rare'),
('Quant Master', 'Achieved 90% accuracy in Quantitative Aptitude', 'subject', 100, 'epic'),
('Contest Winner', 'Won a contest (Rank 1)', 'contest', 200, 'legendary'),
('Bookworm', 'Attempted 1000 questions', 'achievement', 150, 'epic');

-- ============================================
-- END OF SCHEMA
-- ============================================