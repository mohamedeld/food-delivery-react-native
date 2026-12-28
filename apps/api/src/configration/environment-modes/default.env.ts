import { IEnvironment } from '../environment.interface';

export const defaultEnv = (): IEnvironment => ({
  port: process.env.PORT as string,
  node_env: process.env.NODE_ENV as string,
  database_url: process.env.DATABASE_URL as string,
  jwt_secret: process.env.JWT_SECRET as string,
  jwt_expires: process.env.JWT_EXPIRES_IN as string,
  stripe_secret_key: process.env.STRIPE_SECRET_KEY as string,
  stripe_webhook_secret: process.env.STRIPE_WEBHOOK_SECRET as string,
});
