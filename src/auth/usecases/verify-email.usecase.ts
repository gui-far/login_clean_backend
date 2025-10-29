import { Injectable, BadRequestException } from '@nestjs/common'
import { UserRepository } from '../repositories/user.repository'

interface Input {
  token: string
}

@Injectable()
export class VerifyEmailUseCase {
  constructor(private readonly users: UserRepository) {}

  async execute(input: Input): Promise<void> {
    const token = (input.token || '').trim()
    if (process.env.DEBUG_AUTH === 'true') console.log('[verify-email] token=', token)
    if (!token || token.length < 10) throw new BadRequestException('Invalid verification token')
    const user = await this.users.findByVerifyToken(token)
    if (!user) throw new BadRequestException('Invalid verification token')
    if (process.env.DEBUG_AUTH === 'true') console.log('[verify-email] found user=', user.id, 'expiresAt=', user.verifyTokenExpiresAt)
    if (user.emailVerifiedAt) return
    if (!user.verifyTokenExpiresAt || user.verifyTokenExpiresAt.getTime() < Date.now()) throw new BadRequestException('Invalid verification token')
    await this.users.markEmailVerified(user.id)
  }
}
