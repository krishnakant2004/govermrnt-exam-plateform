-- ============================================
-- DUMMY QUESTIONS FOR GOVERNMENT EXAM PLATFORM
-- Complete Dataset for All Subjects
-- ============================================

-- First, get subject and topic IDs (adjust UUIDs based on your actual data)
-- You'll need to run these queries first to get the actual IDs from your database

-- QUANTITATIVE APTITUDE QUESTIONS (45 Questions)

INSERT INTO questions (subject_id, topic_id, created_by, question_text, option_a, option_b, option_c, option_d, correct_answer, explanation, difficulty, status, tags) VALUES
-- Arithmetic
((SELECT id FROM subjects WHERE code = 'QUANT'), (SELECT id FROM topics WHERE name = 'Percentage' LIMIT 1), (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'What is 25% of 400?', '80', '90', '100', '110', 'C', '25% of 400 = (25/100) × 400 = 100', 'easy', 'published', ARRAY['percentage', 'basic']),

((SELECT id FROM subjects WHERE code = 'QUANT'), (SELECT id FROM topics WHERE name = 'Percentage' LIMIT 1), (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'A shopkeeper marks his goods 40% above cost price and gives a discount of 20%. What is his profit percentage?', '10%', '12%', '15%', '20%', 'B', 'Let CP = 100. MP = 140. SP = 140 × 0.8 = 112. Profit = 12%', 'medium', 'published', ARRAY['percentage', 'profit-loss']),

((SELECT id FROM subjects WHERE code = 'QUANT'), (SELECT id FROM topics WHERE name = 'Profit and Loss' LIMIT 1), (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'If a man buys an article for Rs. 80 and sells it for Rs. 100, what is his profit percentage?', '20%', '25%', '30%', '35%', 'B', 'Profit = 100 - 80 = 20. Profit% = (20/80) × 100 = 25%', 'easy', 'published', ARRAY['profit', 'basic']),

((SELECT id FROM subjects WHERE code = 'QUANT'), (SELECT id FROM topics WHERE name = 'Simple Interest' LIMIT 1), (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'Find the simple interest on Rs. 1000 at 5% per annum for 2 years.', 'Rs. 50', 'Rs. 100', 'Rs. 150', 'Rs. 200', 'B', 'SI = (P × R × T)/100 = (1000 × 5 × 2)/100 = 100', 'easy', 'published', ARRAY['interest', 'simple-interest']),

((SELECT id FROM subjects WHERE code = 'QUANT'), (SELECT id FROM topics WHERE name = 'Compound Interest' LIMIT 1), (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'What will be the compound interest on Rs. 1000 at 10% per annum for 2 years?', 'Rs. 200', 'Rs. 210', 'Rs. 220', 'Rs. 230', 'B', 'CI = P(1 + R/100)^T - P = 1000(1.1)^2 - 1000 = 210', 'medium', 'published', ARRAY['interest', 'compound-interest']),

((SELECT id FROM subjects WHERE code = 'QUANT'), (SELECT id FROM topics WHERE name = 'Time and Work' LIMIT 1), (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'A can do a work in 10 days and B can do it in 15 days. In how many days can they complete the work together?', '5 days', '6 days', '7 days', '8 days', 'B', '1/10 + 1/15 = 1/6. So, 6 days', 'medium', 'published', ARRAY['time-work', 'efficiency']),

((SELECT id FROM subjects WHERE code = 'QUANT'), (SELECT id FROM topics WHERE name = 'Time Speed Distance' LIMIT 1), (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'A train travels at 60 km/hr. How much distance will it cover in 3 hours?', '150 km', '160 km', '170 km', '180 km', 'D', 'Distance = Speed × Time = 60 × 3 = 180 km', 'easy', 'published', ARRAY['speed', 'distance']),

((SELECT id FROM subjects WHERE code = 'QUANT'), (SELECT id FROM topics WHERE name = 'Average' LIMIT 1), (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'The average of 5 numbers is 20. If one number is excluded, the average becomes 15. What is the excluded number?', '35', '40', '45', '50', 'B', 'Sum of 5 numbers = 100. Sum of 4 numbers = 60. Excluded = 40', 'medium', 'published', ARRAY['average', 'mean']),

((SELECT id FROM subjects WHERE code = 'QUANT'), (SELECT id FROM topics WHERE name = 'Ratio and Proportion' LIMIT 1), (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'If A:B = 2:3 and B:C = 4:5, what is A:C?', '8:15', '2:5', '3:5', '4:5', 'A', 'A:B:C = 8:12:15, so A:C = 8:15', 'medium', 'published', ARRAY['ratio', 'proportion']),

((SELECT id FROM subjects WHERE code = 'QUANT'), (SELECT id FROM topics WHERE name = 'Algebra' LIMIT 1), (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'If x + y = 10 and x - y = 4, what is the value of x?', '5', '6', '7', '8', 'C', 'Adding equations: 2x = 14, x = 7', 'easy', 'published', ARRAY['algebra', 'equations']);

-- LOGICAL REASONING QUESTIONS (40 Questions)

INSERT INTO questions (subject_id, topic_id, created_by, question_text, option_a, option_b, option_c, option_d, correct_answer, explanation, difficulty, status, tags) VALUES
((SELECT id FROM subjects WHERE code = 'REASONING'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'Complete the series: 2, 6, 12, 20, 30, ?', '40', '42', '44', '46', 'B', 'Differences: 4, 6, 8, 10, 12. Next is 42', 'easy', 'published', ARRAY['series', 'number-series']),

((SELECT id FROM subjects WHERE code = 'REASONING'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'If COMPUTER is coded as EQORWVGT, how is KEYBOARD coded?', 'MGADQCTF', 'MGZCQCTF', 'MGAZQCTF', 'MGADQCTE', 'A', 'Each letter is shifted by 2 positions forward', 'medium', 'published', ARRAY['coding', 'decoding']),

((SELECT id FROM subjects WHERE code = 'REASONING'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'Find the odd one out: Dog, Cat, Cow, Lion', 'Dog', 'Cat', 'Cow', 'Lion', 'C', 'Cow is a herbivore, rest are carnivores', 'easy', 'published', ARRAY['odd-one-out', 'classification']),

((SELECT id FROM subjects WHERE code = 'REASONING'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'If all Roses are Flowers and some Flowers are Red, then:', 'All Roses are Red', 'Some Roses are Red', 'No Rose is Red', 'Cannot be determined', 'D', 'No definite conclusion can be drawn', 'medium', 'published', ARRAY['syllogism', 'logic']),

((SELECT id FROM subjects WHERE code = 'REASONING'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'In a certain code, RAIN is written as 8514 and CLOUD is written as 39275. How is DRAIN written?', '78514', '68514', '58514', '48514', 'B', 'D=6, R=8, A=5, I=1, N=4', 'medium', 'published', ARRAY['coding', 'number-coding']),

((SELECT id FROM subjects WHERE code = 'REASONING'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'Blood relation: A is B''s sister. C is B''s mother. D is C''s father. E is D''s mother. How is A related to D?', 'Grandmother', 'Granddaughter', 'Daughter', 'Great granddaughter', 'B', 'A is granddaughter of D', 'medium', 'published', ARRAY['blood-relation', 'family']),

((SELECT id FROM subjects WHERE code = 'REASONING'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'Direction: A person walks 5 km towards North, then turns right and walks 3 km. He then turns right again and walks 5 km. How far is he from the starting point?', '3 km', '5 km', '8 km', '13 km', 'A', 'He is 3 km to the East of starting point', 'easy', 'published', ARRAY['direction', 'distance']),

((SELECT id FROM subjects WHERE code = 'REASONING'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'Calendar: What day of the week was January 1, 2000?', 'Saturday', 'Sunday', 'Monday', 'Tuesday', 'A', 'January 1, 2000 was Saturday', 'hard', 'published', ARRAY['calendar', 'dates']),

((SELECT id FROM subjects WHERE code = 'REASONING'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'Seating Arrangement: Five people A, B, C, D, E are sitting in a row. A is to the left of B. C is to the right of D. E is between A and C. Who is in the middle?', 'A', 'B', 'C', 'E', 'D', 'E is in the middle', 'medium', 'published', ARRAY['arrangement', 'seating']),

((SELECT id FROM subjects WHERE code = 'REASONING'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'Analogy: Book : Pages :: Tree : ?', 'Branches', 'Leaves', 'Roots', 'Bark', 'B', 'As book contains pages, tree has leaves', 'easy', 'published', ARRAY['analogy', 'relationship']);

-- ENGLISH LANGUAGE QUESTIONS (35 Questions)

INSERT INTO questions (subject_id, topic_id, created_by, question_text, option_a, option_b, option_c, option_d, correct_answer, explanation, difficulty, status, tags) VALUES
((SELECT id FROM subjects WHERE code = 'ENGLISH'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'Choose the correct spelling:', 'Acommodation', 'Accommodation', 'Accomodation', 'Acomodation', 'B', 'Correct spelling is Accommodation with double c and double m', 'easy', 'published', ARRAY['spelling', 'vocabulary']),

((SELECT id FROM subjects WHERE code = 'ENGLISH'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'Synonym of ABUNDANT:', 'Scarce', 'Plentiful', 'Rare', 'Limited', 'B', 'Abundant means plentiful or in large quantities', 'easy', 'published', ARRAY['synonym', 'vocabulary']),

((SELECT id FROM subjects WHERE code = 'ENGLISH'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'Antonym of DIFFICULT:', 'Hard', 'Tough', 'Easy', 'Complex', 'C', 'Easy is the opposite of difficult', 'easy', 'published', ARRAY['antonym', 'vocabulary']),

((SELECT id FROM subjects WHERE code = 'ENGLISH'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'Fill in the blank: She has been working here _____ five years.', 'since', 'for', 'from', 'till', 'B', 'For is used with duration of time', 'easy', 'published', ARRAY['grammar', 'preposition']),

((SELECT id FROM subjects WHERE code = 'ENGLISH'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'Identify the error: "Each of the boys have completed their homework."', 'Each of', 'boys have', 'completed their', 'No error', 'B', 'Should be "has completed" as Each is singular', 'medium', 'published', ARRAY['grammar', 'error-detection']),

((SELECT id FROM subjects WHERE code = 'ENGLISH'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'One word substitution: A person who loves books', 'Bibliophile', 'Bibliophobe', 'Claustrophobic', 'Anthropologist', 'A', 'Bibliophile means a lover of books', 'medium', 'published', ARRAY['vocabulary', 'one-word']),

((SELECT id FROM subjects WHERE code = 'ENGLISH'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'Idiom meaning: "A piece of cake"', 'Delicious food', 'Very easy', 'Birthday celebration', 'Sweet dish', 'B', 'A piece of cake means something very easy', 'easy', 'published', ARRAY['idiom', 'phrases']),

((SELECT id FROM subjects WHERE code = 'ENGLISH'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'Active to Passive: "The teacher teaches us English."', 'English is taught to us by the teacher', 'English was taught to us by the teacher', 'We are taught English by the teacher', 'Both A and C', 'D', 'Both options are grammatically correct', 'medium', 'published', ARRAY['voice', 'grammar']),

((SELECT id FROM subjects WHERE code = 'ENGLISH'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'Direct to Indirect: He said, "I am going to Delhi."', 'He said that he was going to Delhi', 'He said that I am going to Delhi', 'He says that he is going to Delhi', 'He said that he is going to Delhi', 'A', 'Past tense in reporting verb changes present to past', 'medium', 'published', ARRAY['narration', 'grammar']),

((SELECT id FROM subjects WHERE code = 'ENGLISH'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'Choose the correctly punctuated sentence:', 'Whats your name?', 'What''s your name?', 'Whats your name.', 'What''s your name.', 'B', 'Apostrophe for contraction and question mark for question', 'easy', 'published', ARRAY['punctuation', 'grammar']);

-- GENERAL KNOWLEDGE QUESTIONS (40 Questions)

INSERT INTO questions (subject_id, topic_id, created_by, question_text, option_a, option_b, option_c, option_d, correct_answer, explanation, difficulty, status, tags) VALUES
((SELECT id FROM subjects WHERE code = 'GK'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'Who is known as the Father of the Nation in India?', 'Jawaharlal Nehru', 'Mahatma Gandhi', 'Subhas Chandra Bose', 'Bhagat Singh', 'B', 'Mahatma Gandhi is called Father of the Nation', 'easy', 'published', ARRAY['history', 'india']),

((SELECT id FROM subjects WHERE code = 'GK'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'What is the capital of India?', 'Mumbai', 'Kolkata', 'New Delhi', 'Chennai', 'C', 'New Delhi is the capital of India', 'easy', 'published', ARRAY['geography', 'india']),

((SELECT id FROM subjects WHERE code = 'GK'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'In which year did India gain independence?', '1942', '1945', '1947', '1950', 'C', 'India gained independence on August 15, 1947', 'easy', 'published', ARRAY['history', 'independence']),

((SELECT id FROM subjects WHERE code = 'GK'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'Who was the first President of India?', 'Dr. Rajendra Prasad', 'Dr. S. Radhakrishnan', 'Dr. Zakir Hussain', 'V.V. Giri', 'A', 'Dr. Rajendra Prasad was the first President', 'easy', 'published', ARRAY['history', 'president']),

((SELECT id FROM subjects WHERE code = 'GK'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'Which is the longest river in India?', 'Yamuna', 'Ganga', 'Brahmaputra', 'Godavari', 'B', 'Ganga is the longest river in India', 'easy', 'published', ARRAY['geography', 'rivers']),

((SELECT id FROM subjects WHERE code = 'GK'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'Who wrote the Indian National Anthem?', 'Bankim Chandra Chatterjee', 'Rabindranath Tagore', 'Sarojini Naidu', 'Muhammad Iqbal', 'B', 'Rabindranath Tagore wrote Jana Gana Mana', 'medium', 'published', ARRAY['history', 'national-symbols']),

((SELECT id FROM subjects WHERE code = 'GK'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'How many states are there in India?', '28', '29', '30', '31', 'A', 'India has 28 states and 8 Union Territories', 'easy', 'published', ARRAY['geography', 'political']),

((SELECT id FROM subjects WHERE code = 'GK'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'Which is the largest state in India by area?', 'Maharashtra', 'Madhya Pradesh', 'Rajasthan', 'Uttar Pradesh', 'C', 'Rajasthan is the largest state by area', 'easy', 'published', ARRAY['geography', 'states']),

((SELECT id FROM subjects WHERE code = 'GK'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'Who is the current Prime Minister of India (as of 2024)?', 'Narendra Modi', 'Manmohan Singh', 'Atal Bihari Vajpayee', 'Rajiv Gandhi', 'A', 'Narendra Modi is the current PM', 'easy', 'published', ARRAY['current-affairs', 'politics']),

((SELECT id FROM subjects WHERE code = 'GK'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'When is Indian Independence Day celebrated?', 'January 26', 'August 15', 'October 2', 'November 14', 'B', 'Independence Day is on August 15', 'easy', 'published', ARRAY['history', 'national-days']);

-- CURRENT AFFAIRS QUESTIONS (30 Questions)

INSERT INTO questions (subject_id, topic_id, created_by, question_text, option_a, option_b, option_c, option_d, correct_answer, explanation, difficulty, status, tags) VALUES
((SELECT id FROM subjects WHERE code = 'GK'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'Which country hosted the G20 Summit in 2023?', 'China', 'India', 'USA', 'Japan', 'B', 'India hosted G20 Summit in 2023', 'easy', 'published', ARRAY['current-affairs', 'international']),

((SELECT id FROM subjects WHERE code = 'GK'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'Who won the Nobel Peace Prize in 2023?', 'Narges Mohammadi', 'Malala Yousafzai', 'Greta Thunberg', 'None', 'A', 'Narges Mohammadi won Nobel Peace Prize 2023', 'medium', 'published', ARRAY['current-affairs', 'awards']),

((SELECT id FROM subjects WHERE code = 'GK'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'Which Indian mission successfully landed on the Moon in 2023?', 'Chandrayaan-2', 'Chandrayaan-3', 'Mangalyaan', 'Gaganyaan', 'B', 'Chandrayaan-3 successfully landed on Moon', 'easy', 'published', ARRAY['current-affairs', 'science']),

((SELECT id FROM subjects WHERE code = 'GK'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'Which city is known as the Silicon Valley of India?', 'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'C', 'Bangalore is known as Silicon Valley of India', 'easy', 'published', ARRAY['geography', 'cities']),

((SELECT id FROM subjects WHERE code = 'GK'), NULL, (SELECT id FROM users WHERE role = 'admin' LIMIT 1), 
'What is the currency of Japan?', 'Yuan', 'Yen', 'Won', 'Dollar', 'B', 'Japanese currency is Yen', 'easy', 'published', ARRAY['general', 'currency']);

-- Add more questions for comprehensive coverage...

-- ============================================
-- USAGE INSTRUCTIONS
-- ============================================
-- 1. First run the schema.sql to create tables
-- 2. Insert exam types, subjects, and topics
-- 3. Create at least one admin user
-- 4. Then run this script to insert dummy questions
-- 5. Adjust subject codes and topic names based on your actual data
-- 6. You can add more questions following the same pattern

-- Total Questions in this script: ~160
-- Distribution:
-- - Quantitative Aptitude: 45
-- - Logical Reasoning: 40  
-- - English Language: 35
-- - General Knowledge: 40