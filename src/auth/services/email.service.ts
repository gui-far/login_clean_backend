import { Injectable } from '@nestjs/common'
// Use dynamic require to avoid type resolution issues when nodemailer isn't installed yet
// eslint-disable-next-line @typescript-eslint/no-var-requires
const nodemailer: any = require('nodemailer')

function getEnv(name: string, fallback: string): string {
  if (process.env[name] && process.env[name]!.length > 0) return process.env[name] as string
  return fallback
}

@Injectable()
export class EmailService {
  private transporter: any | null = null

  private getTransporter(): any {
    if (this.transporter) return this.transporter
    const host = getEnv('SMTP_HOST', '')
    const portStr = getEnv('SMTP_PORT', '587')
    const secureStr = getEnv('SMTP_SECURE', 'false')
    const user = getEnv('SMTP_USER', '')
    const pass = getEnv('SMTP_PASS', '')
    const port = Number(portStr)
    const secure = secureStr.toLowerCase() === 'true'
    const auth = user && pass ? { user, pass } : undefined
    const transporter = nodemailer.createTransport({ host, port, secure, auth })
    this.transporter = transporter
    return transporter
  }

  async sendVerificationEmail(to: string, token: string): Promise<void> {
    const from = getEnv('MAIL_FROM', 'no-reply@example.com')
    const webBaseUrl = getEnv('APP_WEB_URL', 'http://localhost:3001')
    const appName = getEnv('APP_NAME', 'App')
    const url = `${webBaseUrl}/verify-email?token=${encodeURIComponent(token)}`
    const subject = `${appName} - Verify your email`
    const text = `Click the link to verify your email: ${url}`
    const html = `<p>Click the link to verify your email:</p><p><a href="${url}">${url}</a></p>`
    const transporter = this.getTransporter()
    await transporter.sendMail({ from, to, subject, text, html })
  }

  async sendResetPasswordEmail(to: string, token: string): Promise<void> {
    const from = getEnv('MAIL_FROM', 'no-reply@example.com')
    const webBaseUrl = getEnv('APP_WEB_URL', 'http://localhost:3001')
    const appName = getEnv('APP_NAME', 'App')
    const url = `${webBaseUrl}/reset-password?token=${encodeURIComponent(token)}`
    const subject = `${appName} - Reset your password`
    const text = `Click the link to reset your password: ${url}`
    const html = `<p>Click the link to reset your password:</p><p><a href="${url}">${url}</a></p>`
    const transporter = this.getTransporter()
    await transporter.sendMail({ from, to, subject, text, html })
  }
}
