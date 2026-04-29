// -- Question exam type mapping
// CREATE TABLE question_exam_types (
//     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
//     question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
//     exam_type_id UUID NOT NULL REFERENCES exam_types(id) ON DELETE CASCADE,
//     UNIQUE(question_id, exam_type_id)
// );