import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../../shared/database/base.entity';
import { BrandEntity } from '../../brands/entities/brand.entity';
import { UserEntity } from '../../users/entities/user.entity';

@Entity('models')
@Index(['name', 'brandId'], { unique: true })
export class ModelEntity extends BaseEntity {
  @Column({ length: 100 })
  name!: string;

  @Column({ name: 'brand_id', type: 'uniqueidentifier' })
  brandId!: string;

  @ManyToOne(() => BrandEntity)
  @JoinColumn({ name: 'brand_id' })
  brand?: BrandEntity;

  @Column({ name: 'created_by', type: 'uniqueidentifier', nullable: true })
  createdBy!: string | null;

  @ManyToOne(() => UserEntity, { nullable: true })
  @JoinColumn({ name: 'created_by' })
  creator?: UserEntity;
}
