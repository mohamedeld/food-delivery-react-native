import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { AuthService } from './auth.service';
import { ConfigService } from '@nestjs/config';
import { IEnvironment } from 'src/configration/environment.interface';
import { AuthController } from './auth.controller';

@Module({
  imports: [
    JwtModule.registerAsync({
      useFactory: (configService: ConfigService<IEnvironment>) => ({
        global: true,
        secret: configService.getOrThrow('jwt_secret'),
        signOptions: { expiresIn: configService.getOrThrow('jwt_expires') },
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [AuthService],
  exports: [AuthService],
  controllers: [AuthController],
})
export class AuthModule {}
