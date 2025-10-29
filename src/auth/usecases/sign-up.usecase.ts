import { Injectable, BadRequestException } from '@nestjs/common'
import { UserRepository } from '../repositories/user.repository'
import { PasswordService } from '../services/password.service'
import { TokenService } from '../services/token.service'
import { EmailService } from '../services/email.service'
import { SignUpDto } from '../dtos/sign-up.dto'

@Injectable()
export class SignUpUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly passwords: PasswordService,
    private readonly tokens: TokenService,
    private readonly emails: EmailService
  ) {}

  async execute(input: SignUpDto): Promise<void> {
    const email = input.email.trim().toLowerCase()
    if (!this.isValidEmail(email)) throw new BadRequestException('Invalid email format')
    if (input.password.length < 6) throw new BadRequestException('Password must be at least 6 characters')
    if (input.password !== input.confirmPassword) throw new BadRequestException('Passwords do not match')
    const existing = await this.users.findByEmail(email)
    if (existing) throw new BadRequestException('This email is already in use')
    const passwordHash = await this.passwords.hashPassword(input.password)
    const verifyToken = this.tokens.generateRandomToken()
    if (process.env.DEBUG_AUTH === 'true') console.log('[sign-up] generated verifyToken=', verifyToken)
    const expiresAt = new Date(Date.now() + this.tokens.getVerifyTokenTtlMs())
    const user = await this.users.create({ fullName: input.fullName, email, passwordHash, verifyToken, verifyTokenExpiresAt: expiresAt })
    if (process.env.DEBUG_AUTH === 'true') console.log('[sign-up] created user id=', user.id)
    await this.users.setVerifyToken(user.id, verifyToken, expiresAt)
    await this.emails.sendVerificationEmail(user.email, verifyToken)
  }

  private isValidEmail(value: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  }
}
