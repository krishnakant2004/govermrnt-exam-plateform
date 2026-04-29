// -- Daily performance tracking
// CREATE TABLE daily_performance (
//     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
//     user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
//     date DATE NOT NULL,
//     questions_attempted INT DEFAULT 0,
//     correct_answers INT DEFAULT 0,
//     accuracy_percentage DECIMAL(5,2) DEFAULT 0,
//     study_time_minutes INT DEFAULT 0,
//     contests_participated INT DEFAULT 0,
//     points_earned INT DEFAULT 0,
//     created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
//     UNIQUE(user_id, date)
// );