import { Body, Controller, Get, Post, Query } from '@nestjs/common'
import { SignUpUseCase } from '../usecases/sign-up.usecase'
import { SignInUseCase } from '../usecases/sign-in.usecase'
import { VerifyEmailUseCase } from '../usecases/verify-email.usecase'
import { ResendVerificationUseCase } from '../usecases/resend-verification.usecase'
import { SendResetPasswordUseCase } from '../usecases/send-reset-password.usecase'
import { ResetPasswordUseCase } from '../usecases/reset-password.usecase'
import { SignUpDto } from '../dtos/sign-up.dto'
import { SignInDto } from '../dtos/sign-in.dto'
import { ResendVerificationDto } from '../dtos/resend-verification.dto'
import { SendResetPasswordDto } from '../dtos/send-reset-password.dto'
import { ResetPasswordDto } from '../dtos/reset-password.dto'

@Controller('auth')
export class AuthController {
  constructor(
    private readonly signUpUseCase: SignUpUseCase,
    private readonly signInUseCase: SignInUseCase,
    private readonly verifyEmailUseCase: VerifyEmailUseCase,
    private readonly resendVerificationUseCase: ResendVerificationUseCase,
    private readonly sendResetPasswordUseCase: SendResetPasswordUseCase,
    private readonly resetPasswordUseCase: ResetPasswordUseCase
  ) {}

  @Post('signup')
  async signUp(@Body() body: SignUpDto): Promise<{ message: string }> {
    await this.signUpUseCase.execute(body)
    return { message: 'Check your inbox for email verification instructions' }
  }

  @Post('signin')
  async signIn(@Body() body: SignInDto): Promise<{ token: string }> {
    const token = await this.signInUseCase.execute(body)
    return { token }
  }

  @Get('verify-email')
  async verifyEmail(@Query('token') token: string): Promise<{ message: string }> {
    await this.verifyEmailUseCase.execute({ token })
    return { message: 'Email verified successfully' }
  }

  @Post('resend-verification')
  async resendVerification(@Body() body: ResendVerificationDto): Promise<{ message: string }> {
    await this.resendVerificationUseCase.execute(body)
    return { message: 'Check your inbox for email verification instructions' }
  }

  @Post('forgot-password')
  async sendResetPassword(@Body() body: SendResetPasswordDto): Promise<{ message: string }> {
    await this.sendResetPasswordUseCase.execute(body)
    return { message: 'Check your inbox for password reset instructions' }
  }

  @Post('reset-password')
  async resetPassword(@Body() body: ResetPasswordDto): Promise<{ message: string }> {
    await this.resetPasswordUseCase.execute(body)
    return { message: 'Password reset successfully' }
  }
}

