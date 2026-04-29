// CREATE TYPE question_difficulty AS ENUM ('easy', 'medium', 'hard', 'expert');
// CREATE TYPE question_status AS ENUM ('draft', 'published', 'archived', 'under_review');

// -- Questions table
// CREATE TABLE questions (
//     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
//     subject_id UUID NOT NULL REFERENCES subjects(id),
//     topic_id UUID REFERENCES topics(id),
//     created_by UUID NOT NULL REFERENCES users(id),
//     question_text TEXT NOT NULL,
//     question_image_url TEXT,
//     option_a TEXT NOT NULL,
//     option_b TEXT NOT NULL,
//     option_c TEXT,
//     option_d TEXT,
//     option_e TEXT,
//     correct_answer CHAR(1) NOT NULL CHECK (correct_answer IN ('A', 'B', 'C', 'D', 'E')),
//     explanation TEXT,
//     explanation_image_url TEXT,
//     difficulty question_difficulty NOT NULL DEFAULT 'medium',
//     status question_status NOT NULL DEFAULT 'draft',
//     points INT DEFAULT 1,
//     time_limit_seconds INT DEFAULT 60,
//     total_attempts INT DEFAULT 0,
//     correct_attempts INT DEFAULT 0,
//     tags TEXT[], -- Array of tags
//     source VARCHAR(255), -- Source of question
//     year_asked INT, -- If from previous year papers
//     approved_by UUID REFERENCES users(id),
//     approved_at TIMESTAMP WITH TIME ZONE,
//     created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
//     updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
// );