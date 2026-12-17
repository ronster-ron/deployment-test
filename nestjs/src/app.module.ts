import { Module } from '@nestjs/common';
import { AuthenticationModule } from '@nestjs/authentication';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AppSessionAuth } from './session-auth.provider.js';

const webOrigin = process.env.WEB_ORIGIN ?? 'http://localhost:3000';

@Module({
  imports: [
    AuthenticationModule.forRoot({
      allowInMemoryStorage: true,
      session: {
        trustedOrigins: [webOrigin],
        cookie: { sameSite: 'none', secure: true },
      },
    }),
  ],
  controllers: [AppController],
  providers: [AppService, AppSessionAuth],
})
export class AppModule {}
