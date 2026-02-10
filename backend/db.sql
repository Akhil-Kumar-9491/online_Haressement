USE leave_management_db;

DROP TABLE IF EXISTS leaves;
DROP TABLE IF EXISTS users;
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,

  role ENUM('Student', 'Teacher') NOT NULL,

  className VARCHAR(100) DEFAULT NULL,
  teacherId INT DEFAULT NULL,
  teacherName VARCHAR(100) DEFAULT NULL,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE leaves (
  id INT AUTO_INCREMENT PRIMARY KEY,

  user_id INT NOT NULL,

  from_date DATE NOT NULL,
  to_date DATE NOT NULL,
  reason VARCHAR(255),

  status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',

  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);


