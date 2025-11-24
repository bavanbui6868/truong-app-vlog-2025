import nodemailer from 'nodemailer'

export interface EmailOptions {
  to: string
  subject: string
  html: string
  text?: string
}

export interface VerificationEmailData {
  name: string
  email: string
  verificationUrl: string
}

export interface PasswordResetEmailData {
  name: string
  email: string
  resetUrl: string
}

export class EmailService {
  private transporter: nodemailer.Transporter

  constructor() {
    // Create transporter based on environment
    this.transporter = this.createTransporter()
  }

  private createTransporter(): nodemailer.Transporter {
    // For development, you can use a test account or SMTP
    // For production, use your email service provider
    
    if (process.env.NODE_ENV === 'production') {
      // Production email configuration
      return nodemailer.createTransport({
        service: process.env.EMAIL_SERVICE || 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASSWORD,
        },
      })
    } else {
      // Development configuration - using Ethereal Email for testing
      return nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: process.env.ETHEREAL_USER || 'ethereal.user@ethereal.email',
          pass: process.env.ETHEREAL_PASS || 'ethereal.pass',
        },
      })
    }
  }

  /**
   * Send email verification
   */
  async sendVerificationEmail(data: VerificationEmailData): Promise<boolean> {
    const html = this.generateVerificationEmailHTML(data)
    const text = this.generateVerificationEmailText(data)

    try {
      const info = await this.transporter.sendMail({
        from: process.env.EMAIL_FROM || 'noreply@yourblog.com',
        to: data.email,
        subject: 'Xác nhận tài khoản - Email Verification',
        html,
        text,
      })

      console.log('Verification email sent:', info.messageId)
      
      // In development, log the preview URL for Ethereal emails
      if (process.env.NODE_ENV !== 'production') {
        console.log('Preview URL:', nodemailer.getTestMessageUrl(info))
      }

      return true
    } catch (error) {
      console.error('Error sending verification email:', error)
      return false
    }
  }

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(data: PasswordResetEmailData): Promise<boolean> {
    const html = this.generatePasswordResetEmailHTML(data)
    const text = this.generatePasswordResetEmailText(data)

    try {
      const info = await this.transporter.sendMail({
        from: process.env.EMAIL_FROM || 'noreply@yourblog.com',
        to: data.email,
        subject: 'Đặt lại mật khẩu - Password Reset',
        html,
        text,
      })

      console.log('Password reset email sent:', info.messageId)
      
      // In development, log the preview URL for Ethereal emails
      if (process.env.NODE_ENV !== 'production') {
        console.log('Preview URL:', nodemailer.getTestMessageUrl(info))
      }

      return true
    } catch (error) {
      console.error('Error sending password reset email:', error)
      return false
    }
  }

  /**
   * Send welcome email after successful verification
   */
  async sendWelcomeEmail(name: string, email: string): Promise<boolean> {
    const html = this.generateWelcomeEmailHTML(name)
    const text = this.generateWelcomeEmailText(name)

    try {
      const info = await this.transporter.sendMail({
        from: process.env.EMAIL_FROM || 'noreply@yourblog.com',
        to: email,
        subject: 'Chào mừng bạn đến với blog của chúng tôi!',
        html,
        text,
      })

      console.log('Welcome email sent:', info.messageId)
      
      if (process.env.NODE_ENV !== 'production') {
        console.log('Preview URL:', nodemailer.getTestMessageUrl(info))
      }

      return true
    } catch (error) {
      console.error('Error sending welcome email:', error)
      return false
    }
  }

  /**
   * Generate verification email HTML
   */
  private generateVerificationEmailHTML(data: VerificationEmailData): string {
    return `
    <!DOCTYPE html>
    <html lang="vi">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Xác nhận tài khoản</title>
        <style>
            body {
                font-family: Arial, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
            }
            .header {
                background-color: #3b82f6;
                color: white;
                padding: 20px;
                text-align: center;
                border-radius: 8px 8px 0 0;
            }
            .content {
                background-color: #f9fafb;
                padding: 30px;
                border-radius: 0 0 8px 8px;
            }
            .button {
                display: inline-block;
                background-color: #3b82f6;
                color: white;
                padding: 12px 24px;
                text-decoration: none;
                border-radius: 6px;
                margin: 20px 0;
            }
            .footer {
                text-align: center;
                margin-top: 30px;
                color: #666;
                font-size: 14px;
            }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>Xác nhận tài khoản</h1>
        </div>
        <div class="content">
            <h2>Xin chào ${data.name}!</h2>
            <p>Cảm ơn bạn đã đăng ký tài khoản. Để hoàn tất quá trình đăng ký, vui lòng xác nhận địa chỉ email của bạn bằng cách nhấp vào nút bên dưới:</p>
            
            <div style="text-align: center;">
                <a href="${data.verificationUrl}" class="button">Xác nhận Email</a>
            </div>
            
            <p>Nếu nút không hoạt động, bạn có thể sao chép và dán liên kết sau vào trình duyệt:</p>
            <p style="word-break: break-all; background-color: #e5e7eb; padding: 10px; border-radius: 4px;">
                ${data.verificationUrl}
            </p>
            
            <p><strong>Lưu ý:</strong> Liên kết này sẽ hết hạn sau 24 giờ.</p>
        </div>
        <div class="footer">
            <p>Nếu bạn không đăng ký tài khoản này, vui lòng bỏ qua email này.</p>
            <p>© 2024 Blog của chúng tôi. Tất cả quyền được bảo lưu.</p>
        </div>
    </body>
    </html>
    `
  }

  /**
   * Generate verification email text version
   */
  private generateVerificationEmailText(data: VerificationEmailData): string {
    return `
Xin chào ${data.name}!

Cảm ơn bạn đã đăng ký tài khoản. Để hoàn tất quá trình đăng ký, vui lòng xác nhận địa chỉ email của bạn bằng cách truy cập liên kết sau:

${data.verificationUrl}

Lưu ý: Liên kết này sẽ hết hạn sau 24 giờ.

Nếu bạn không đăng ký tài khoản này, vui lòng bỏ qua email này.

© 2024 Blog của chúng tôi. Tất cả quyền được bảo lưu.
    `
  }

  /**
   * Generate password reset email HTML
   */
  private generatePasswordResetEmailHTML(data: PasswordResetEmailData): string {
    return `
    <!DOCTYPE html>
    <html lang="vi">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Đặt lại mật khẩu</title>
        <style>
            body {
                font-family: Arial, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
            }
            .header {
                background-color: #ef4444;
                color: white;
                padding: 20px;
                text-align: center;
                border-radius: 8px 8px 0 0;
            }
            .content {
                background-color: #f9fafb;
                padding: 30px;
                border-radius: 0 0 8px 8px;
            }
            .button {
                display: inline-block;
                background-color: #ef4444;
                color: white;
                padding: 12px 24px;
                text-decoration: none;
                border-radius: 6px;
                margin: 20px 0;
            }
            .footer {
                text-align: center;
                margin-top: 30px;
                color: #666;
                font-size: 14px;
            }
            .warning {
                background-color: #fef2f2;
                border: 1px solid #fecaca;
                padding: 15px;
                border-radius: 6px;
                margin: 20px 0;
            }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>Đặt lại mật khẩu</h1>
        </div>
        <div class="content">
            <h2>Xin chào ${data.name}!</h2>
            <p>Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn. Nếu bạn đã yêu cầu điều này, vui lòng nhấp vào nút bên dưới để đặt lại mật khẩu:</p>
            
            <div style="text-align: center;">
                <a href="${data.resetUrl}" class="button">Đặt lại mật khẩu</a>
            </div>
            
            <div class="warning">
                <p><strong>Cảnh báo:</strong> Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này. Tài khoản của bạn vẫn an toàn.</p>
            </div>
            
            <p>Nếu nút không hoạt động, bạn có thể sao chép và dán liên kết sau vào trình duyệt:</p>
            <p style="word-break: break-all; background-color: #e5e7eb; padding: 10px; border-radius: 4px;">
                ${data.resetUrl}
            </p>
            
            <p><strong>Lưu ý:</strong> Liên kết này sẽ hết hạn sau 1 giờ.</p>
        </div>
        <div class="footer">
            <p>Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.</p>
            <p>© 2024 Blog của chúng tôi. Tất cả quyền được bảo lưu.</p>
        </div>
    </body>
    </html>
    `
  }

  /**
   * Generate password reset email text version
   */
  private generatePasswordResetEmailText(data: PasswordResetEmailData): string {
    return `
Xin chào ${data.name}!

Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn. Nếu bạn đã yêu cầu điều này, vui lòng truy cập liên kết sau để đặt lại mật khẩu:

${data.resetUrl}

CẢNH BÁO: Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này. Tài khoản của bạn vẫn an toàn.

Lưu ý: Liên kết này sẽ hết hạn sau 1 giờ.

Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.

© 2024 Blog của chúng tôi. Tất cả quyền được bảo lưu.
    `
  }

  /**
   * Generate welcome email HTML
   */
  private generateWelcomeEmailHTML(name: string): string {
    return `
    <!DOCTYPE html>
    <html lang="vi">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Chào mừng!</title>
        <style>
            body {
                font-family: Arial, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
            }
            .header {
                background-color: #10b981;
                color: white;
                padding: 20px;
                text-align: center;
                border-radius: 8px 8px 0 0;
            }
            .content {
                background-color: #f9fafb;
                padding: 30px;
                border-radius: 0 0 8px 8px;
            }
            .button {
                display: inline-block;
                background-color: #10b981;
                color: white;
                padding: 12px 24px;
                text-decoration: none;
                border-radius: 6px;
                margin: 20px 0;
            }
            .footer {
                text-align: center;
                margin-top: 30px;
                color: #666;
                font-size: 14px;
            }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>🎉 Chào mừng!</h1>
        </div>
        <div class="content">
            <h2>Xin chào ${name}!</h2>
            <p>Chúc mừng! Tài khoản của bạn đã được xác nhận thành công. Bây giờ bạn có thể:</p>
            
            <ul>
                <li>Đăng nhập vào tài khoản của bạn</li>
                <li>Truy cập dashboard cá nhân</li>
                <li>Đọc và tương tác với các bài viết</li>
                <li>Tham gia cộng đồng của chúng tôi</li>
            </ul>
            
            <div style="text-align: center;">
                <a href="${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/auth/login" class="button">Đăng nhập ngay</a>
            </div>
            
            <p>Cảm ơn bạn đã tham gia cộng đồng của chúng tôi!</p>
        </div>
        <div class="footer">
            <p>© 2024 Blog của chúng tôi. Tất cả quyền được bảo lưu.</p>
        </div>
    </body>
    </html>
    `
  }

  /**
   * Generate welcome email text version
   */
  private generateWelcomeEmailText(name: string): string {
    return `
🎉 Chào mừng!

Xin chào ${name}!

Chúc mừng! Tài khoản của bạn đã được xác nhận thành công. Bây giờ bạn có thể:

- Đăng nhập vào tài khoản của bạn
- Truy cập dashboard cá nhân
- Đọc và tương tác với các bài viết
- Tham gia cộng đồng của chúng tôi

Đăng nhập ngay: ${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/auth/login

Cảm ơn bạn đã tham gia cộng đồng của chúng tôi!

© 2024 Blog của chúng tôi. Tất cả quyền được bảo lưu.
    `
  }

  /**
   * Test email configuration
   */
  async testConnection(): Promise<boolean> {
    try {
      await this.transporter.verify()
      console.log('Email service connection verified successfully')
      return true
    } catch (error) {
      console.error('Email service connection failed:', error)
      return false
    }
  }
}
