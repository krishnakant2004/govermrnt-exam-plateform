// -- Contest participants
// CREATE TABLE contest_participants (
//     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
//     contest_id UUID NOT NULL REFERENCES contests(id) ON DELETE CASCADE,
//     user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
//     registered_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
//     started_at TIMESTAMP WITH TIME ZONE,
//     submitted_at TIMESTAMP WITH TIME ZONE,
//     time_taken_minutes INT,
//     total_score DECIMAL(8,2) DEFAULT 0,
//     correct_answers INT DEFAULT 0,
//     wrong_answers INT DEFAULT 0,
//     unanswered INT DEFAULT 0,
//     rank INT,
//     percentile DECIMAL(5,2),
//     rating_change INT DEFAULT 0,
//     is_approved BOOLEAN DEFAULT TRUE,
//     UNIQUE(contest_id, user_id)
// );