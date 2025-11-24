import { NextRequest, NextResponse } from 'next/server'
import { emailService } from '../../../lib/services'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, name } = body

    if (!email || !name) {
      return NextResponse.json(
        { success: false, message: 'Email and name are required' },
        { status: 400 }
      )
    }

    // Test email connection
    const isConnected = await emailService.testConnection()
    
    if (!isConnected) {
      return NextResponse.json(
        { success: false, message: 'Email service connection failed' },
        { status: 500 }
      )
    }

    // Send test verification email
    const verificationUrl = `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/auth/verify-email?token=test123&email=${encodeURIComponent(email)}`
    
    const emailSent = await emailService.sendVerificationEmail({
      name,
      email,
      verificationUrl
    })

    if (emailSent) {
      return NextResponse.json({
        success: true,
        message: 'Test email sent successfully! Check your email or console for preview URL.'
      })
    } else {
      return NextResponse.json(
        { success: false, message: 'Failed to send test email' },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error('Test email API error:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}
