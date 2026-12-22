import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import type { RequestUser } from 'src/common/types/requestwithuser';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { RestaurantsService } from './restaurants.service';
import { JwtGuard } from 'src/common/guards/jwt.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { UserRole } from '@food-delivery/types';
import { UpdateRestaurantDto } from './dto/update-restaurant.dto';

@Controller('restaurants')
@UseGuards(JwtGuard)
export class RestaurantsController {
  constructor(private readonly restaurantsService: RestaurantsService) { }

  @Post('create')
  @UseInterceptors(
    FileInterceptor('image', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
          const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
          cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
    }),
  )
  @UseGuards(RolesGuard)
  @Roles(UserRole.RESTAURANT_OWNER)
  create(
    @Req() req: RequestUser, // replace with your auth user decorator
    @Body() dto: CreateRestaurantDto,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    const ownerId = req?.user?.sub; // adjust to how you access the authed user
    const imageUrl = image ? `/uploads/${image.filename}` : undefined;
    return this.restaurantsService.create(ownerId, dto, imageUrl);
  }

  @Get('mine')
  @UseGuards(RolesGuard)
  @Roles(UserRole.RESTAURANT_OWNER)
  async findMe(@Req() req: RequestUser) {
    return await this.restaurantsService.findMe(req?.user?.sub);
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return await this.restaurantsService.findById(id);
  }
  @Get()
  async findAll(@Query('search') search?: string) {
    return await this.restaurantsService.findAll(search);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.RESTAURANT_OWNER)
  @UseInterceptors(
    FileInterceptor('image', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
          const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
          cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
    }),
  )
  @Patch()
  async updateRestaurant(
    @Req() req: RequestUser,
    @Body() dto: UpdateRestaurantDto,
    @Param('id') id: string,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    const ownerId = req.user.sub;

    const imageUrl = image ? `/uploads/${image.filename}` : undefined;

    return this.restaurantsService.updateRestaurant(id, ownerId, dto, imageUrl);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.RESTAURANT_OWNER)
  async deleteRestaurant(@Req() req: RequestUser, @Param('id') id: string) {
    const ownerId = req.user.sub;

    return this.restaurantsService.deleteRestaurant(id, ownerId);
  }
}
