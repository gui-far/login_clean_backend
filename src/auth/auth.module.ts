import { Module } from '@nestjs/common'
import { AuthController } from './controllers/auth.controller'
import { PrismaService } from '../infrastructure/prisma.service'
import { UserRepository } from './repositories/user.repository'
import { EmailService } from './services/email.service'
import { PasswordService } from './services/password.service'
import { TokenService } from './services/token.service'
import { SignUpUseCase } from './usecases/sign-up.usecase'
import { SignInUseCase } from './usecases/sign-in.usecase'
import { VerifyEmailUseCase } from './usecases/verify-email.usecase'
import { ResendVerificationUseCase } from './usecases/resend-verification.usecase'
import { SendResetPasswordUseCase } from './usecases/send-reset-password.usecase'
import { ResetPasswordUseCase } from './usecases/reset-password.usecase'

@Module({
  controllers: [AuthController],
  providers: [
    PrismaService,
    UserRepository,
    EmailService,
    PasswordService,
    TokenService,
    SignUpUseCase,
    SignInUseCase,
    VerifyEmailUseCase,
    ResendVerificationUseCase,
    SendResetPasswordUseCase,
    ResetPasswordUseCase
  ]
})
export class AuthModule {}

