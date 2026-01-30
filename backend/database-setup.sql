-- =====================================================
-- Online Harassment Complaint Portal - Database Setup
-- Run this script in MySQL to create the database
-- =====================================================

-- Create database
CREATE DATABASE IF NOT EXISTS harassment_portal;

-- Use the database
USE harassment_portal;

-- Create complaints table
CREATE TABLE IF NOT EXISTS complaints (
    id INT AUTO_INCREMENT PRIMARY KEY,
    complaint_id VARCHAR(20) UNIQUE NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(100) NOT NULL,
    is_anonymous BOOLEAN DEFAULT TRUE,
    status VARCHAR(50) DEFAULT 'submitted',
    priority VARCHAR(20) DEFAULT 'Medium',
    incident_date DATE NULL,
    incident_location VARCHAR(255) NULL,
    platform VARCHAR(100) NULL,
    accused_info TEXT NULL,
    complainant_name VARCHAR(100) NULL,
    complainant_email VARCHAR(100) NULL,
    complainant_phone VARCHAR(20) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create files table for uploaded evidence
CREATE TABLE IF NOT EXISTS complaint_files (
    id INT AUTO_INCREMENT PRIMARY KEY,
    complaint_id VARCHAR(20) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_type VARCHAR(100),
    file_size INT,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (complaint_id) REFERENCES complaints(complaint_id) ON DELETE CASCADE
);

-- Create status history table
CREATE TABLE IF NOT EXISTS status_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    complaint_id VARCHAR(20) NOT NULL,
    status VARCHAR(50) NOT NULL,
    notes TEXT,
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (complaint_id) REFERENCES complaints(complaint_id) ON DELETE CASCADE
);

-- Insert some sample data (optional)
INSERT INTO complaints (complaint_id, description, category, status, priority) VALUES
('COMP-001', 'Received threatening messages on social media platform.', 'Cyber Bullying', 'under_investigation', 'High'),
('COMP-002', 'Continuous harassment through email and messages.', 'Online Harassment', 'submitted', 'Medium'),
('COMP-003', 'Someone created fake accounts using my identity and photos.', 'Identity Theft', 'resolved', 'High');

-- Show success message
SELECT 'Database setup completed successfully!' AS Message;
