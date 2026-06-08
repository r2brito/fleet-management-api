import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { UsersRepository } from './repositories/users.repository';
import { UsersService } from './users.service';

jest.mock('bcrypt');

describe('UsersService', () => {
  let service: UsersService;
  let repo: jest.Mocked<UsersRepository>;

  const user = {
    id: 'u1',
    nickname: 'aivacol',
    name: 'Admin',
    email: 'admin@aivacol.com',
    password: 'hash',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    repo = {
      findByEmail: jest.fn(),
      findByNickname: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      remove: jest.fn(),
    } as unknown as jest.Mocked<UsersRepository>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [UsersService, { provide: UsersRepository, useValue: repo }],
    }).compile();

    service = module.get(UsersService);
    (bcrypt.hash as jest.Mock).mockResolvedValue('hashed');
  });

  it('creates user', async () => {
    repo.findByEmail.mockResolvedValue(null);
    repo.findByNickname.mockResolvedValue(null);
    repo.create.mockReturnValue(user);
    repo.save.mockResolvedValue(user);

    const result = await service.create({
      nickname: 'aivacol',
      name: 'Admin',
      email: 'admin@aivacol.com',
      password: '123456',
    });

    expect(result.email).toBe('admin@aivacol.com');
    expect(result).not.toHaveProperty('password');
  });

  it('throws on duplicate email', async () => {
    repo.findByEmail.mockResolvedValue(user);
    await expect(
      service.create({
        nickname: 'x',
        name: 'X',
        email: 'admin@aivacol.com',
        password: '123456',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('throws on duplicate nickname', async () => {
    repo.findByEmail.mockResolvedValue(null);
    repo.findByNickname.mockResolvedValue(user);
    await expect(
      service.create({
        nickname: 'aivacol',
        name: 'X',
        email: 'new@aivacol.com',
        password: '123456',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('findOne throws when not found', async () => {
    repo.findById.mockResolvedValue(null);
    await expect(service.findOne('missing')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('removes user', async () => {
    repo.findById.mockResolvedValue(user);
    repo.remove.mockResolvedValue(undefined);
    await service.remove('u1');
    expect(repo.remove).toHaveBeenCalledWith(user);
  });

  it('lists users', async () => {
    repo.findAll.mockResolvedValue([user]);
    const result = await service.findAll();
    expect(result).toHaveLength(1);
  });

  it('updates user', async () => {
    repo.findById.mockResolvedValue(user);
    repo.findByEmail.mockResolvedValue(null);
    repo.findByNickname.mockResolvedValue(null);
    repo.save.mockResolvedValue({ ...user, name: 'New' });
    const result = await service.update('u1', { name: 'New' });
    expect(result.name).toBe('New');
  });

  it('findOne returns sanitized user', async () => {
    repo.findById.mockResolvedValue(user);
    const result = await service.findOne('u1');
    expect(result).not.toHaveProperty('password');
  });

  it('throws when updating to taken email', async () => {
    repo.findById.mockResolvedValue(user);
    repo.findByEmail.mockResolvedValue({ ...user, id: 'other' });
    await expect(
      service.update('u1', { email: 'taken@x.com' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('findByEmailWithPassword returns user', async () => {
    repo.findByEmail.mockResolvedValue(user);
    await expect(
      service.findByEmailWithPassword('admin@aivacol.com'),
    ).resolves.toBe(user);
  });
});
