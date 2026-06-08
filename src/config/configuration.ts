export default () => ({
  app: {
    port: parseInt(process.env.APP_PORT ?? '3000', 10),
    nodeEnv: process.env.NODE_ENV ?? 'development',
    name: process.env.APP_NAME ?? 'Fleet Management API',
    version: process.env.APP_VERSION ?? '1',
    enableCors: process.env.ENABLE_CORS === 'true',
    enableDocs: process.env.ENABLE_DOCS !== 'false',
    allowedOrigins: process.env.ALLOWED_ORIGINS ?? '',
  },
  database: {
    host: process.env.DB_HOST ?? 'localhost',
    port: parseInt(process.env.DB_PORT ?? '1433', 10),
    username: process.env.DB_USER ?? 'sa',
    password: process.env.DB_PASSWORD ?? '',
    name: process.env.DB_NAME ?? 'fleet_db',
  },
  jwt: {
    secret: process.env.JWT_SECRET ?? 'dev-secret',
    expiresIn: process.env.JWT_EXPIRES_IN ?? '1d',
  },
  redis: {
    host: process.env.REDIS_HOST ?? 'localhost',
    port: parseInt(process.env.REDIS_PORT ?? '6379', 10),
    ttl: parseInt(process.env.CACHE_TTL ?? '300', 10),
  },
  rabbitmq: {
    url: process.env.RABBITMQ_URL ?? '',
  },
  mongo: {
    uri: process.env.MONGO_URI ?? 'mongodb://localhost:27017/fleet_audit',
  },
});
