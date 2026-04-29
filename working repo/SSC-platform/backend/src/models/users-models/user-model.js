// -- Main users table
// CREATE TABLE users (
//     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
//     email VARCHAR(255) UNIQUE NOT NULL,
//     username VARCHAR(50) UNIQUE NOT NULL,
//     password_hash VARCHAR(255) NOT NULL,
//     role user_role NOT NULL DEFAULT 'student',
//     status user_status NOT NULL DEFAULT 'active',
//     first_name VARCHAR(100),
//     last_name VARCHAR(100),
//     phone VARCHAR(20),
//     profile_picture_url TEXT,
//     date_of_birth DATE,
//     created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
//     updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
//     last_login_at TIMESTAMP WITH TIME ZONE,
//     email_verified BOOLEAN DEFAULT FALSE,
//     CONSTRAINT email_format CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$')
// );
