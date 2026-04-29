// -- Educator profiles
// CREATE TABLE educator (
//     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
//     user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
//     specialization TEXT[], -- Array of subjects
//     bio TEXT,
//     qualification VARCHAR(255),
//     experience_years INT,
//     total_students_taught INT DEFAULT 0,
//     rating DECIMAL(3,2) DEFAULT 0.00,
//     verified BOOLEAN DEFAULT FALSE,
//     created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
//     updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
// );