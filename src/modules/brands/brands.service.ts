import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AuditService } from '../audit/audit.service';
import { JwtPayload } from '../auth/strategies/jwt.strategy';
import { CreateBrandDto } from './dto/create-brand.dto';
import { UpdateBrandDto } from './dto/update-brand.dto';
import { BrandEntity } from './entities/brand.entity';
import { BrandsRepository } from './repositories/brands.repository';

@Injectable()
export class BrandsService {
  constructor(
    private readonly brandsRepository: BrandsRepository,
    private readonly auditService: AuditService,
  ) {}

  async create(dto: CreateBrandDto, user: JwtPayload): Promise<BrandEntity> {
    if (await this.brandsRepository.findByName(dto.name)) {
      throw new ConflictException('Brand name must be unique');
    }
    const brand = this.brandsRepository.create({
      ...dto,
      createdBy: user.sub,
    });
    const saved = await this.brandsRepository.save(brand);
    await this.auditService.log({
      event: 'BRAND_CREATED',
      entityId: saved.id,
      entityType: 'brand',
      performedBy: user.sub,
    });
    return saved;
  }

  findAll(): Promise<BrandEntity[]> {
    return this.brandsRepository.findAll();
  }

  async findOne(id: string): Promise<BrandEntity> {
    const brand = await this.brandsRepository.findById(id);
    if (!brand) throw new NotFoundException('Brand not found');
    return brand;
  }

  async update(
    id: string,
    dto: UpdateBrandDto,
    user: JwtPayload,
  ): Promise<BrandEntity> {
    const brand = await this.findOne(id);
    if (dto.name && dto.name !== brand.name) {
      const existing = await this.brandsRepository.findByName(dto.name);
      if (existing) throw new ConflictException('Brand name must be unique');
    }
    Object.assign(brand, dto);
    const saved = await this.brandsRepository.save(brand);
    await this.auditService.log({
      event: 'BRAND_UPDATED',
      entityId: saved.id,
      entityType: 'brand',
      performedBy: user.sub,
    });
    return saved;
  }

  async remove(id: string, user: JwtPayload): Promise<void> {
    const brand = await this.findOne(id);
    await this.brandsRepository.remove(brand);
    await this.auditService.log({
      event: 'BRAND_DELETED',
      entityId: id,
      entityType: 'brand',
      performedBy: user.sub,
    });
  }
}
