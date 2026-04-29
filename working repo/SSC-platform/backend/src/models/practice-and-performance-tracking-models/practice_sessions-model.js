// CREATE TYPE practice_mode AS ENUM ('topic_wise', 'random', 'difficulty_based', 'exam_mode');

// -- Practice sessions
// CREATE TABLE practice_sessions (
//     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
//     user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
//     subject_id UUID REFERENCES subjects(id),
//     topic_id UUID REFERENCES topics(id),
//     exam_type_id UUID REFERENCES exam_types(id),
//     practice_mode practice_mode NOT NULL DEFAULT 'topic_wise',
//     started_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
//     ended_at TIMESTAMP WITH TIME ZONE,
//     total_questions INT DEFAULT 0,
//     correct_answers INT DEFAULT 0,
//     wrong_answers INT DEFAULT 0,
//     skipped INT DEFAULT 0,
//     time_spent_minutes INT
// );