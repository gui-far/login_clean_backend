import { Injectable, BadRequestException } from '@nestjs/common'
import { UserRepository } from '../repositories/user.repository'
import { TokenService } from '../services/token.service'
import { EmailService } from '../services/email.service'
import { ResendVerificationDto } from '../dtos/resend-verification.dto'

@Injectable()
export class ResendVerificationUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly tokens: TokenService,
    private readonly emails: EmailService
  ) {}

  async execute(input: ResendVerificationDto): Promise<void> {
    const email = input.email.trim().toLowerCase()
    if (!this.isValidEmail(email)) throw new BadRequestException('Invalid email format')
    const user = await this.users.findByEmail(email)
    if (!user) return
    if (user.emailVerifiedAt) throw new BadRequestException('Email already verified')
    const token = this.tokens.generateRandomToken()
    const expiresAt = new Date(Date.now() + this.tokens.getVerifyTokenTtlMs())
    await this.users.setVerifyToken(user.id, token, expiresAt)
    await this.emails.sendVerificationEmail(user.email, token)
  }

  private isValidEmail(value: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  }
}

