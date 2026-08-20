import { Global, Module } from '@nestjs/common';
import { drizzle } from 'drizzle-orm/node-postgres';

@Global()
@Module({
  providers: [
    {
      provide: 'DB',
      useFactory: () => {
        const sql = drizzle(process.env.DATABASE_URL!);
        return sql;
      },
    },
  ],
  exports: ['DB'],
})
export class DbModule {}
