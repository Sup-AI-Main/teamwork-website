# MySQL Setup Guide for TeamWork AI Platform

## Prerequisites

1. **Install MySQL Server**
   - Download MySQL Community Server from: https://dev.mysql.com/downloads/mysql/
   - Or install via package manager:
     - Windows: Use MySQL Installer or Chocolatey: `choco install mysql`
     - macOS: `brew install mysql`
     - Linux: `sudo apt-get install mysql-server` (Ubuntu/Debian)

2. **Install MySQL Workbench (Optional but Recommended)**
   - Download from: https://dev.mysql.com/downloads/workbench/
   - Provides a GUI for database management

## Database Setup Steps

### 1. Start MySQL Service

**Windows:**
```cmd
net start mysql
```

**macOS/Linux:**
```bash
sudo systemctl start mysql
# or
brew services start mysql
```

### 2. Connect to MySQL

```bash
mysql -u root -p
```

### 3. Create Databases

```sql
-- Create production database
CREATE DATABASE teamwork_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create development database
CREATE DATABASE teamwork_dev_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create a dedicated user (recommended for security)
CREATE USER 'teamwork_user'@'localhost' IDENTIFIED BY 'your_secure_password';

-- Grant privileges
GRANT ALL PRIVILEGES ON teamwork_db.* TO 'teamwork_user'@'localhost';
GRANT ALL PRIVILEGES ON teamwork_dev_db.* TO 'teamwork_user'@'localhost';

-- Refresh privileges
FLUSH PRIVILEGES;

-- Exit MySQL
EXIT;
```

### 4. Update Configuration Files

The following configuration files have been updated for MySQL:

- `application.yml` - Main configuration
- `application.properties` - Production settings
- `application-dev.properties` - Development settings

**Important:** Update the database credentials in these files:
- Change `username: teamwork_user` to your MySQL username
- Change `password: your_secure_password` to your actual password

### 5. Schema and Data Files

Two files have been created:

1. **`schema.sql`** - Contains the complete database schema
2. **`data.sql`** - Contains sample data for testing

These files will be automatically executed by Spring Boot when the application starts.

## Configuration Details

### Current MySQL Configuration:

**Database URLs:**
- Production: `jdbc:mysql://localhost:3306/teamwork_db`
- Development: `jdbc:mysql://localhost:3306/teamwork_dev_db`

**Connection Pool (HikariCP):**
- Maximum pool size: 20 connections
- Minimum idle: 5 connections
- Connection timeout: 30 seconds
- Idle timeout: 10 minutes
- Max lifetime: 30 minutes

**JPA Settings:**
- Hibernate dialect: MySQL8Dialect
- DDL auto: `validate` (production), `create-drop` (development)
- Show SQL: Enabled in development

## Testing the Connection

### 1. Run the Application

```bash
cd test-back-app
./gradlew bootRun
```

### 2. Check Application Logs

Look for successful database connection messages:
```
HikariPool-1 - Starting...
HikariPool-1 - Start completed.
```

### 3. Test API Endpoints

Try accessing:
- `http://localhost:8080/api/health` - Health check
- `http://localhost:8080/api/auth/register` - User registration

## Troubleshooting

### Common Issues:

1. **Connection Refused**
   - Ensure MySQL service is running
   - Check if port 3306 is available
   - Verify firewall settings

2. **Authentication Failed**
   - Double-check username/password in configuration files
   - Ensure user has proper privileges

3. **Database Not Found**
   - Verify databases were created successfully
   - Check database names match configuration

4. **Schema Errors**
   - Ensure MySQL version is 8.0+ for full compatibility
   - Check for any syntax errors in schema.sql

### Useful MySQL Commands:

```sql
-- Show databases
SHOW DATABASES;

-- Use a database
USE teamwork_dev_db;

-- Show tables
SHOW TABLES;

-- Check table structure
DESCRIBE users;

-- View sample data
SELECT * FROM users LIMIT 5;

-- Check connection status
SHOW PROCESSLIST;
```

## Production Deployment

For production deployment (Railway, AWS RDS, etc.):

1. Update `application.properties` with production database URL
2. Use environment variables for sensitive data:
   ```properties
   spring.datasource.url=${DATABASE_URL}
   spring.datasource.username=${DATABASE_USERNAME}
   spring.datasource.password=${DATABASE_PASSWORD}
   ```

3. Set `spring.jpa.hibernate.ddl-auto=validate` for production
4. Consider using database migrations (Flyway/Liquibase) for schema updates

## Security Best Practices

1. **Never use root user for application connections**
2. **Use strong passwords**
3. **Limit user privileges to only necessary databases**
4. **Use SSL connections in production**
5. **Regularly backup your database**
6. **Keep MySQL server updated**

## Sample Test Users

The `data.sql` file includes these test users (password: `password123`):

- `admin@test.com` - Admin user with 1000 credits
- `user@test.com` - Regular user with 100 credits
- `premium@test.com` - Premium user with 500 credits
- `john.doe@test.com` - Regular user with 75 credits
- `jane.smith@test.com` - Regular user with 250 credits

## Next Steps

1. Set up your local MySQL database following this guide
2. Update the configuration files with your actual database credentials
3. Run the application and verify the connection
4. Test the API endpoints to ensure everything works correctly
5. Consider setting up database backups and monitoring