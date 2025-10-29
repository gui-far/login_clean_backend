import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common'
import { UserRepository } from '../repositories/user.repository'
import { PasswordService } from '../services/password.service'
import { TokenService } from '../services/token.service'
import { SignInDto } from '../dtos/sign-in.dto'

@Injectable()
export class SignInUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly passwords: PasswordService,
    private readonly tokens: TokenService
  ) {}

  async execute(input: SignInDto): Promise<string> {
    const email = input.email.trim().toLowerCase()
    if (!this.isValidEmail(email)) throw new BadRequestException('Invalid email format')
    const user = await this.users.findByEmail(email)
    if (!user) throw new UnauthorizedException('Invalid credentials')
    const ok = await this.passwords.verify(input.password, user.passwordHash)
    if (!ok) throw new UnauthorizedException('Invalid credentials')
    if (!user.emailVerifiedAt) throw new UnauthorizedException('Verify email')
    const token = this.tokens.issueJwt({ sub: user.id, email: user.email })
    return token
  }

  private isValidEmail(value: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  }
}

