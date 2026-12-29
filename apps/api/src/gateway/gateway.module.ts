import { Module } from '@nestjs/common';
import { OrdersGateway } from './order.gateway';

@Module({
  imports: [],
  providers: [OrdersGateway],
  exports: [OrdersGateway],
})
export class GatewayModule {}
