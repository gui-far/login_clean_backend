import { Injectable } from '@nestjs/common'
import { PrismaService } from '../../infrastructure/prisma.service'
import { User } from '@prisma/client'

export interface CreateUserInput {
  fullName: string
  email: string
  passwordHash: string
  verifyToken: string
  verifyTokenExpiresAt: Date
}

@Injectable()
export class UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } })
  }

  async findByVerifyToken(token: string): Promise<User | null> {
    return this.prisma.user.findFirst({ where: { verifyToken: token } })
  }

  async findByResetToken(token: string): Promise<User | null> {
    return this.prisma.user.findFirst({ where: { resetToken: token } })
  }

  async create(input: CreateUserInput): Promise<User> {
    if (process.env.DEBUG_AUTH === 'true') console.log('[user.create] email=', input.email, 'verifyToken=', input.verifyToken)
    return this.prisma.user.create({
      data: {
        fullName: input.fullName,
        email: input.email,
        passwordHash: input.passwordHash,
        verifyToken: input.verifyToken,
        verifyTokenExpiresAt: input.verifyTokenExpiresAt
      }
    })
  }

  async markEmailVerified(id: string): Promise<void> {
    await this.prisma.user.update({ where: { id }, data: { emailVerifiedAt: new Date(), verifyToken: null, verifyTokenExpiresAt: null } })
  }

  async setVerifyToken(id: string, token: string, expiresAt: Date): Promise<void> {
    if (process.env.DEBUG_AUTH === 'true') console.log('[user.setVerifyToken] id=', id, 'token=', token, 'expiresAt=', expiresAt)
    await this.prisma.user.update({ where: { id }, data: { verifyToken: token, verifyTokenExpiresAt: expiresAt } })
  }

  async setResetToken(id: string, token: string, expiresAt: Date): Promise<void> {
    await this.prisma.user.update({ where: { id }, data: { resetToken: token, resetTokenExpiresAt: expiresAt } })
  }

  async updatePassword(id: string, passwordHash: string): Promise<void> {
    await this.prisma.user.update({ where: { id }, data: { passwordHash, resetToken: null, resetTokenExpiresAt: null } })
  }
}
