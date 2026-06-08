import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ example: 'aivacol' })
  @IsString()
  @MaxLength(50)
  nickname!: string;

  @ApiProperty({ example: 'Administrador' })
  @IsString()
  @MaxLength(100)
  name!: string;

  @ApiProperty({ example: 'admin@aivacol.com' })
  @IsEmail()
  @MaxLength(100)
  email!: string;

  @ApiProperty({ example: '123456' })
  @IsString()
  @MinLength(6)
  @MaxLength(100)
  password!: string;
}
