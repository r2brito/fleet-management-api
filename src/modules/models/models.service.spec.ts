import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AuditService } from '../audit/audit.service';
import { BrandsRepository } from '../brands/repositories/brands.repository';
import { ModelsRepository } from './repositories/models.repository';
import { ModelsService } from './models.service';

describe('ModelsService', () => {
  let service: ModelsService;
  let modelsRepo: jest.Mocked<ModelsRepository>;
  let brandsRepo: jest.Mocked<BrandsRepository>;
  let audit: jest.Mocked<AuditService>;
  const user = { sub: 'user-1', email: 'a@b.com' };

  const model = {
    id: 'm1',
    name: 'Corolla',
    brandId: 'b1',
    createdBy: 'user-1',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    modelsRepo = {
      findByNameAndBrand: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      remove: jest.fn(),
    } as unknown as jest.Mocked<ModelsRepository>;

    brandsRepo = {
      findById: jest.fn(),
    } as unknown as jest.Mocked<BrandsRepository>;

    audit = { log: jest.fn() } as unknown as jest.Mocked<AuditService>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ModelsService,
        { provide: ModelsRepository, useValue: modelsRepo },
        { provide: BrandsRepository, useValue: brandsRepo },
        { provide: AuditService, useValue: audit },
      ],
    }).compile();

    service = module.get(ModelsService);
  });

  it('creates model when brand exists', async () => {
    brandsRepo.findById.mockResolvedValue({
      id: 'b1',
      name: 'Toyota',
    } as never);
    modelsRepo.findByNameAndBrand.mockResolvedValue(null);
    modelsRepo.create.mockReturnValue(model);
    modelsRepo.save.mockResolvedValue(model);

    const result = await service.create(
      { name: 'Corolla', brandId: 'b1' },
      user,
    );
    expect(result.name).toBe('Corolla');
  });

  it('throws when brand missing', async () => {
    brandsRepo.findById.mockResolvedValue(null);
    await expect(
      service.create({ name: 'X', brandId: 'b1' }, user),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('throws on duplicate model name in brand', async () => {
    brandsRepo.findById.mockResolvedValue({ id: 'b1' } as never);
    modelsRepo.findByNameAndBrand.mockResolvedValue(model);
    await expect(
      service.create({ name: 'Corolla', brandId: 'b1' }, user),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('updates model', async () => {
    modelsRepo.findById.mockResolvedValue(model);
    modelsRepo.findByNameAndBrand.mockResolvedValue(null);
    modelsRepo.save.mockResolvedValue(model);
    await service.update('m1', { name: 'Camry' }, user);
    expect(modelsRepo.save).toHaveBeenCalled();
  });

  it('removes model', async () => {
    modelsRepo.findById.mockResolvedValue(model);
    await service.remove('m1', user);
    expect(modelsRepo.remove).toHaveBeenCalled();
  });

  it('findOne throws when not found', async () => {
    modelsRepo.findById.mockResolvedValue(null);
    await expect(service.findOne('x')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('lists models', async () => {
    modelsRepo.findAll.mockResolvedValue([model]);
    await expect(service.findAll()).resolves.toHaveLength(1);
  });
});
