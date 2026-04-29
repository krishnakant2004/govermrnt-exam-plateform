// -- Contest submissions (individual answers)
// CREATE TABLE contest_submissions (
//     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
//     contest_participant_id UUID NOT NULL REFERENCES contest_participants(id) ON DELETE CASCADE,
//     question_id UUID NOT NULL REFERENCES questions(id),
//     selected_answer CHAR(1) CHECK (selected_answer IN ('A', 'B', 'C', 'D', 'E')),
//     is_correct BOOLEAN,
//     time_spent_seconds INT,
//     marks_obtained DECIMAL(5,2) DEFAULT 0,
//     answered_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
//     UNIQUE(contest_participant_id, question_id)
// );