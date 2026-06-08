import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../../shared/database/base.entity';
import { UserEntity } from '../../users/entities/user.entity';

@Entity('brands')
export class BrandEntity extends BaseEntity {
  @Column({ length: 100 })
  @Index({ unique: true })
  name!: string;

  @Column({ name: 'created_by', type: 'uniqueidentifier', nullable: true })
  createdBy!: string | null;

  @ManyToOne(() => UserEntity, { nullable: true })
  @JoinColumn({ name: 'created_by' })
  creator?: UserEntity;
}
