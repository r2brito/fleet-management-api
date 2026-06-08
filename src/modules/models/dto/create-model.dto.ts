import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID, MaxLength } from 'class-validator';

export class CreateModelDto {
  @ApiProperty({ example: 'Corolla' })
  @IsString()
  @MaxLength(100)
  name!: string;

  @ApiProperty()
  @IsUUID()
  brandId!: string;
}
