// -- User question stats (aggregated performance per question)
// CREATE TABLE user_question_stats (
//     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
//     user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
//     question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
//     total_attempts INT DEFAULT 0,
//     correct_attempts INT DEFAULT 0,
//     last_attempted_at TIMESTAMP WITH TIME ZONE,
//     UNIQUE(user_id, question_id)
// );