# Environment Variables Template

Copy this file to `.env.local` and fill in your actual values.

```env
# Database Configuration
DATABASE_URL="postgresql://username:password@localhost:5432/truong_blog"
DIRECT_URL="postgresql://username:password@localhost:5432/truong_blog"

# Authentication
NEXTAUTH_SECRET="your-secret-key-here-make-it-long-and-random"
NEXTAUTH_URL="http://localhost:3000"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"

# File Upload Configuration
UPLOAD_DIR="./public/uploads"
MAX_FILE_SIZE="10485760"  # 10MB in bytes

# Email Configuration (for notifications and password reset)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"

# Site Configuration
SITE_NAME="Truong Blog"
SITE_URL="http://localhost:3000"
ADMIN_EMAIL="admin@truongblog.com"

# Optional: External Services
GOOGLE_ANALYTICS_ID=""
UMAMI_WEBSITE_ID=""
GISCUS_REPO_ID=""
GISCUS_CATEGORY_ID=""
GISCUS_CATEGORY=""

# Development
NODE_ENV="development"
```

## Setup Instructions

1. **Database Setup**:
   - Install PostgreSQL locally or use a cloud service like Supabase, Railway, or Neon
   - Create a new database named `truong_blog`
   - Update `DATABASE_URL` with your database credentials

2. **Authentication Secret**:
   - Generate a random secret for `NEXTAUTH_SECRET`
   - Generate a random secret for `JWT_SECRET` (used for API authentication)
   - You can use: `openssl rand -base64 32` for both

3. **Email Configuration**:
   - For Gmail: Enable 2FA and create an App Password
   - Update `SMTP_USER` and `SMTP_PASS` with your credentials

4. **File Upload**:
   - Create the uploads directory: `mkdir -p public/uploads`
   - Adjust `MAX_FILE_SIZE` based on your needs

5. **External Services** (Optional):
   - Add Google Analytics ID for tracking
   - Configure Umami for privacy-focused analytics
   - Set up Giscus for comments system
