import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../../shared/database/base.entity';
import { ModelEntity } from '../../models/entities/model.entity';
import { UserEntity } from '../../users/entities/user.entity';

@Entity('vehicles')
export class VehicleEntity extends BaseEntity {
  @Column({ name: 'license_plate', length: 10 })
  @Index({ unique: true })
  licensePlate!: string;

  @Column({ length: 50 })
  @Index({ unique: true })
  chassis!: string;

  @Column({ length: 50 })
  @Index({ unique: true })
  renavam!: string;

  @Column({ type: 'int' })
  year!: number;

  @Column({ name: 'model_id', type: 'uniqueidentifier' })
  modelId!: string;

  @ManyToOne(() => ModelEntity)
  @JoinColumn({ name: 'model_id' })
  model?: ModelEntity;

  @Column({ name: 'created_by', type: 'uniqueidentifier', nullable: true })
  createdBy!: string | null;

  @ManyToOne(() => UserEntity, { nullable: true })
  @JoinColumn({ name: 'created_by' })
  creator?: UserEntity;
}
