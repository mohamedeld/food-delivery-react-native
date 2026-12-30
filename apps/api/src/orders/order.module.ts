import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { OrdersController } from './order.controller';
import { OrderService } from './order.service';
import { GatewayModule } from 'src/gateway/gateway.module';
import { DriverModule } from 'src/driver/driver.module';

@Module({
  imports: [AuthModule, GatewayModule, DriverModule],
  controllers: [OrdersController],
  providers: [OrderService],
})
export class OrdersModule {}
