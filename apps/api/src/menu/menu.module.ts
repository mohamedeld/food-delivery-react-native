import { Module } from '@nestjs/common';
import { AuthModule } from 'src/auth/auth.module';
import { MenuController } from './menu.controller';
import { MenuService } from './menu.services';

@Module({
  imports: [AuthModule],
  controllers: [MenuController],
  providers: [MenuService],
})
export class MenuModule {}
