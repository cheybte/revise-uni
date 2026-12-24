import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Toutes les routes commencent par /api/v1 (ex : /api/v1/health)
  app.setGlobalPrefix('api/v1');
    // Vérifie automatiquement le format de chaque demande (email valide, 8 caractères…)
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  // Autorise le site Next.js (port 3000) à appeler l'API
  app.enableCors({
    origin: process.env.WEB_URL ?? 'http://localhost:3000',
    credentials: true,
  });

  const port = Number(process.env.PORT ?? 4000);
  await app.listen(port);
  console.log(`API démarrée : http://localhost:${port}/api/v1/health`);
}
await bootstrap();