import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, IsUUID, Max, MaxLength, Min } from 'class-validator';

const currentYear = new Date().getFullYear();

export class CreateVehicleDto {
  @ApiProperty({ example: 'ABC1D23' })
  @IsString()
  @MaxLength(10)
  licensePlate!: string;

  @ApiProperty({ example: '9BWZZZ377VT004251' })
  @IsString()
  @MaxLength(50)
  chassis!: string;

  @ApiProperty({ example: '12345678901' })
  @IsString()
  @MaxLength(50)
  renavam!: string;

  @ApiProperty({ example: 2024, minimum: 1900, maximum: currentYear + 1 })
  @IsInt()
  @Min(1900)
  @Max(currentYear + 1)
  year!: number;

  @ApiProperty()
  @IsUUID()
  modelId!: string;
}
