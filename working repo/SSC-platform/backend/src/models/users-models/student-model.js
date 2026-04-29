// -- Student profiles (extended information for students)
// CREATE TABLE student (
//     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
//     user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
//     target_exam VARCHAR(100), -- e.g., "SSC CGL 2025"
//     bio TEXT,
//     location VARCHAR(100),
//     education_level VARCHAR(100),
//     total_study_hours DECIMAL(10,2) DEFAULT 0,
//     practice_streak INT DEFAULT 0,
//     longest_streak INT DEFAULT 0,
//     last_practice_date DATE,
//     total_points INT DEFAULT 0,
//     visibility VARCHAR(20) DEFAULT 'public', -- public, private, friends
//     ratting INT DEFAULT 600,
//     created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
//     updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
// );    