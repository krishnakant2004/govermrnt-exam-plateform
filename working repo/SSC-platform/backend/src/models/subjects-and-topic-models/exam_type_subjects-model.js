// -- Link exam types to subjects
// CREATE TABLE exam_type_subjects (
//     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
//     exam_type_id UUID NOT NULL REFERENCES exam_types(id) ON DELETE CASCADE,
//     subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
//     weightage DECIMAL(5,2), -- Percentage weightage in exam
//     UNIQUE(exam_type_id, subject_id)
// );