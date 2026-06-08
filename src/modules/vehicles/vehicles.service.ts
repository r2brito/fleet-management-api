import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CacheService } from '../../shared/cache/cache.service';
import { RabbitMqService } from '../../shared/messaging/rabbitmq.service';
import { AuditService } from '../audit/audit.service';
import { JwtPayload } from '../auth/strategies/jwt.strategy';
import { ModelsRepository } from '../models/repositories/models.repository';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { VehicleEntity } from './entities/vehicle.entity';
import { VehiclesRepository } from './repositories/vehicles.repository';

const LIST_CACHE_KEY = 'vehicles:list';
const vehicleCacheKey = (id: string) => `vehicle:${id}`;

@Injectable()
export class VehiclesService {
  constructor(
    private readonly vehiclesRepository: VehiclesRepository,
    private readonly modelsRepository: ModelsRepository,
    private readonly cacheService: CacheService,
    private readonly auditService: AuditService,
    private readonly rabbitMqService: RabbitMqService,
  ) {}

  async create(
    dto: CreateVehicleDto,
    user: JwtPayload,
  ): Promise<VehicleEntity> {
    await this.assertModelExists(dto.modelId);
    await this.assertUniqueFields(dto);
    this.assertValidYear(dto.year);

    const vehicle = this.vehiclesRepository.create({
      ...dto,
      createdBy: user.sub,
    });
    const saved = await this.vehiclesRepository.save(vehicle);
    await this.cacheService.invalidateVehicles();
    await this.auditService.log({
      event: 'VEHICLE_CREATED',
      entityId: saved.id,
      entityType: 'vehicle',
      performedBy: user.sub,
    });
    await this.rabbitMqService.publishVehicleEvent('vehicle.created', saved.id);
    return saved;
  }

  async findAll(): Promise<VehicleEntity[]> {
    const cached = await this.cacheService.get<VehicleEntity[]>(LIST_CACHE_KEY);
    if (cached) return cached;

    const vehicles = await this.vehiclesRepository.findAll();
    await this.cacheService.set(LIST_CACHE_KEY, vehicles);
    return vehicles;
  }

  async findOne(id: string): Promise<VehicleEntity> {
    const key = vehicleCacheKey(id);
    const cached = await this.cacheService.get<VehicleEntity>(key);
    if (cached) return cached;

    const vehicle = await this.vehiclesRepository.findById(id);
    if (!vehicle) throw new NotFoundException('Vehicle not found');
    await this.cacheService.set(key, vehicle);
    return vehicle;
  }

  async update(
    id: string,
    dto: UpdateVehicleDto,
    user: JwtPayload,
  ): Promise<VehicleEntity> {
    const vehicle = await this.findOneFromDb(id);

    if (dto.modelId) await this.assertModelExists(dto.modelId);
    await this.assertUniqueFields(dto, id);
    if (dto.year !== undefined) this.assertValidYear(dto.year);

    Object.assign(vehicle, dto);
    const saved = await this.vehiclesRepository.save(vehicle);
    await this.cacheService.invalidateVehicles();
    await this.auditService.log({
      event: 'VEHICLE_UPDATED',
      entityId: saved.id,
      entityType: 'vehicle',
      performedBy: user.sub,
    });
    await this.rabbitMqService.publishVehicleEvent('vehicle.updated', saved.id);
    return saved;
  }

  async remove(id: string, user: JwtPayload): Promise<void> {
    const vehicle = await this.findOneFromDb(id);
    await this.vehiclesRepository.remove(vehicle);
    await this.cacheService.invalidateVehicles();
    await this.auditService.log({
      event: 'VEHICLE_DELETED',
      entityId: id,
      entityType: 'vehicle',
      performedBy: user.sub,
    });
    await this.rabbitMqService.publishVehicleEvent('vehicle.deleted', id);
  }

  private async findOneFromDb(id: string): Promise<VehicleEntity> {
    const vehicle = await this.vehiclesRepository.findById(id);
    if (!vehicle) throw new NotFoundException('Vehicle not found');
    return vehicle;
  }

  private async assertModelExists(modelId: string): Promise<void> {
    const model = await this.modelsRepository.findById(modelId);
    if (!model) throw new NotFoundException('Model not found');
  }

  private assertValidYear(year: number): void {
    const max = new Date().getFullYear() + 1;
    if (year < 1900 || year > max) {
      throw new ConflictException(`Year must be between 1900 and ${max}`);
    }
  }

  private async assertUniqueFields(
    dto: CreateVehicleDto | UpdateVehicleDto,
    excludeId?: string,
  ): Promise<void> {
    if (dto.licensePlate) {
      const existing = await this.vehiclesRepository.findByLicensePlate(
        dto.licensePlate,
      );
      if (existing && existing.id !== excludeId) {
        throw new ConflictException('License plate must be unique');
      }
    }
    if (dto.chassis) {
      const existing = await this.vehiclesRepository.findByChassis(dto.chassis);
      if (existing && existing.id !== excludeId) {
        throw new ConflictException('Chassis must be unique');
      }
    }
    if (dto.renavam) {
      const existing = await this.vehiclesRepository.findByRenavam(dto.renavam);
      if (existing && existing.id !== excludeId) {
        throw new ConflictException('Renavam must be unique');
      }
    }
  }
}
