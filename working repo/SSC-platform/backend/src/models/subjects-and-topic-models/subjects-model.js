// -- Subjects (Quantitative Aptitude, Reasoning, English, GK)
// CREATE TABLE subjects (
//     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
//     name VARCHAR(100) NOT NULL,
//     code VARCHAR(20) UNIQUE NOT NULL,
//     description TEXT,
//     icon_url TEXT,
//     display_order INT,
//     is_active BOOLEAN DEFAULT TRUE,
//     created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
// );