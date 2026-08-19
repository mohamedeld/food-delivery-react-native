import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import type { HealthCheckResponse } from '@food-delivery/types';
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('health')
  getHello(): HealthCheckResponse {
    return {
      status: this.appService.getHello(),
      timestamp: new Date(),
    };
  }
}
