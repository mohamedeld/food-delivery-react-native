import { Controller, Get, Inject } from '@nestjs/common';
import { AppService } from './app.service';
import type { HealthCheckResponse } from '@food-delivery/types';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from './db/schema';
@Controller()
export class AppController {
  constructor(
    @Inject('DB') private readonly db: NodePgDatabase,
    private readonly appService: AppService,
  ) {}

  @Get('test-db')
  async testDb() {
    const result = await this.db.select().from(schema.users);
    return {
      users: result,
      count: result?.length,
    };
  }

  @Get('health')
  getHello(): HealthCheckResponse {
    return {
      status: this.appService.getHello(),
      timestamp: new Date(),
    };
  }
}
