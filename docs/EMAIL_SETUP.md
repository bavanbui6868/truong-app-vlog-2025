# Email Service Setup Guide

## Overview
The EmailService has been implemented to handle email verification, password reset, and welcome emails. It supports both development and production environments.

## Features
- **Email Verification**: Sends verification emails during signup
- **Password Reset**: Sends password reset emails
- **Welcome Emails**: Sends welcome emails after successful verification
- **HTML & Text**: Both HTML and plain text email versions
- **Vietnamese Localization**: All emails in Vietnamese
- **Responsive Design**: Mobile-friendly email templates

## Environment Variables

Add these variables to your `.env.local` file:

### Development (Ethereal Email - Recommended for testing)
```env
# Get free credentials from: https://ethereal.email/
ETHEREAL_USER=your-ethereal-username
ETHEREAL_PASS=your-ethereal-password
EMAIL_FROM=noreply@yourblog.com
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### Production Email Providers

#### Gmail Configuration
```env
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=noreply@yourblog.com
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
```

#### SendGrid Configuration
```env
EMAIL_SERVICE=sendgrid
EMAIL_USER=apikey
EMAIL_PASSWORD=your-sendgrid-api-key
EMAIL_FROM=noreply@yourblog.com
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
```

#### Outlook/Hotmail Configuration
```env
EMAIL_SERVICE=hotmail
EMAIL_USER=your-email@outlook.com
EMAIL_PASSWORD=your-password
EMAIL_FROM=noreply@yourblog.com
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
```

#### Custom SMTP Configuration
```env
EMAIL_HOST=smtp.your-provider.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-username
EMAIL_PASSWORD=your-password
EMAIL_FROM=noreply@yourblog.com
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
```

## Setup Instructions

### 1. Install Dependencies
```bash
yarn add nodemailer
yarn add -D @types/nodemailer
```

### 2. Development Setup (Ethereal Email)
1. Visit [https://ethereal.email/](https://ethereal.email/)
2. Create a free account
3. Get your username and password
4. Add them to your `.env.local` file
5. Emails will be logged to console with preview URLs

### 3. Production Setup

#### Gmail Setup
1. Enable 2-factor authentication on your Gmail account
2. Generate an App Password:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate password for "Mail"
3. Use the app password in `EMAIL_PASSWORD`

#### SendGrid Setup
1. Create account at [SendGrid](https://sendgrid.com/)
2. Generate API key
3. Use `apikey` as `EMAIL_USER` and your API key as `EMAIL_PASSWORD`

## Email Templates

### Verification Email
- **Subject**: "Xác nhận tài khoản - Email Verification"
- **Content**: Welcome message with verification button
- **Expiry**: 24 hours

### Password Reset Email
- **Subject**: "Đặt lại mật khẩu - Password Reset"
- **Content**: Security warning with reset button
- **Expiry**: 1 hour

### Welcome Email
- **Subject**: "Chào mừng bạn đến với blog của chúng tôi!"
- **Content**: Success message with login link
- **Triggered**: After successful email verification

## Testing the Email Service

### 1. Test Connection
```typescript
import { emailService } from './lib/services'

// Test email configuration
const isConnected = await emailService.testConnection()
console.log('Email service connected:', isConnected)
```

### 2. Test Email Sending
```typescript
// Test verification email
await emailService.sendVerificationEmail({
  name: 'Test User',
  email: 'test@example.com',
  verificationUrl: 'http://localhost:3000/auth/verify-email?token=test123'
})
```

### 3. Development Testing
- Use Ethereal Email for development
- Check console for preview URLs
- Emails are not actually sent, just logged

## Email Service Methods

### `sendVerificationEmail(data)`
Sends email verification during signup.

### `sendPasswordResetEmail(data)`
Sends password reset email.

### `sendWelcomeEmail(name, email)`
Sends welcome email after verification.

### `testConnection()`
Tests email service configuration.

## Troubleshooting

### Common Issues

1. **Authentication Failed**
   - Check email credentials
   - For Gmail, use App Password, not regular password
   - Ensure 2FA is enabled for Gmail

2. **Connection Timeout**
   - Check firewall settings
   - Verify SMTP server and port
   - Try different email provider

3. **Emails Not Received**
   - Check spam folder
   - Verify email address
   - Check email provider limits

4. **Development Issues**
   - Ensure Ethereal credentials are correct
   - Check console for preview URLs
   - Verify environment variables

### Debug Mode
Enable debug logging by adding console.log statements in EmailService methods.

## Security Considerations

1. **Environment Variables**: Never commit email credentials to version control
2. **App Passwords**: Use app-specific passwords for Gmail
3. **Rate Limiting**: Consider implementing rate limiting for email sending
4. **Email Validation**: Validate email addresses before sending
5. **Token Security**: Email tokens are cryptographically secure

## Future Enhancements

1. **Email Templates**: Add more email templates
2. **Email Scheduling**: Implement delayed email sending
3. **Email Analytics**: Track email open rates
4. **Unsubscribe**: Add unsubscribe functionality
5. **Email Preferences**: User email preference settings
6. **Bulk Emails**: Newsletter and bulk email functionality
