import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AuditService } from '../audit/audit.service';
import { BrandsRepository } from './repositories/brands.repository';
import { BrandsService } from './brands.service';

describe('BrandsService', () => {
  let service: BrandsService;
  let repo: jest.Mocked<BrandsRepository>;
  let audit: jest.Mocked<AuditService>;
  const user = { sub: 'user-1', email: 'a@b.com' };

  const brand = {
    id: 'b1',
    name: 'Toyota',
    createdBy: 'user-1',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    repo = {
      findByName: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      remove: jest.fn(),
    } as unknown as jest.Mocked<BrandsRepository>;

    audit = { log: jest.fn() } as unknown as jest.Mocked<AuditService>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BrandsService,
        { provide: BrandsRepository, useValue: repo },
        { provide: AuditService, useValue: audit },
      ],
    }).compile();

    service = module.get(BrandsService);
  });

  it('creates brand', async () => {
    repo.findByName.mockResolvedValue(null);
    repo.create.mockReturnValue(brand);
    repo.save.mockResolvedValue(brand);

    const result = await service.create({ name: 'Toyota' }, user);
    expect(result.name).toBe('Toyota');
    expect(audit.log).toHaveBeenCalled();
  });

  it('throws on duplicate name', async () => {
    repo.findByName.mockResolvedValue(brand);
    await expect(
      service.create({ name: 'Toyota' }, user),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('findOne throws when missing', async () => {
    repo.findById.mockResolvedValue(null);
    await expect(service.findOne('x')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('updates brand', async () => {
    repo.findById.mockResolvedValue(brand);
    repo.findByName.mockResolvedValue(null);
    repo.save.mockResolvedValue({ ...brand, name: 'Honda' });

    const result = await service.update('b1', { name: 'Honda' }, user);
    expect(result.name).toBe('Honda');
  });

  it('removes brand', async () => {
    repo.findById.mockResolvedValue(brand);
    await service.remove('b1', user);
    expect(repo.remove).toHaveBeenCalled();
  });

  it('lists brands', async () => {
    repo.findAll.mockResolvedValue([brand]);
    await expect(service.findAll()).resolves.toHaveLength(1);
  });
});
