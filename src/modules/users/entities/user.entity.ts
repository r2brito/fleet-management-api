import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../../shared/database/base.entity';

@Entity('users')
export class UserEntity extends BaseEntity {
  @Column({ length: 50 })
  @Index({ unique: true })
  nickname!: string;

  @Column({ length: 100 })
  name!: string;

  @Column({ length: 100 })
  @Index({ unique: true })
  email!: string;

  @Column({ length: 255 })
  password!: string;
}
