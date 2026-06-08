import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BrandsRepository } from '../brands/repositories/brands.repository';
import { AuditService } from '../audit/audit.service';
import { JwtPayload } from '../auth/strategies/jwt.strategy';
import { CreateModelDto } from './dto/create-model.dto';
import { UpdateModelDto } from './dto/update-model.dto';
import { ModelEntity } from './entities/model.entity';
import { ModelsRepository } from './repositories/models.repository';

@Injectable()
export class ModelsService {
  constructor(
    private readonly modelsRepository: ModelsRepository,
    private readonly brandsRepository: BrandsRepository,
    private readonly auditService: AuditService,
  ) {}

  async create(dto: CreateModelDto, user: JwtPayload): Promise<ModelEntity> {
    const brand = await this.brandsRepository.findById(dto.brandId);
    if (!brand) throw new NotFoundException('Brand not found');

    const existing = await this.modelsRepository.findByNameAndBrand(
      dto.name,
      dto.brandId,
    );
    if (existing) {
      throw new ConflictException('Model name must be unique within the brand');
    }

    const model = this.modelsRepository.create({
      ...dto,
      createdBy: user.sub,
    });
    const saved = await this.modelsRepository.save(model);
    await this.auditService.log({
      event: 'MODEL_CREATED',
      entityId: saved.id,
      entityType: 'model',
      performedBy: user.sub,
    });
    return saved;
  }

  findAll(): Promise<ModelEntity[]> {
    return this.modelsRepository.findAll();
  }

  async findOne(id: string): Promise<ModelEntity> {
    const model = await this.modelsRepository.findById(id);
    if (!model) throw new NotFoundException('Model not found');
    return model;
  }

  async update(
    id: string,
    dto: UpdateModelDto,
    user: JwtPayload,
  ): Promise<ModelEntity> {
    const model = await this.findOne(id);
    const brandId = dto.brandId ?? model.brandId;

    if (dto.brandId) {
      const brand = await this.brandsRepository.findById(dto.brandId);
      if (!brand) throw new NotFoundException('Brand not found');
    }

    const name = dto.name ?? model.name;
    if (name !== model.name || brandId !== model.brandId) {
      const existing = await this.modelsRepository.findByNameAndBrand(
        name,
        brandId,
      );
      if (existing && existing.id !== id) {
        throw new ConflictException(
          'Model name must be unique within the brand',
        );
      }
    }

    Object.assign(model, dto);
    const saved = await this.modelsRepository.save(model);
    await this.auditService.log({
      event: 'MODEL_UPDATED',
      entityId: saved.id,
      entityType: 'model',
      performedBy: user.sub,
    });
    return saved;
  }

  async remove(id: string, user: JwtPayload): Promise<void> {
    const model = await this.findOne(id);
    await this.modelsRepository.remove(model);
    await this.auditService.log({
      event: 'MODEL_DELETED',
      entityId: id,
      entityType: 'model',
      performedBy: user.sub,
    });
  }
}
