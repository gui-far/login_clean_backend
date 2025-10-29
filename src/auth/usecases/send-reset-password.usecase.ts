import { Injectable, BadRequestException } from '@nestjs/common'
import { UserRepository } from '../repositories/user.repository'
import { TokenService } from '../services/token.service'
import { EmailService } from '../services/email.service'
import { SendResetPasswordDto } from '../dtos/send-reset-password.dto'

@Injectable()
export class SendResetPasswordUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly tokens: TokenService,
    private readonly emails: EmailService
  ) {}

  async execute(input: SendResetPasswordDto): Promise<void> {
    const email = input.email.trim().toLowerCase()
    if (!this.isValidEmail(email)) throw new BadRequestException('Invalid email format')
    const user = await this.users.findByEmail(email)
    if (!user) return
    const token = this.tokens.generateRandomToken()
    const expiresAt = new Date(Date.now() + this.tokens.getResetTokenTtlMs())
    await this.users.setResetToken(user.id, token, expiresAt)
    await this.emails.sendResetPasswordEmail(user.email, token)
  }

  private isValidEmail(value: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  }
}
