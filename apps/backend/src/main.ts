import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3001',
    credentials: true,
  });

  // Add global validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // remove extra fields not in DTO
      forbidNonWhitelisted: true, // throw error if extra fields exist
      transform: true, // auto-transform payload to DTO instances
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
  console.log(`Server running on http://localhost:${process.env.PORT ?? 3000}`);
}
bootstrap();
