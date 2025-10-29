import { Injectable, BadRequestException } from '@nestjs/common'
import { UserRepository } from '../repositories/user.repository'
import { PasswordService } from '../services/password.service'
import { ResetPasswordDto } from '../dtos/reset-password.dto'

@Injectable()
export class ResetPasswordUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly passwords: PasswordService
  ) {}

  async execute(input: ResetPasswordDto): Promise<void> {
    if (!input.token || input.token.length < 10) throw new BadRequestException('Invalid reset token')
    if (input.password.length < 6) throw new BadRequestException('Password must be at least 6 characters')
    if (input.password !== input.confirmPassword) throw new BadRequestException('Passwords do not match')
    const user = await this.users.findByResetToken(input.token)
    if (!user) throw new BadRequestException('Invalid reset token')
    if (!user.resetTokenExpiresAt || user.resetTokenExpiresAt.getTime() < Date.now()) throw new BadRequestException('Invalid reset token')
    const hash = await this.passwords.hashPassword(input.password)
    await this.users.updatePassword(user.id, hash)
  }
}

