import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import { JwtPayload } from '../auth/strategies/jwt.strategy';
import { CreateModelDto } from './dto/create-model.dto';
import { UpdateModelDto } from './dto/update-model.dto';
import { ModelsService } from './models.service';

@ApiTags('models')
@ApiBearerAuth()
@Controller('models')
export class ModelsController {
  constructor(private readonly modelsService: ModelsService) {}

  @Post()
  @ApiOperation({ summary: 'Create model' })
  create(@Body() dto: CreateModelDto, @CurrentUser() user: JwtPayload) {
    return this.modelsService.create(dto, user);
  }

  @Get()
  @ApiOperation({ summary: 'List models' })
  findAll() {
    return this.modelsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get model by id' })
  findOne(@Param('id') id: string) {
    return this.modelsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update model' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateModelDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.modelsService.update(id, dto, user);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete model' })
  remove(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.modelsService.remove(id, user);
  }
}
