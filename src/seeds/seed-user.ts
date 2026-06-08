import * as bcrypt from 'bcrypt';
import { DataSource } from 'typeorm';
import { UserEntity } from '../modules/users/entities/user.entity';

const SEED_EMAIL = 'admin@aivacol.com';

export async function seedUser(dataSource: DataSource): Promise<UserEntity> {
  const repo = dataSource.getRepository(UserEntity);
  const existing = await repo.findOne({ where: { email: SEED_EMAIL } });

  if (existing) {
    console.log('Seed user already exists');
    return existing;
  }

  const password = await bcrypt.hash('123456', 10);
  const user = await repo.save(
    repo.create({
      nickname: 'aivacol',
      name: 'Administrador',
      email: SEED_EMAIL,
      password,
    }),
  );
  console.log('Seed user created: admin@aivacol.com / 123456');
  return user;
}
