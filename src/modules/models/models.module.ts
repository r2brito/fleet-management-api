import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditModule } from '../audit/audit.module';
import { BrandsModule } from '../brands/brands.module';
import { ModelEntity } from './entities/model.entity';
import { ModelsController } from './models.controller';
import { ModelsService } from './models.service';
import { ModelsRepository } from './repositories/models.repository';

@Module({
  imports: [TypeOrmModule.forFeature([ModelEntity]), BrandsModule, AuditModule],
  controllers: [ModelsController],
  providers: [ModelsService, ModelsRepository],
  exports: [ModelsService, ModelsRepository],
})
export class ModelsModule {}
