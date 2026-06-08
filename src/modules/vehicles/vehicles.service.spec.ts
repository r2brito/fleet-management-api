import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { CacheService } from '../../shared/cache/cache.service';
import { RabbitMqService } from '../../shared/messaging/rabbitmq.service';
import { AuditService } from '../audit/audit.service';
import { ModelsRepository } from '../models/repositories/models.repository';
import { VehiclesRepository } from './repositories/vehicles.repository';
import { VehiclesService } from './vehicles.service';

describe('VehiclesService', () => {
  let service: VehiclesService;
  let vehiclesRepo: jest.Mocked<VehiclesRepository>;
  let modelsRepo: jest.Mocked<ModelsRepository>;
  let cache: jest.Mocked<CacheService>;
  let audit: jest.Mocked<AuditService>;
  let rabbit: jest.Mocked<RabbitMqService>;
  const user = { sub: 'user-1', email: 'a@b.com' };

  const vehicle = {
    id: 'v1',
    licensePlate: 'ABC1D23',
    chassis: 'CH1',
    renavam: 'REN1',
    year: 2024,
    modelId: 'm1',
    createdBy: 'user-1',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    vehiclesRepo = {
      findByLicensePlate: jest.fn(),
      findByChassis: jest.fn(),
      findByRenavam: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      remove: jest.fn(),
    } as unknown as jest.Mocked<VehiclesRepository>;

    modelsRepo = {
      findById: jest.fn(),
    } as unknown as jest.Mocked<ModelsRepository>;
    cache = {
      get: jest.fn(),
      set: jest.fn(),
      invalidateVehicles: jest.fn(),
    } as unknown as jest.Mocked<CacheService>;
    audit = { log: jest.fn() } as unknown as jest.Mocked<AuditService>;
    rabbit = {
      publishVehicleEvent: jest.fn(),
    } as unknown as jest.Mocked<RabbitMqService>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VehiclesService,
        { provide: VehiclesRepository, useValue: vehiclesRepo },
        { provide: ModelsRepository, useValue: modelsRepo },
        { provide: CacheService, useValue: cache },
        { provide: AuditService, useValue: audit },
        { provide: RabbitMqService, useValue: rabbit },
      ],
    }).compile();

    service = module.get(VehiclesService);
  });

  it('creates vehicle', async () => {
    modelsRepo.findById.mockResolvedValue({ id: 'm1' } as never);
    vehiclesRepo.findByLicensePlate.mockResolvedValue(null);
    vehiclesRepo.findByChassis.mockResolvedValue(null);
    vehiclesRepo.findByRenavam.mockResolvedValue(null);
    vehiclesRepo.create.mockReturnValue(vehicle);
    vehiclesRepo.save.mockResolvedValue(vehicle);

    const result = await service.create(
      {
        licensePlate: 'ABC1D23',
        chassis: 'CH1',
        renavam: 'REN1',
        year: 2024,
        modelId: 'm1',
      },
      user,
    );

    expect(result.id).toBe('v1');
    expect(cache.invalidateVehicles).toHaveBeenCalled();
    expect(rabbit.publishVehicleEvent).toHaveBeenCalled();
  });

  it('returns cached list', async () => {
    cache.get.mockResolvedValue([vehicle]);
    const result = await service.findAll();
    expect(result).toHaveLength(1);
    expect(vehiclesRepo.findAll).not.toHaveBeenCalled();
  });

  it('throws on invalid year', async () => {
    modelsRepo.findById.mockResolvedValue({ id: 'm1' } as never);
    vehiclesRepo.findByLicensePlate.mockResolvedValue(null);
    vehiclesRepo.findByChassis.mockResolvedValue(null);
    vehiclesRepo.findByRenavam.mockResolvedValue(null);

    await expect(
      service.create(
        {
          licensePlate: 'X',
          chassis: 'C',
          renavam: 'R',
          year: 1800,
          modelId: 'm1',
        },
        user,
      ),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('throws when model missing', async () => {
    modelsRepo.findById.mockResolvedValue(null);
    await expect(
      service.create(
        {
          licensePlate: 'X',
          chassis: 'C',
          renavam: 'R',
          year: 2024,
          modelId: 'm1',
        },
        user,
      ),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('throws on duplicate plate', async () => {
    modelsRepo.findById.mockResolvedValue({ id: 'm1' } as never);
    vehiclesRepo.findByLicensePlate.mockResolvedValue(vehicle);
    await expect(
      service.create(
        {
          licensePlate: 'ABC1D23',
          chassis: 'C2',
          renavam: 'R2',
          year: 2024,
          modelId: 'm1',
        },
        user,
      ),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('loads list from db when cache miss', async () => {
    cache.get.mockResolvedValue(null);
    vehiclesRepo.findAll.mockResolvedValue([vehicle]);
    const result = await service.findAll();
    expect(result).toHaveLength(1);
    expect(cache.set).toHaveBeenCalled();
  });

  it('findOne from db and caches', async () => {
    cache.get.mockResolvedValue(null);
    vehiclesRepo.findById.mockResolvedValue(vehicle);
    const result = await service.findOne('v1');
    expect(result.id).toBe('v1');
  });

  it('updates vehicle', async () => {
    vehiclesRepo.findById.mockResolvedValue(vehicle);
    cache.get.mockResolvedValue(null);
    vehiclesRepo.findByLicensePlate.mockResolvedValue(null);
    vehiclesRepo.findByChassis.mockResolvedValue(null);
    vehiclesRepo.findByRenavam.mockResolvedValue(null);
    vehiclesRepo.save.mockResolvedValue(vehicle);

    await service.update('v1', { year: 2023 }, user);
    expect(cache.invalidateVehicles).toHaveBeenCalled();
  });

  it('removes vehicle', async () => {
    vehiclesRepo.findById.mockResolvedValue(vehicle);
    await service.remove('v1', user);
    expect(vehiclesRepo.remove).toHaveBeenCalled();
  });
});
