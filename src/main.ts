import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Update bagian ini biar Frontend dari Ngrok bisa masuk
  app.enableCors({
    origin: '*', // Boleh diakses dari mana aja (Mode Development)
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  await app.listen(3000);
}
bootstrap();