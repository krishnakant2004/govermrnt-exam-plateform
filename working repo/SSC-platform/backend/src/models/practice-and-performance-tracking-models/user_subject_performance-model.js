// -- User subject performance (aggregated by subject)
// CREATE TABLE user_subject_performance (
//     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
//     user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
//     subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
//     total_questions_attempted INT DEFAULT 0,
//     correct_answers INT DEFAULT 0,
//     accuracy_percentage DECIMAL(5,2) DEFAULT 0,
//     average_time_seconds DECIMAL(8,2),
//     last_practiced_at TIMESTAMP WITH TIME ZONE,
//     created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
//     updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
//     UNIQUE(user_id, subject_id)
// );