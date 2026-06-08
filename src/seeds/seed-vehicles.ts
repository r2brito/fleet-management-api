import { readFileSync } from 'fs';
import { join } from 'path';
import { DataSource } from 'typeorm';
import { BrandEntity } from '../modules/brands/entities/brand.entity';
import { ModelEntity } from '../modules/models/entities/model.entity';
import { VehicleEntity } from '../modules/vehicles/entities/vehicle.entity';
import { SeedVehicleEntry } from './seed-vehicle.types';

function assertSeedVehicleEntry(
  entry: unknown,
  index: number,
): SeedVehicleEntry {
  if (!entry || typeof entry !== 'object') {
    throw new Error(`seed_vehicles.json[${index}] must be an object`);
  }

  const record = entry as Record<string, unknown>;
  const stringFields = [
    'licensePlate',
    'chassis',
    'renavam',
    'brandName',
    'modelName',
  ] as const;

  for (const field of stringFields) {
    if (typeof record[field] !== 'string' || !record[field]) {
      throw new Error(`seed_vehicles.json[${index}].${field} is required`);
    }
  }

  if (typeof record.year !== 'number' || !Number.isInteger(record.year)) {
    throw new Error(`seed_vehicles.json[${index}].year must be an integer`);
  }

  return {
    licensePlate: record.licensePlate as string,
    chassis: record.chassis as string,
    renavam: record.renavam as string,
    year: record.year,
    brandName: record.brandName as string,
    modelName: record.modelName as string,
  };
}

export function loadSeedVehicles(filePath: string): SeedVehicleEntry[] {
  const raw = readFileSync(filePath, 'utf-8');
  const data: unknown = JSON.parse(raw);

  if (!Array.isArray(data)) {
    throw new Error('seed_vehicles.json must contain an array');
  }

  return data.map((entry, index) => assertSeedVehicleEntry(entry, index));
}

async function findOrCreateBrand(
  dataSource: DataSource,
  name: string,
  createdBy: string,
): Promise<BrandEntity> {
  const repo = dataSource.getRepository(BrandEntity);
  const existing = await repo.findOne({ where: { name } });

  if (existing) {
    return existing;
  }

  return repo.save(repo.create({ name, createdBy }));
}

async function findOrCreateModel(
  dataSource: DataSource,
  name: string,
  brandId: string,
  createdBy: string,
): Promise<ModelEntity> {
  const repo = dataSource.getRepository(ModelEntity);
  const existing = await repo.findOne({ where: { name, brandId } });

  if (existing) {
    return existing;
  }

  return repo.save(repo.create({ name, brandId, createdBy }));
}

export async function seedVehicles(
  dataSource: DataSource,
  createdBy: string,
  filePath = join(__dirname, 'seed_vehicles.json'),
): Promise<{ created: number; skipped: number }> {
  const entries = loadSeedVehicles(filePath);
  const vehicleRepo = dataSource.getRepository(VehicleEntity);
  let created = 0;
  let skipped = 0;

  for (const entry of entries) {
    const existing = await vehicleRepo.findOne({
      where: [
        { licensePlate: entry.licensePlate },
        { chassis: entry.chassis },
        { renavam: entry.renavam },
      ],
    });

    if (existing) {
      skipped++;
      continue;
    }

    const brand = await findOrCreateBrand(
      dataSource,
      entry.brandName,
      createdBy,
    );
    const model = await findOrCreateModel(
      dataSource,
      entry.modelName,
      brand.id,
      createdBy,
    );

    await vehicleRepo.save(
      vehicleRepo.create({
        licensePlate: entry.licensePlate,
        chassis: entry.chassis,
        renavam: entry.renavam,
        year: entry.year,
        modelId: model.id,
        createdBy,
      }),
    );
    created++;
  }

  console.log(`Seed vehicles: ${created} created, ${skipped} skipped`);
  return { created, skipped };
}
