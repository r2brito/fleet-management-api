import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { AuditService } from './audit.service';
import { AuditLog } from './schemas/audit-log.schema';

describe('AuditService', () => {
  let service: AuditService;
  const create = jest.fn();

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuditService,
        {
          provide: getModelToken(AuditLog.name),
          useValue: { create },
        },
      ],
    }).compile();

    service = module.get(AuditService);
    create.mockResolvedValue({});
  });

  it('logs audit event', async () => {
    await service.log({
      event: 'BRAND_CREATED',
      entityId: 'b1',
      entityType: 'brand',
      performedBy: 'u1',
    });
    expect(create).toHaveBeenCalled();
  });

  it('swallows persistence errors', async () => {
    create.mockRejectedValue(new Error('mongo down'));
    await expect(
      service.log({
        event: 'BRAND_CREATED',
        entityId: 'b1',
        entityType: 'brand',
        performedBy: 'u1',
      }),
    ).resolves.toBeUndefined();
  });
});
