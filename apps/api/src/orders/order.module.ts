import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { OrdersController } from './order.controller';
import { OrderService } from './order.service';
import { GatewayModule } from 'src/gateway/gateway.module';

@Module({
  imports: [AuthModule, GatewayModule],
  controllers: [OrdersController],
  providers: [OrderService],
})
export class OrdersModule {}
