// -- Exam types (SSC, Railway, Banking, etc.)
// CREATE TABLE exam_types (
//     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
//     name VARCHAR(100) UNIQUE NOT NULL,
//     code VARCHAR(20) UNIQUE NOT NULL,
//     description TEXT,
//     is_active BOOLEAN DEFAULT TRUE,
//     created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
// );