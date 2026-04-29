// -- Practice submissions
// CREATE TABLE practice_submissions (
//     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
//     practice_session_id UUID NOT NULL REFERENCES practice_sessions(id) ON DELETE CASCADE,
//     question_id UUID NOT NULL REFERENCES questions(id),
//     selected_answer CHAR(1) CHECK (selected_answer IN ('A', 'B', 'C', 'D', 'E')),
//     is_correct BOOLEAN,
//     time_spent_seconds INT,
//     attempted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
// );