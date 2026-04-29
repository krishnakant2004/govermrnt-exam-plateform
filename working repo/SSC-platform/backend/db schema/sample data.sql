-- ============================================
-- SAMPLE DATA INSERTIONS (Optional)
-- ============================================

-- Insert default exam types
INSERT INTO exam_types (name, code, description) VALUES
('SSC CGL', 'SSC_CGL', 'Staff Selection Commission Combined Graduate Level'),
('SSC CHSL', 'SSC_CHSL', 'Staff Selection Commission Combined Higher Secondary Level'),
('Railway RRB NTPC', 'RRB_NTPC', 'Railway Recruitment Board Non-Technical Popular Categories'),
('IBPS PO', 'IBPS_PO', 'Institute of Banking Personnel Selection Probationary Officer'),
('IBPS Clerk', 'IBPS_CLERK', 'Institute of Banking Personnel Selection Clerk'),
('SBI PO', 'SBI_PO', 'State Bank of India Probationary Officer');

-- Insert default subjects
INSERT INTO subjects (name, code, description, display_order) VALUES
('Quantitative Aptitude', 'QUANT', 'Mathematical and numerical ability', 1),
('Logical Reasoning', 'REASONING', 'Logical and analytical reasoning', 2),
('English Language', 'ENGLISH', 'English grammar, vocabulary, and comprehension', 3),
('General Knowledge', 'GK', 'Current affairs and general awareness', 4),
('Computer Knowledge', 'COMPUTER', 'Basic computer and IT knowledge', 5);