import { DataSource } from 'typeorm';
import { config } from 'dotenv';

config();

export default new DataSource({
  type: 'mssql',
  host: process.env.DB_HOST ?? 'localhost',
  port: parseInt(process.env.DB_PORT ?? '1433', 10),
  username: process.env.DB_USER ?? 'sa',
  password: process.env.DB_PASSWORD ?? '',
  database: process.env.DB_NAME ?? 'fleet_db',
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
  entities: [__dirname + '/../../**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/../../migrations/*{.ts,.js}'],
});
