export interface IEnvironment {
  port: string;
  node_env: string;
  database_url: string;
  jwt_secret: string;
  jwt_expires: string;
  stripe_secret_key: string;
  stripe_webhook_secret: string;
}
