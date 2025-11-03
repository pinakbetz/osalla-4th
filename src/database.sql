-- Create Database
CREATE DATABASE IF NOT EXISTS clinic_db;
USE clinic_db;

-- Users table (admin, doctor, patient)
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'doctor', 'patient') NOT NULL,
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Doctors table
CREATE TABLE doctors (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    specialization VARCHAR(100),
    phone VARCHAR(20),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Patients table
CREATE TABLE patients (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    date_of_birth DATE,
    gender ENUM('male', 'female', 'other'),
    phone VARCHAR(20),
    address TEXT,
    medical_notes TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Appointments table
CREATE TABLE appointments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    appointment_date DATE NOT NULL,
    appointment_time TIME NOT NULL,
    status ENUM('pending', 'approved', 'cancelled') DEFAULT 'pending',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
);

-- Insert default admin user (password: admin123)
-- Hash generated using: password_hash('admin123', PASSWORD_DEFAULT)
INSERT INTO users (username, password, role, name) 
VALUES ('admin', '$2y$10$YourActualHashWillBeHere1', 'admin', 'Administrator');

-- Insert sample doctor (username: doctor1, password: doctor123)
-- Hash generated using: password_hash('doctor123', PASSWORD_DEFAULT)
INSERT INTO users (username, password, role, name) 
VALUES ('doctor1', '$2y$10$YourActualHashWillBeHere2', 'doctor', 'Dr. Smith');

INSERT INTO doctors (user_id, specialization, phone) 
VALUES (2, 'General Practitioner', '555-0101');

-- Insert sample patient (username: patient1, password: patient123)
-- Hash generated using: password_hash('patient123', PASSWORD_DEFAULT)
INSERT INTO users (username, password, role, name) 
VALUES ('patient1', '$2y$10$YourActualHashWillBeHere3', 'patient', 'John Doe');

INSERT INTO patients (user_id, date_of_birth, gender, phone, address) 
VALUES (3, '1990-05-15', 'male', '555-0202', '123 Main St');
