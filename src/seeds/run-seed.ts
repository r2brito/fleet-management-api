import { NestFactory } from '@nestjs/core';
import { DataSource } from 'typeorm';
import { AppModule } from '../app.module';
import { seedUser } from './seed-user';
import { seedVehicles } from './seed-vehicles';

async function runSeed() {
  const app = await NestFactory.createApplicationContext(AppModule);

  try {
    const dataSource = app.get(DataSource);
    const user = await seedUser(dataSource);
    await seedVehicles(dataSource, user.id);
    process.exit(0);
  } finally {
    await app.close();
  }
}

runSeed().catch((err) => {
  console.error(err);
  process.exit(1);
});
