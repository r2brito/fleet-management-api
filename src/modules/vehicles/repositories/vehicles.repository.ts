import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { VehicleEntity } from '../entities/vehicle.entity';

@Injectable()
export class VehiclesRepository {
  constructor(
    @InjectRepository(VehicleEntity)
    private readonly repo: Repository<VehicleEntity>,
  ) {}

  create(data: Partial<VehicleEntity>): VehicleEntity {
    return this.repo.create(data);
  }

  save(vehicle: VehicleEntity): Promise<VehicleEntity> {
    return this.repo.save(vehicle);
  }

  findAll(): Promise<VehicleEntity[]> {
    return this.repo.find({ order: { createdAt: 'DESC' } });
  }

  findById(id: string): Promise<VehicleEntity | null> {
    return this.repo.findOne({ where: { id } });
  }

  findByLicensePlate(licensePlate: string): Promise<VehicleEntity | null> {
    return this.repo.findOne({ where: { licensePlate } });
  }

  findByChassis(chassis: string): Promise<VehicleEntity | null> {
    return this.repo.findOne({ where: { chassis } });
  }

  findByRenavam(renavam: string): Promise<VehicleEntity | null> {
    return this.repo.findOne({ where: { renavam } });
  }

  async remove(vehicle: VehicleEntity): Promise<void> {
    await this.repo.remove(vehicle);
  }
}
