# Database Setup Instructions

## Quick Setup

### Option 1: Using the Setup Script (Recommended)

1. **Make sure PostgreSQL is running**:
   ```bash
   # Check if PostgreSQL is running
   pg_isready
   ```

2. **Run the setup script**:
   ```bash
   # From project root directory
   ./scripts/setup-database.sh
   ```

3. **With custom parameters**:
   ```bash
   ./scripts/setup-database.sh --host localhost --port 5432 --user postgres
   ```

### Option 2: Manual Setup

1. **Create database**:
   ```sql
   CREATE DATABASE "truong-vlog-app-db";
   ```

2. **Run the SQL script**:
   ```bash
   psql -h localhost -p 5432 -U postgres -d "truong-vlog-app-db" -f scripts/setup-database.sql
   ```

## Environment Configuration

After database setup, update your `.env.local` file:

```env
# Database Configuration
DATABASE_URL="postgresql://postgres@localhost:5432/truong-vlog-app-db"
DIRECT_URL="postgresql://postgres@localhost:5432/truong-vlog-app-db"

# Authentication
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"

# Other configurations...
```

## Database Schema Overview

The script creates the following tables:

### Core Tables
- **users** - User accounts and authentication
- **posts** - Blog posts and content
- **tags** - Content tags for organization
- **categories** - Content categories
- **comments** - User comments on posts
- **media** - File uploads and media
- **settings** - Site configuration

### Junction Tables
- **post_tags** - Many-to-many relationship between posts and tags
- **post_categories** - Many-to-many relationship between posts and categories

### Features Included
- ✅ UUID primary keys
- ✅ Automatic timestamps (created_at, updated_at)
- ✅ JSONB support for flexible data
- ✅ Foreign key constraints
- ✅ Indexes for performance
- ✅ Triggers for updated_at columns
- ✅ Sample data (admin user, tags, posts)

## Default Admin Account

After setup, you can login with:
- **Email**: admin@truongblog.com
- **Password**: admin123

## Verification

To verify the setup worked correctly:

```sql
-- Connect to database
\c "truong-vlog-app-db"

-- Check tables
\dt

-- Check admin user
SELECT email, name, role FROM users WHERE email = 'admin@truongblog.com';

-- Check sample posts
SELECT title, slug, status FROM posts;

-- Check tags
SELECT name, slug FROM tags;
```

## Troubleshooting

### Common Issues

1. **Permission denied**:
   ```bash
   # Make sure PostgreSQL user has CREATE DATABASE privilege
   sudo -u postgres psql -c "ALTER USER your_user CREATEDB;"
   ```

2. **Database already exists**:
   ```bash
   # Drop and recreate
   dropdb "truong-vlog-app-db"
   createdb "truong-vlog-app-db"
   ```

3. **Connection refused**:
   ```bash
   # Check PostgreSQL status
   sudo systemctl status postgresql
   sudo systemctl start postgresql
   ```

4. **UUID extension error**:
   ```sql
   -- Connect as superuser and create extension
   CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
   ```

### Windows Users

If you're on Windows, you might need to:

1. **Use PowerShell or Command Prompt** instead of bash
2. **Install PostgreSQL** with proper PATH configuration
3. **Use psql directly**:
   ```cmd
   psql -U postgres -c "CREATE DATABASE \"truong-vlog-app-db\";"
   psql -U postgres -d "truong-vlog-app-db" -f scripts/setup-database.sql
   ```

## Next Steps

After successful database setup:

1. **Install Prisma dependencies**:
   ```bash
   yarn add prisma @prisma/client
   ```

2. **Generate Prisma client**:
   ```bash
   npx prisma generate
   ```

3. **Sync schema** (if using Prisma):
   ```bash
   npx prisma db push
   ```

4. **Start your application**:
   ```bash
   yarn dev
   ```

## Database Maintenance

### Backup
```bash
pg_dump "truong-vlog-app-db" > backup.sql
```

### Restore
```bash
psql "truong-vlog-app-db" < backup.sql
```

### Reset (Drop all data)
```sql
-- Connect to database
\c "truong-vlog-app-db"

-- Drop all tables
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;

-- Re-run setup script
```
