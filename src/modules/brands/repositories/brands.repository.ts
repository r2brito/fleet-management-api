import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BrandEntity } from '../entities/brand.entity';

@Injectable()
export class BrandsRepository {
  constructor(
    @InjectRepository(BrandEntity)
    private readonly repo: Repository<BrandEntity>,
  ) {}

  create(data: Partial<BrandEntity>): BrandEntity {
    return this.repo.create(data);
  }

  save(brand: BrandEntity): Promise<BrandEntity> {
    return this.repo.save(brand);
  }

  findAll(): Promise<BrandEntity[]> {
    return this.repo.find({ order: { name: 'ASC' } });
  }

  findById(id: string): Promise<BrandEntity | null> {
    return this.repo.findOne({ where: { id } });
  }

  findByName(name: string): Promise<BrandEntity | null> {
    return this.repo.findOne({ where: { name } });
  }

  async remove(brand: BrandEntity): Promise<void> {
    await this.repo.remove(brand);
  }
}
