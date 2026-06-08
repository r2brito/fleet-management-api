import { validate } from 'class-validator';
import { CreateVehicleDto } from './create-vehicle.dto';

describe('CreateVehicleDto', () => {
  it('validates correct payload', async () => {
    const dto = new CreateVehicleDto();
    dto.licensePlate = 'ABC1D23';
    dto.chassis = '9BWZZZ377VT004251';
    dto.renavam = '12345678901';
    dto.year = 2024;
    dto.modelId = '550e8400-e29b-41d4-a716-446655440000';

    const errors = await validate(dto);
    expect(errors).toHaveLength(0);
  });

  it('rejects invalid year', async () => {
    const dto = new CreateVehicleDto();
    dto.licensePlate = 'ABC1D23';
    dto.chassis = 'CH';
    dto.renavam = 'REN';
    dto.year = 1800;
    dto.modelId = '550e8400-e29b-41d4-a716-446655440000';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });
});
