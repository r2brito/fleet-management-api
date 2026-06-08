import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from '../../modules/users/entities/user.entity';
import { BrandEntity } from '../../modules/brands/entities/brand.entity';
import { ModelEntity } from '../../modules/models/entities/model.entity';
import { VehicleEntity } from '../../modules/vehicles/entities/vehicle.entity';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mssql',
        host: config.get<string>('database.host'),
        port: config.get<number>('database.port'),
        username: config.get<string>('database.username'),
        password: config.get<string>('database.password'),
        database: config.get<string>('database.name'),
        entities: [UserEntity, BrandEntity, ModelEntity, VehicleEntity],
        options: {
          encrypt: false,
          trustServerCertificate: true,
        },
        synchronize: config.get<string>('app.nodeEnv') === 'development',
        logging: config.get<string>('app.nodeEnv') === 'development',
      }),
    }),
  ],
})
export class DatabaseModule {}
