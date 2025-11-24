# Authentication System Documentation

## Overview
This blog application now includes a complete authentication system with email verification, built using Next.js 14, Prisma, and PostgreSQL.

## Features

### 🔐 Authentication Features
- **User Registration**: Create new accounts with email verification
- **User Login**: Secure login with email and password
- **Email Verification**: Token-based email verification system
- **Password Reset**: Forgot password functionality with secure token reset
- **Session Management**: Client-side session management using localStorage
- **Protected Routes**: Dashboard accessible only to authenticated users

### 🎨 UI Components
- **Responsive Design**: Works on desktop and mobile devices
- **Dark Mode Support**: All authentication pages support dark/light themes
- **Loading States**: Proper loading indicators during API calls
- **Error Handling**: Comprehensive error messages and validation
- **Form Validation**: Client-side and server-side validation

## File Structure

### Services Layer
```
lib/services/
├── BaseService.ts          # Base service class with common functionality
├── AuthService.ts          # Authentication service with all auth operations
├── PostService.ts          # Post-related database operations
├── TagService.ts           # Tag-related database operations
├── UserService.ts          # User management operations
└── index.ts               # Service exports and instances
```

### Authentication Pages
```
app/auth/
├── login/page.tsx              # Login page
├── signup/page.tsx             # Registration page
├── verify-email/page.tsx       # Email verification page
├── forgot-password/page.tsx    # Forgot password page
└── reset-password/page.tsx     # Password reset page
```

### API Routes
```
app/api/auth/
├── login/route.ts              # Login API endpoint
├── signup/route.ts             # Registration API endpoint
├── verify-email/route.ts       # Email verification API
├── resend-verification/route.ts # Resend verification email API
├── forgot-password/route.ts    # Forgot password API
└── reset-password/route.ts     # Password reset API
```

### Components
```
components/
├── AuthLinks.tsx           # Authentication links component
├── Header.tsx             # Updated header with auth links
└── MobileNav.tsx          # Updated mobile navigation
```

## Database Schema

### New Models Added
- **EmailVerification**: Stores email verification tokens
- **PasswordReset**: Stores password reset tokens
- **User.isVerified**: Boolean field to track email verification status

## Usage

### 1. User Registration Flow
1. User visits `/auth/signup`
2. Fills out registration form
3. Account created with `isVerified: false`
4. Verification email sent (currently logged to console)
5. User clicks verification link in email
6. Account verified and user can login

### 2. User Login Flow
1. User visits `/auth/login`
2. Enters email and password
3. Credentials validated against database
4. User data stored in localStorage
5. Redirected to `/dashboard`

### 3. Password Reset Flow
1. User visits `/auth/forgot-password`
2. Enters email address
3. Reset token generated and sent (currently logged to console)
4. User clicks reset link in email
5. User enters new password
6. Password updated and user can login

## Navigation Integration

### Header Navigation
- **Desktop**: Authentication links appear in the header
- **Mobile**: Authentication links appear in the mobile menu
- **Conditional Display**: Dashboard link only shows for authenticated users
- **User Greeting**: Shows user name when logged in

### Authentication States
- **Not Logged In**: Shows "Đăng nhập" (Login) and "Đăng ký" (Signup) buttons
- **Logged In**: Shows user name (clickable to dashboard) and "Đăng xuất" (Logout) button

## Security Features

### Password Security
- **bcryptjs**: Passwords hashed with 12 salt rounds
- **Minimum Length**: 8 character minimum password requirement
- **Password Confirmation**: Registration requires password confirmation

### Token Security
- **Email Verification**: 24-hour expiry tokens
- **Password Reset**: 1-hour expiry tokens
- **Secure Generation**: Crypto.randomBytes for token generation
- **Single Use**: Tokens deleted after successful use

### Session Management
- **Client-Side**: Uses localStorage for session persistence
- **Automatic Redirect**: Unauthenticated users redirected to login
- **Logout**: Clears session data and redirects to home

## API Endpoints

### Authentication Endpoints
- `POST /api/auth/login` - User login
- `POST /api/auth/signup` - User registration
- `POST /api/auth/verify-email` - Email verification
- `POST /api/auth/resend-verification` - Resend verification email
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Confirm password reset

### Request/Response Format
All endpoints return JSON with the following structure:
```json
{
  "success": boolean,
  "message": string,
  "user": object // Only included on successful login/signup
}
```

## Setup Instructions

### 1. Database Setup
```bash
# Update database schema
npx prisma db push

# Install dependencies
yarn add bcryptjs
yarn add -D @types/bcryptjs
```

### 2. Environment Variables
Ensure your `.env.local` file contains:
```
DATABASE_URL="postgresql://postgres:admin@localhost:5432/postgres"
```

### 3. Email Configuration (Optional)
To enable actual email sending, replace console.log statements in `AuthService.ts` with your preferred email service:
- SendGrid
- Mailgun
- AWS SES
- Nodemailer

## Testing the System

### 1. Registration Test
1. Visit `/auth/signup`
2. Fill out the form
3. Check console for verification token
4. Visit `/auth/verify-email?token=YOUR_TOKEN`

### 2. Login Test
1. Visit `/auth/login`
2. Use registered credentials
3. Should redirect to `/dashboard`

### 3. Navigation Test
1. Check header shows authentication links
2. Login and verify dashboard link appears
3. Test mobile navigation menu

## Future Enhancements

### Recommended Improvements
1. **JWT Tokens**: Implement proper JWT-based authentication
2. **Email Service**: Integrate with actual email provider
3. **Session Cookies**: Use HTTP-only cookies for better security
4. **Rate Limiting**: Add rate limiting to prevent abuse
5. **Two-Factor Authentication**: Add 2FA support
6. **Social Login**: Add Google/Facebook login options
7. **User Roles**: Implement role-based access control
8. **Audit Logging**: Track authentication events

## Troubleshooting

### Common Issues
1. **Database Connection**: Ensure PostgreSQL is running and accessible
2. **Prisma Client**: Run `npx prisma generate` after schema changes
3. **TypeScript Errors**: Ensure all dependencies are properly installed
4. **LocalStorage**: Check browser console for localStorage errors

### Debug Mode
Enable debug logging by adding console.log statements in the AuthService methods to track authentication flow.
