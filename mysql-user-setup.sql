-- MySQL User Setup Script
-- Run this script as MySQL administrator to create application user

-- Create the database if it doesn't exist
CREATE DATABASE IF NOT EXISTS teamwork_db;

-- Create a new user for the application
CREATE USER IF NOT EXISTS 'teamwork_user'@'localhost' IDENTIFIED BY 'teamwork_password_123';

-- Grant all privileges on the teamwork_db database to the new user
GRANT ALL PRIVILEGES ON teamwork_db.* TO 'teamwork_user'@'localhost';

-- Flush privileges to ensure changes take effect
FLUSH PRIVILEGES;

-- Show the created user
SELECT User, Host FROM mysql.user WHERE User = 'teamwork_user';

-- Show databases
SHOW DATABASES;