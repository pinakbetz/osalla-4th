# 🚨 IMPORTANT: Copy PHP Files to XAMPP

## The PHP files in this project need to be copied to your XAMPP directory!

### Step-by-Step Instructions:

1. **Locate the PHP files in this project:**
   - Look in the `/php` folder of this project
   - You should see these files:
     - `appointments.php`
     - `auth.php`
     - `config.php`
     - `doctors.php`
     - `patients.php`
     - `test_connection.php`
     - `hash_generator.php`
     - `update_passwords.php`

2. **Copy ALL these files to XAMPP:**
   - **Destination:** `C:\xampp\htdocs\clinic\`
   - If the `clinic` folder doesn't exist, create it first
   - Copy all `.php` files from project `/php` folder to `C:\xampp\htdocs\clinic\`

3. **Verify the files are in the right place:**
   After copying, you should have:
   ```
   C:\xampp\htdocs\clinic\
   ├── appointments.php
   ├── auth.php
   ├── config.php
   ├── doctors.php
   ├── patients.php
   ├── test_connection.php
   ├── hash_generator.php
   └── update_passwords.php
   ```

4. **Make sure XAMPP is running:**
   - Open XAMPP Control Panel
   - Start Apache (should show green)
   - Start MySQL (should show green)

5. **Test the connection:**
   - Open browser: `http://localhost/clinic/test_connection.php`
   - You should see JSON data showing connection status
   - If you see "database": "Connected", you're good to go! ✅

6. **Create the database:**
   - Open phpMyAdmin: `http://localhost/phpmyadmin`
   - Create a new database called `clinic_db`
   - Go to SQL tab
   - Copy the entire contents of `database.sql` from this project
   - Paste and execute

## Still Getting Errors?

### "Empty response from server"
This means the PHP file doesn't exist at `C:\xampp\htdocs\clinic\`

**Fix:** Make sure you copied the files to the EXACT location above (not `clinic\php\`)

### Check Apache Error Log
If you're still having issues:
- Open: `C:\xampp\apache\logs\error.log`
- Look at the most recent errors
- This will tell you exactly what's wrong

---

## Quick Checklist ✓

- [ ] XAMPP Apache is running (green in Control Panel)
- [ ] XAMPP MySQL is running (green in Control Panel)  
- [ ] PHP files copied to `C:\xampp\htdocs\clinic\`
- [ ] Database `clinic_db` created in phpMyAdmin
- [ ] Database tables created by running `database.sql`
- [ ] Test URL works: `http://localhost/clinic/test_connection.php`

Once ALL boxes are checked, your app will work! 🎉
