# 🏥 Clinic Management System - Setup Instructions

## Requirements
- XAMPP (Apache + MySQL + PHP)
- Modern web browser

## Step-by-Step Setup

### 1. Install XAMPP
- Download XAMPP from https://www.apachefriends.org/
- Install and start Apache and MySQL

### 2. Create Database
1. Open phpMyAdmin (http://localhost/phpmyadmin)
2. Click "New" to create a database
3. Copy the SQL from `database.sql` file
4. Paste and execute in phpMyAdmin

### 3. Setup PHP Backend
1. Copy all files from the `/php` folder
2. Paste them into `C:\xampp\htdocs\clinic\` (create `clinic` folder if it doesn't exist)
   
   Your structure should be:
   ```
   C:\xampp\htdocs\clinic\
   ├── config.php
   ├── auth.php
   ├── patients.php
   ├── doctors.php
   ├── appointments.php
   ├── hash_generator.php
   └── update_passwords.php
   ```

### 4. Test Backend
**IMPORTANT: First, test if your PHP setup is working correctly!**

1. **Test PHP and Database Connection:**
   - Open browser: `http://localhost/clinic/test_connection.php`
   - You should see JSON data showing database connection status
   - If you see errors or blank page, check the troubleshooting section below

2. **Test Patients API:**
   - Open browser: `http://localhost/clinic/patients.php`
   - You should see JSON data (even if empty array `[]`)
   
If either test fails, see the Troubleshooting section below.

### 5. Run React Frontend
- The React app is already running in this environment
- It will connect to http://localhost/clinic/

## Default Login Credentials

**Admin Account:**
- Username: `admin`
- Password: `admin123`

**Doctor Account:**
- Username: `doctor1`
- Password: `doctor123`

**Patient Account:**
- Username: `patient1`
- Password: `patient123`

## Features by Role

### Admin
- ✅ View all reports and statistics
- ✅ Manage patients (add, edit, delete)
- ✅ Manage doctors (add, edit, delete)
- ✅ Manage appointments (create, update, cancel)

### Doctor
- ✅ View reports
- ✅ View and manage patients
- ✅ Manage appointments

### Patient
- ✅ View reports
- ✅ View and request appointments

## Troubleshooting

### Step 1: Verify XAMPP is Running
1. Open XAMPP Control Panel
2. Make sure **Apache** has a green "Running" status
3. Make sure **MySQL** has a green "Running" status
4. If not running, click "Start" for each service

### Step 2: Verify PHP Files Location
Your files MUST be at: `C:\xampp\htdocs\clinic\`

Check that these files exist:
- `C:\xampp\htdocs\clinic\config.php`
- `C:\xampp\htdocs\clinic\auth.php`
- `C:\xampp\htdocs\clinic\patients.php`
- `C:\xampp\htdocs\clinic\doctors.php`
- `C:\xampp\htdocs\clinic\appointments.php`
- `C:\xampp\htdocs\clinic\test_connection.php`

### Step 3: Test Database Connection
**Open in browser:** `http://localhost/clinic/test_connection.php`

**If you see JSON with "database": "Connected"** ✅
- Your PHP and database are working correctly!

**If you see blank page or errors** ❌
- Check if database `clinic_db` exists in phpMyAdmin
- Verify you ran the `database.sql` file to create tables
- Check XAMPP error logs at `C:\xampp\apache\logs\error.log`

### Common Errors

#### "Cannot connect to server" Error
- Make sure XAMPP Apache is running (green in Control Panel)
- Check if MySQL is running (green in Control Panel)
- Verify PHP files are in `C:\xampp\htdocs\clinic\`
- Try accessing `http://localhost/` to see if Apache is working

#### "Empty response from server" Error
This means the PHP file exists but produced no output. Common causes:

1. **Database doesn't exist:**
   - Open phpMyAdmin: `http://localhost/phpmyadmin`
   - Check if `clinic_db` database exists
   - If not, run the SQL from `database.sql`

2. **PHP Fatal Error:**
   - Open `C:\xampp\apache\logs\error.log`
   - Look for recent errors
   - Common: "Table doesn't exist" = run database.sql again

3. **Wrong file location:**
   - Files must be in `C:\xampp\htdocs\clinic\` NOT `clinic\php\`
   
4. **Test with diagnostic tool:**
   - Open: `http://localhost/clinic/test_connection.php`
   - This will show exactly what's wrong

### Database Connection Error
- Open phpMyAdmin and verify `clinic_db` database exists
- Check if tables are created (users, patients, doctors, appointments)
- Verify config.php has correct database credentials

### CORS Error
- The PHP files already have CORS headers
- Make sure you're accessing from the correct origin

## Database Schema

**users** - Stores all user accounts (admin, doctor, patient)
- id, username, password, role, name

**doctors** - Doctor-specific information
- id, user_id, specialization, phone

**patients** - Patient-specific information
- id, user_id, date_of_birth, gender, phone, address, medical_notes

**appointments** - Appointment records
- id, patient_id, doctor_id, appointment_date, appointment_time, status, notes

## API Endpoints

### Authentication
- POST `/clinic/auth.php` - Login
- POST `/clinic/auth.php?action=logout` - Logout
- GET `/clinic/auth.php` - Get current user

### Patients
- GET `/clinic/patients.php` - Get all patients
- GET `/clinic/patients.php?id=1` - Get single patient
- POST `/clinic/patients.php` - Create patient
- PUT `/clinic/patients.php` - Update patient
- DELETE `/clinic/patients.php?id=1` - Delete patient

### Doctors
- GET `/clinic/doctors.php` - Get all doctors
- POST `/clinic/doctors.php` - Create doctor
- PUT `/clinic/doctors.php` - Update doctor
- DELETE `/clinic/doctors.php?id=1` - Delete doctor

### Appointments
- GET `/clinic/appointments.php` - Get all appointments
- POST `/clinic/appointments.php` - Create appointment
- PUT `/clinic/appointments.php` - Update appointment
- DELETE `/clinic/appointments.php?id=1` - Delete appointment

## Notes
- All passwords are hashed using PHP's password_hash()
- Sessions are used for authentication
- The system is simplified for learning purposes
- Not suitable for production use with real patient data
