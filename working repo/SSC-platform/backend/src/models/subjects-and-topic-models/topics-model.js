// -- Topics within subjects
// CREATE TABLE topics (
//     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
//     subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
//     name VARCHAR(150) NOT NULL,
//     description TEXT,
//     parent_topic_id UUID REFERENCES topics(id), -- For subtopics
//     display_order INT,
//     is_active BOOLEAN DEFAULT TRUE,
//     created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
//     UNIQUE(subject_id, name)
// );