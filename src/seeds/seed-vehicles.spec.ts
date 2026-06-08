import { existsSync, mkdtempSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { DataSource, Repository } from 'typeorm';
import { BrandEntity } from '../modules/brands/entities/brand.entity';
import { ModelEntity } from '../modules/models/entities/model.entity';
import { VehicleEntity } from '../modules/vehicles/entities/vehicle.entity';
import { loadSeedVehicles, seedVehicles } from './seed-vehicles';

describe('seed-vehicles', () => {
  describe('loadSeedVehicles', () => {
    it('parses a valid JSON array', () => {
      const dir = mkdtempSync(join(tmpdir(), 'seed-vehicles-'));
      const filePath = join(dir, 'seed_vehicles.json');
      writeFileSync(
        filePath,
        JSON.stringify([
          {
            licensePlate: 'ABC1D23',
            chassis: '9BWZZZ377VT004251',
            renavam: '12345678901',
            year: 2024,
            brandName: 'Toyota',
            modelName: 'Corolla',
          },
        ]),
      );

      const entries = loadSeedVehicles(filePath);

      expect(entries).toHaveLength(1);
      expect(entries[0].licensePlate).toBe('ABC1D23');
      expect(entries[0].brandName).toBe('Toyota');
    });

    it('throws when JSON is not an array', () => {
      const dir = mkdtempSync(join(tmpdir(), 'seed-vehicles-'));
      const filePath = join(dir, 'invalid.json');
      writeFileSync(filePath, JSON.stringify({ licensePlate: 'ABC1D23' }));

      expect(() => loadSeedVehicles(filePath)).toThrow(
        'seed_vehicles.json must contain an array',
      );
    });

    it('throws when entry is missing required fields', () => {
      const dir = mkdtempSync(join(tmpdir(), 'seed-vehicles-'));
      const filePath = join(dir, 'invalid-entry.json');
      writeFileSync(filePath, JSON.stringify([{ licensePlate: 'ABC1D23' }]));

      expect(() => loadSeedVehicles(filePath)).toThrow(
        'seed_vehicles.json[0].chassis is required',
      );
    });
  });

  describe('seedVehicles', () => {
    let dataSource: jest.Mocked<DataSource>;
    let brandRepo: jest.Mocked<Repository<BrandEntity>>;
    let modelRepo: jest.Mocked<Repository<ModelEntity>>;
    let vehicleRepo: jest.Mocked<Repository<VehicleEntity>>;
    let filePath: string;

    beforeEach(() => {
      brandRepo = {
        findOne: jest.fn(),
        create: jest.fn((data) => data as BrandEntity),
        save: jest.fn(async (entity) => ({
          ...entity,
          id: 'brand-id',
        })),
      } as unknown as jest.Mocked<Repository<BrandEntity>>;

      modelRepo = {
        findOne: jest.fn(),
        create: jest.fn((data) => data as ModelEntity),
        save: jest.fn(async (entity) => ({
          ...entity,
          id: 'model-id',
        })),
      } as unknown as jest.Mocked<Repository<ModelEntity>>;

      vehicleRepo = {
        findOne: jest.fn(),
        create: jest.fn((data) => data as VehicleEntity),
        save: jest.fn(async (entity) => entity as VehicleEntity),
      } as unknown as jest.Mocked<Repository<VehicleEntity>>;

      dataSource = {
        getRepository: jest.fn((entity) => {
          if (entity === BrandEntity) return brandRepo;
          if (entity === ModelEntity) return modelRepo;
          if (entity === VehicleEntity) return vehicleRepo;
          throw new Error('Unexpected entity');
        }),
      } as unknown as jest.Mocked<DataSource>;

      const dir = mkdtempSync(join(tmpdir(), 'seed-vehicles-'));
      filePath = join(dir, 'seed_vehicles.json');
      writeFileSync(
        filePath,
        JSON.stringify([
          {
            licensePlate: 'ABC1D23',
            chassis: '9BWZZZ377VT004251',
            renavam: '12345678901',
            year: 2024,
            brandName: 'Toyota',
            modelName: 'Corolla',
          },
        ]),
      );
    });

    it('creates vehicle when license plate does not exist', async () => {
      vehicleRepo.findOne.mockResolvedValue(null);
      brandRepo.findOne.mockResolvedValue(null);
      modelRepo.findOne.mockResolvedValue(null);

      const result = await seedVehicles(dataSource, 'user-id', filePath);

      expect(result).toEqual({ created: 1, skipped: 0 });
      expect(brandRepo.save).toHaveBeenCalled();
      expect(modelRepo.save).toHaveBeenCalled();
      expect(vehicleRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          licensePlate: 'ABC1D23',
          modelId: 'model-id',
          createdBy: 'user-id',
        }),
      );
    });

    it('skips vehicle when license plate already exists', async () => {
      vehicleRepo.findOne.mockResolvedValue({
        id: 'existing',
      } as VehicleEntity);

      const result = await seedVehicles(dataSource, 'user-id', filePath);

      expect(result).toEqual({ created: 0, skipped: 1 });
      expect(vehicleRepo.save).not.toHaveBeenCalled();
    });
  });

  it('loads the default seed_vehicles.json file', () => {
    const defaultPath = join(__dirname, 'seed_vehicles.json');
    expect(existsSync(defaultPath)).toBe(true);

    const entries = loadSeedVehicles(defaultPath);
    expect(entries.length).toBeGreaterThan(0);
    expect(entries[0]).toHaveProperty('licensePlate');
    expect(entries[0]).toHaveProperty('brandName');
    expect(entries[0]).toHaveProperty('modelName');
  });
});
