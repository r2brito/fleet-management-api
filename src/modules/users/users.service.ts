import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserEntity } from './entities/user.entity';
import { UsersRepository } from './repositories/users.repository';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async create(dto: CreateUserDto): Promise<Omit<UserEntity, 'password'>> {
    if (await this.usersRepository.findByEmail(dto.email)) {
      throw new ConflictException('Email already registered');
    }
    if (await this.usersRepository.findByNickname(dto.nickname)) {
      throw new ConflictException('Nickname already registered');
    }
    const password = await bcrypt.hash(dto.password, 10);
    const user = this.usersRepository.create({ ...dto, password });
    const saved = await this.usersRepository.save(user);
    return this.sanitize(saved);
  }

  async findAll(): Promise<Omit<UserEntity, 'password'>[]> {
    const users = await this.usersRepository.findAll();
    return users.map((u) => this.sanitize(u));
  }

  async findOne(id: string): Promise<Omit<UserEntity, 'password'>> {
    const user = await this.usersRepository.findById(id);
    if (!user) throw new NotFoundException('User not found');
    return this.sanitize(user);
  }

  async update(
    id: string,
    dto: UpdateUserDto,
  ): Promise<Omit<UserEntity, 'password'>> {
    const user = await this.usersRepository.findById(id);
    if (!user) throw new NotFoundException('User not found');
    if (dto.email && dto.email !== user.email) {
      const existing = await this.usersRepository.findByEmail(dto.email);
      if (existing) throw new ConflictException('Email already registered');
    }
    if (dto.nickname && dto.nickname !== user.nickname) {
      const existing = await this.usersRepository.findByNickname(dto.nickname);
      if (existing) throw new ConflictException('Nickname already registered');
    }
    Object.assign(user, dto);
    const saved = await this.usersRepository.save(user);
    return this.sanitize(saved);
  }

  async remove(id: string): Promise<void> {
    const user = await this.usersRepository.findById(id);
    if (!user) throw new NotFoundException('User not found');
    await this.usersRepository.remove(user);
  }

  async findByEmailWithPassword(email: string): Promise<UserEntity | null> {
    return this.usersRepository.findByEmail(email);
  }

  private sanitize(user: UserEntity): Omit<UserEntity, 'password'> {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...rest } = user;
    return rest;
  }
}
