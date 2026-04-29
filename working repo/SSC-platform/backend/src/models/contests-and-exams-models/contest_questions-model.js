// -- Contest questions mapping
// CREATE TABLE contest_questions (
//     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
//     contest_id UUID NOT NULL REFERENCES contests(id) ON DELETE CASCADE,
//     question_id UUID NOT NULL REFERENCES questions(id),
//     question_order INT NOT NULL,
//     marks INT NOT NULL DEFAULT 1,
//     negative_marks DECIMAL(3,2) DEFAULT 0,
//     UNIQUE(contest_id, question_id),
//     UNIQUE(contest_id, question_order)
// );