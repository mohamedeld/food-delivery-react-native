import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DbModule } from './db/db.module';
import { AuthService } from './auth/auth.service';
import { AuthModule } from './auth/auth.module';
import { environmentSchema } from './configration/environement.scema';
import { RestaurantsModule } from './restaurants/restaurants.module';
import { UploadModule } from './upload/upload.module';
import configMap from './configration/configMap';
import { MenuModule } from './menu/menu.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: environmentSchema,
      load: [configMap],
    }),
    DbModule,
    AuthModule,
    RestaurantsModule,
    UploadModule,
    MenuModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
