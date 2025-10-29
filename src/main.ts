import 'reflect-metadata'
import * as path from 'path'
import * as dotenv from 'dotenv'
import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'

async function bootstrap(): Promise<void> {
  const envPath = path.join(process.cwd(), '.env.test_')
  dotenv.config({ path: envPath })
  const app = await NestFactory.create(AppModule)
  app.setGlobalPrefix('api')
  const frontendOrigin = process.env.FRONTEND_ORIGIN || 'http://localhost:3001'
  app.enableCors({ origin: frontendOrigin })
  await app.listen(3000)
}

bootstrap()
