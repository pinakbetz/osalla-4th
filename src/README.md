# 🏥 Clinic Management System

A complete clinic patient record and appointment system with role-based authentication (Admin, Doctor, Patient) and reporting features.

---

## ⚠️ CRITICAL: Before You Start!

This is a **React frontend + PHP backend** application. The React app runs here in this environment, but the **PHP files MUST be copied to your XAMPP server**.

### 🚨 Required Setup Steps (Do These First!)

**1. Install XAMPP**
   - Download from https://www.apachefriends.org/
   - Install and start **Apache** and **MySQL**

**2. Copy PHP Files to XAMPP**
   - **Source:** Look in the `/php` folder of this project
   - **Destination:** `C:\xampp\htdocs\clinic\`
   - **Copy ALL files:** `appointments.php`, `auth.php`, `config.php`, `doctors.php`, `patients.php`, `test_connection.php`, `hash_generator.php`, `update_passwords.php`

**3. Create Database**
   - Open phpMyAdmin: http://localhost/phpmyadmin
   - Create database named: `clinic_db`
   - Copy SQL from `database.sql` file
   - Execute in phpMyAdmin

**4. Test Connection**
   - Open: http://localhost/clinic/test_connection.php
   - Should show JSON with "database": "Connected" ✅

**If you skip these steps, you'll get "Empty response from server" errors!**

---

## 📖 Detailed Setup Guide

See these files for complete instructions:
- **[COPY_FILES_TO_XAMPP.md](COPY_FILES_TO_XAMPP.md)** - Step-by-step file copying guide
- **[SETUP_INSTRUCTIONS.md](SETUP_INSTRUCTIONS.md)** - Complete setup and troubleshooting

---

## 🎯 Features

### Admin Portal
- ✅ Full dashboard with statistics
- ✅ Manage patients (add, edit, delete)
- ✅ Manage doctors (add, edit, delete)
- ✅ Manage appointments (create, update, cancel)
- ✅ View all reports

### Doctor Portal
- ✅ Beautiful blue-themed interface
- ✅ View today's appointments
- ✅ Approve/decline appointment requests
- ✅ View patient details
- ✅ Filter appointments (pending, today, upcoming, past)
- ✅ Search patients

### Patient Portal
- ✅ Green-themed personal dashboard
- ✅ View health profile
- ✅ Request new appointments
- ✅ View appointment history
- ✅ Track appointment status

---

## 🔑 Login Credentials

**Admin Account:**
- Username: `admin`
- Password: `password`

**Doctor Account:**
- Username: `doctor1`
- Password: `password`

**Patient Account:**
- Username: `patient1`
- Password: `password`

---

## 🛠️ Troubleshooting

### "Empty response from server" Error

**This means the PHP files are not in the right location!**

✅ **Fix:**
1. Make sure XAMPP Apache is running (green in XAMPP Control Panel)
2. Verify PHP files are at: `C:\xampp\htdocs\clinic\`
3. Test: http://localhost/clinic/test_connection.php

### "Cannot connect to server" Error

**XAMPP is not running or PHP files don't exist**

✅ **Fix:**
1. Open XAMPP Control Panel
2. Click "Start" on Apache (should turn green)
3. Click "Start" on MySQL (should turn green)
4. Verify files exist at: `C:\xampp\htdocs\clinic\`

### Database Errors

**Database doesn't exist or tables missing**

✅ **Fix:**
1. Open phpMyAdmin: http://localhost/phpmyadmin
2. Create database: `clinic_db`
3. Go to SQL tab
4. Copy ALL contents from `database.sql`
5. Paste and execute

---

## 📁 File Structure

### This Project (React Frontend)
```
/
├── App.tsx                    # Main React app
├── components/                # React components
├── php/                       # ⚠️ Copy these to XAMPP!
├── database.sql              # ⚠️ Run this in phpMyAdmin!
└── README.md                 # This file
```

### XAMPP Server (PHP Backend)
```
C:\xampp\htdocs\clinic\
├── appointments.php          # Appointments API
├── auth.php                  # Authentication API
├── config.php                # Database config
├── doctors.php               # Doctors API
├── patients.php              # Patients API
└── test_connection.php       # Connection test
```

---

## 🎨 Technology Stack

- **Frontend:** React + TypeScript + Tailwind CSS
- **UI Components:** shadcn/ui
- **Backend:** PHP + MySQL
- **Server:** XAMPP (Apache + MySQL)

---

## ⚡ Quick Start Checklist

- [ ] XAMPP installed
- [ ] Apache started (green)
- [ ] MySQL started (green)
- [ ] PHP files copied to `C:\xampp\htdocs\clinic\`
- [ ] Database `clinic_db` created
- [ ] SQL script from `database.sql` executed
- [ ] Test URL works: http://localhost/clinic/test_connection.php
- [ ] React app running (you're seeing it now!)

**Once all boxes are checked, try logging in with the credentials above!** 🎉

---

## 📞 Still Having Issues?

1. **Check Apache Error Log:** `C:\xampp\apache\logs\error.log`
2. **Open browser console:** Press F12 to see detailed errors
3. **Test PHP directly:** Open http://localhost/clinic/test_connection.php
4. **Verify file location:** Files must be in `clinic` folder, NOT `clinic\php`

---

## 📄 License

This is a learning/demo project. Not suitable for production use with real patient data.

---

**🚀 Ready to Start?**

1. Make sure XAMPP is running
2. Copy PHP files from `/php` to `C:\xampp\htdocs\clinic\`
3. Create database using `database.sql`
4. Test: http://localhost/clinic/test_connection.php
5. Login with credentials above!
