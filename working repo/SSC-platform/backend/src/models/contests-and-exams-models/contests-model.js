// CREATE TYPE contest_type AS ENUM ('practice', 'mock_test', 'contest', 'championship');
// CREATE TYPE contest_visibility AS ENUM ('public', 'private', 'restricted');
// CREATE TYPE contest_status AS ENUM ('draft', 'scheduled', 'ongoing', 'completed', 'cancelled');

// -- Contests/Exams table
// CREATE TABLE contests (
//     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
//     title VARCHAR(255) NOT NULL,
//     description TEXT,
//     created_by UUID NOT NULL REFERENCES users(id),
//     exam_type_id UUID REFERENCES exam_types(id),
//     contest_type contest_type NOT NULL DEFAULT 'practice',
//     visibility contest_visibility NOT NULL DEFAULT 'public',
//     status contest_status NOT NULL DEFAULT 'draft',
//     start_time TIMESTAMP WITH TIME ZONE NOT NULL,
//     end_time TIMESTAMP WITH TIME ZONE NOT NULL,
//     duration_minutes INT NOT NULL,
//     total_marks INT NOT NULL,
//     passing_marks INT,
//     negative_marking BOOLEAN DEFAULT FALSE,
//     negative_marks_per_question DECIMAL(3,2) DEFAULT 0,
//     max_participants INT, -- NULL for unlimited
//     current_participants INT DEFAULT 0,
//     show_answers_after_completion BOOLEAN DEFAULT TRUE,
//     randomize_questions BOOLEAN DEFAULT TRUE,
//     randomize_options BOOLEAN DEFAULT TRUE,
//     is_recurring BOOLEAN DEFAULT FALSE,
//     recurrence_pattern VARCHAR(50), -- daily, weekly, monthly
//     region_restriction VARCHAR(100), -- Geographic restriction
//     requires_approval BOOLEAN DEFAULT FALSE,
//     banner_image_url TEXT,
//     rules_text TEXT,
//     prize_details TEXT,
//     created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
//     updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
//     CONSTRAINT valid_time CHECK (end_time > start_time)
// );