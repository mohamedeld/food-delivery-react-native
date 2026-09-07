import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { AuthService } from './auth.service';
import { ConfigService } from '@nestjs/config';
import { IEnvironment } from 'src/configration/environment.interface';
import { AuthController } from './auth.controller';

@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      global: true,
      useFactory: (configService: ConfigService<IEnvironment>) => {
        console.log('ddd', configService.getOrThrow('jwt_secret'));
        return {
          secret: configService.getOrThrow('jwt_secret'),
          signOptions: { expiresIn: configService.getOrThrow('jwt_expires') },
        };
      },
    }),
  ],
  providers: [AuthService],
  exports: [AuthService, JwtModule],
  controllers: [AuthController],
})
export class AuthModule {}
