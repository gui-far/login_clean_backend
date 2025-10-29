import { Injectable } from '@nestjs/common'
import * as crypto from 'crypto'
import { sign, type Secret, type SignOptions } from 'jsonwebtoken'

function getEnv(name: string, fallback: string): string {
  if (process.env[name] && process.env[name]!.length > 0) return process.env[name] as string
  return fallback
}

@Injectable()
export class TokenService {
  generateRandomToken(): string {
    return crypto.randomBytes(32).toString('hex')
  }

  getVerifyTokenTtlMs(): number {
    const minutes = Number(getEnv('VERIFY_TOKEN_TTL_MIN', '60'))
    return minutes * 60 * 1000
  }

  getResetTokenTtlMs(): number {
    const minutes = Number(getEnv('RESET_TOKEN_TTL_MIN', '30'))
    return minutes * 60 * 1000
  }

  issueJwt(payload: Record<string, unknown>): string {
    const secret: Secret = getEnv('JWT_SECRET', 'dev-secret')
    const expiresInEnv = getEnv('JWT_EXPIRES_IN', '1d')
    const expiresInSeconds = this.parseExpiresInToSeconds(expiresInEnv)
    const options: SignOptions = { expiresIn: expiresInSeconds }
    return sign(payload, secret, options)
  }

  private parseExpiresInToSeconds(value: string): number {
    const trimmed = value.trim()
    const direct = Number(trimmed)
    if (!Number.isNaN(direct)) return direct
    const match = trimmed.match(/^(\d+)\s*(ms|s|m|h|d)$/i)
    if (!match) return 60 * 60 * 24
    const amount = Number(match[1])
    const unit = match[2].toLowerCase()
    if (unit === 'ms') return Math.max(1, Math.ceil(amount / 1000))
    if (unit === 's') return amount
    if (unit === 'm') return amount * 60
    if (unit === 'h') return amount * 60 * 60
    if (unit === 'd') return amount * 60 * 60 * 24
    return 60 * 60 * 24
  }
}
