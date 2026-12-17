import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

const webOrigin = process.env.WEB_ORIGIN ?? 'http://localhost:3000';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: webOrigin, credentials: true });
  await app.listen(process.env.PORT ?? 3001);
}
await bootstrap();
