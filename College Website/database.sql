-- Import or run this SQL in phpMyAdmin to create college_db, admissions, and student_records tables

CREATE DATABASE IF NOT EXISTS college_db;
USE college_db;

CREATE TABLE IF NOT EXISTS admissions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_name VARCHAR(100) NOT NULL,
  roll_number VARCHAR(30) NOT NULL,
  email VARCHAR(120) NOT NULL,
  mobile VARCHAR(15) NOT NULL,
  course VARCHAR(100) NOT NULL,
  gender VARCHAR(20) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS student_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  roll_number VARCHAR(30) NOT NULL,
  student_name VARCHAR(100) NOT NULL,
  branch VARCHAR(100) NOT NULL,
  semester VARCHAR(20) NOT NULL,
  subject_code VARCHAR(30) NOT NULL,
  subject_name VARCHAR(120) NOT NULL,
  internal_marks INT NOT NULL DEFAULT 0,
  external_marks INT NOT NULL DEFAULT 0,
  total_marks INT NOT NULL DEFAULT 0,
  cgpa DECIMAL(4,2) NOT NULL DEFAULT 0.00,
  attendance VARCHAR(20) NOT NULL DEFAULT '90%'
);

INSERT INTO student_records
  (roll_number, student_name, branch, semester, subject_code, subject_name, internal_marks, external_marks, total_marks, cgpa, attendance)
VALUES
  ('CS101', 'Aarav Sharma', 'Computer Science & Engineering', '3rd', 'BCS301', 'Data Structures and Algorithms', 18, 62, 80, 7.90, '92%'),
  ('CS101', 'Aarav Sharma', 'Computer Science & Engineering', '3rd', 'BCS305', 'Web Technology', 18, 67, 85, 7.90, '92%'),
  ('CS102', 'Riya Gupta', 'Computer Science & Engineering', '3rd', 'BCS301', 'Data Structures and Algorithms', 19, 68, 87, 8.45, '95%'),
  ('IT103', 'Kabir Singh', 'Information Technology', '3rd', 'BIT305', 'Web Technology', 18, 64, 82, 7.55, '88%');
