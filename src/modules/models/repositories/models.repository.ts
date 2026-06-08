import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ModelEntity } from '../entities/model.entity';

@Injectable()
export class ModelsRepository {
  constructor(
    @InjectRepository(ModelEntity)
    private readonly repo: Repository<ModelEntity>,
  ) {}

  create(data: Partial<ModelEntity>): ModelEntity {
    return this.repo.create(data);
  }

  save(model: ModelEntity): Promise<ModelEntity> {
    return this.repo.save(model);
  }

  findAll(): Promise<ModelEntity[]> {
    return this.repo.find({ order: { name: 'ASC' } });
  }

  findById(id: string): Promise<ModelEntity | null> {
    return this.repo.findOne({ where: { id } });
  }

  findByNameAndBrand(
    name: string,
    brandId: string,
  ): Promise<ModelEntity | null> {
    return this.repo.findOne({ where: { name, brandId } });
  }

  async remove(model: ModelEntity): Promise<void> {
    await this.repo.remove(model);
  }
}
