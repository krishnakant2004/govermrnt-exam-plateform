-- 👥 Users Created:
-- 🔐 Admin Accounts (2)

-- admin@examace.com - System Administrator
-- superadmin@examace.com - Super Admin

-- 👨‍🏫 Educator Account (1)

-- educator@examace.com - John Educator (with profile)

-- 🎓 Student Accounts (3)

-- student1@test.com - Rahul Kumar
-- student2@test.com - Priya Sharma
-- student3@test.com - Arjun Verma

-- 🔑 Default Credentials:
-- All accounts use password: admin123
-- ⚠️ IMPORTANT Security Notes:
-- Seed users share password "admin123" (bcrypt below). For production:

-- Generate real bcrypt hash:

-- javascriptconst bcrypt = require('bcryptjs');
-- const hash = await bcrypt.hash('your-password', 10);

-- Or use backend API (recommended):

-- bashPOST /api/auth/register

-- Change passwords immediately after first login!

-- The script also includes:
-- ✅ Student profiles with realistic data
-- ✅ Educator profile with specializations
-- ✅ System settings configuration
-- ✅ Verification query to check users
-- ✅ Complete documentation
-- Run this AFTER your schema is created!





-- ============================================
-- CREATE ADMIN USER
-- SQL Script to create admin accounts
-- ============================================

-- NOTE: Password is hashed using bcrypt
-- Default password: "admin123" 
-- Bcrypt hash for "admin123": $2a$10$okDENi2zOm3H1ty0AOtKwuRve29PcPydUuA7gzb5ph3lgN/TNatoC
-- You should change this password after first login!

-- Create Admin User 1
INSERT INTO users (
    email,
    username,
    password_hash,
    role,
    status,
    first_name,
    last_name,
    phone,
    email_verified,
    created_at,
    updated_at
) VALUES (
    'admin@examace.com',
    'admin',
    '$2a$10$okDENi2zOm3H1ty0AOtKwuRve29PcPydUuA7gzb5ph3lgN/TNatoC',
    'admin',
    'active',
    'System',
    'Administrator',
    '+91-9876543210',
    TRUE,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);

-- Create Admin User 2 (Super Admin)
INSERT INTO users (
    email,
    username,
    password_hash,
    role,
    status,
    first_name,
    last_name,
    phone,
    email_verified,
    created_at,
    updated_at
) VALUES (
    'superadmin@examace.com',
    'superadmin',
    '$2a$10$okDENi2zOm3H1ty0AOtKwuRve29PcPydUuA7gzb5ph3lgN/TNatoC',
    'admin',
    'active',
    'Super',
    'Admin',
    '+91-9876543211',
    TRUE,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);

-- Create Educator User (for testing)
INSERT INTO users (
    email,
    username,
    password_hash,
    role,
    status,
    first_name,
    last_name,
    phone,
    email_verified,
    created_at,
    updated_at
) VALUES (
    'educator@examace.com',
    'educator1',
    '$2a$10$okDENi2zOm3H1ty0AOtKwuRve29PcPydUuA7gzb5ph3lgN/TNatoC',
    'educator',
    'active',
    'John',
    'Educator',
    '+91-9876543212',
    TRUE,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);

-- Create educator profile for the educator user
INSERT INTO educator_profiles (
    user_id,
    specialization,
    bio,
    qualification,
    experience_years,
    verified,
    created_at,
    updated_at
) VALUES (
    (SELECT id FROM users WHERE email = 'educator@examace.com'),
    ARRAY['Quantitative Aptitude', 'Logical Reasoning'],
    'Experienced educator with 5+ years of teaching government exam aspirants.',
    'M.Sc. Mathematics, B.Ed.',
    5,
    TRUE,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);

-- Create Test Student Users (for testing)
INSERT INTO users (
    email,
    username,
    password_hash,
    role,
    status,
    first_name,
    last_name,
    phone,
    email_verified,
    created_at,
    updated_at
) VALUES 
(
    'student1@test.com',
    'student1',
    '$2a$10$okDENi2zOm3H1ty0AOtKwuRve29PcPydUuA7gzb5ph3lgN/TNatoC',
    'student',
    'active',
    'Rahul',
    'Kumar',
    '+91-9876543213',
    TRUE,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
),
(
    'student2@test.com',
    'student2',
    '$2a$10$okDENi2zOm3H1ty0AOtKwuRve29PcPydUuA7gzb5ph3lgN/TNatoC',
    'student',
    'active',
    'Priya',
    'Sharma',
    '+91-9876543214',
    TRUE,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
),
(
    'student3@test.com',
    'student3',
    '$2a$10$okDENi2zOm3H1ty0AOtKwuRve29PcPydUuA7gzb5ph3lgN/TNatoC',
    'student',
    'active',
    'Arjun',
    'Verma',
    '+91-9876543215',
    TRUE,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);

-- Create student profiles for test students
INSERT INTO student_profiles (
    user_id,
    target_exam,
    bio,
    location,
    education_level,
    total_study_hours,
    practice_streak,
    longest_streak,
    last_practice_date,
    total_points,
    profile_visibility,
    allow_followers,
    created_at,
    updated_at
) VALUES 
(
    (SELECT id FROM users WHERE email = 'student1@test.com'),
    'SSC CGL 2024',
    'Aspiring for SSC CGL',
    'Delhi',
    'Graduate',
    50.5,
    7,
    15,
    CURRENT_DATE,
    1250,
    'public',
    TRUE,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
),
(
    (SELECT id FROM users WHERE email = 'student2@test.com'),
    'SSC CHSL 2024',
    'Preparing for government exams',
    'Mumbai',
    'Graduate',
    35.0,
    5,
    10,
    CURRENT_DATE,
    980,
    'public',
    TRUE,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
),
(
    (SELECT id FROM users WHERE email = 'student3@test.com'),
    'Railway RRB NTPC',
    'Railway exam aspirant',
    'Bangalore',
    'Graduate',
    45.0,
    10,
    12,
    CURRENT_DATE,
    1100,
    'public',
    TRUE,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);

-- ============================================
-- VERIFICATION QUERY
-- ============================================

-- Check if users were created successfully
SELECT 
    id,
    email,
    username,
    role,
    status,
    first_name,
    last_name,
    created_at
FROM users
WHERE role IN ('admin', 'educator')
ORDER BY role, created_at;

-- ============================================
-- LOGIN CREDENTIALS FOR TESTING
-- ============================================

/*
DEFAULT CREDENTIALS:
==================

ADMIN ACCOUNTS:
1. Email: admin@examace.com
   Password: admin123
   Username: admin

2. Email: superadmin@examace.com
   Password: admin123
   Username: superadmin

EDUCATOR ACCOUNT:
Email: educator@examace.com
Password: admin123
Username: educator1

STUDENT ACCOUNTS:
1. Email: student1@test.com
   Password: admin123
   Username: student1

2. Email: student2@test.com
   Password: admin123
   Username: student2

3. Email: student3@test.com
   Password: admin123
   Username: student3

IMPORTANT SECURITY NOTES:
========================
1. Seed accounts use shared password "admin123" (dev/test only)
2. Generate new bcrypt hashes for production deployments
3. Change passwords immediately after first login
4. Never commit production passwords to version control

HOW TO GENERATE REAL PASSWORD HASH:
===================================
Use bcryptjs in Node.js:

const bcrypt = require('bcryptjs');
const hash = await bcrypt.hash('your-password', 10);
console.log(hash);

Then replace the password_hash values above with the real hash.

ALTERNATIVE - Let Backend Handle It:
====================================
You can also use the backend registration API to create users:

POST /api/auth/register
{
  "email": "admin@examace.com",
  "username": "admin",
  "password": "your-secure-password",
  "firstName": "System",
  "lastName": "Administrator",
  "role": "admin"
}

This is safer as the backend will properly hash the password.
*/

-- ============================================
-- OPTIONAL: Create System Settings
-- ============================================

INSERT INTO system_settings (setting_key, setting_value, description, updated_at) VALUES
('platform_name', 'ExamAce', 'Name of the platform', CURRENT_TIMESTAMP),
('admin_email', 'admin@examace.com', 'Primary admin email', CURRENT_TIMESTAMP),
('max_login_attempts', '5', 'Maximum failed login attempts', CURRENT_TIMESTAMP),
('session_timeout', '3600', 'Session timeout in seconds', CURRENT_TIMESTAMP),
('maintenance_mode', 'false', 'Platform maintenance mode', CURRENT_TIMESTAMP);

-- ============================================
-- FIX: If you already inserted users with the old fake hash, run once:
-- ============================================
-- UPDATE users
-- SET password_hash = '$2a$10$okDENi2zOm3H1ty0AOtKwuRve29PcPydUuA7gzb5ph3lgN/TNatoC'
-- WHERE password_hash = '$2a$10$xQH5Y9X8zJZ8zJZ8zJZ8zOwxRxLxYxYxYxYxYxYxYxYxYxYxYxYxY';

-- ============================================
-- END OF SCRIPT
-- ============================================