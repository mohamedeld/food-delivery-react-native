import {
  Body,
  Controller,
  Post,
  Req,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { RequestUser } from 'src/common/types/requestwithuser';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { RestaurantsService } from './restaurants.service';

@Controller('restaurants')
export class RestaurantsController {
  constructor(private readonly restaurantsService: RestaurantsService) {}

  @Post()
  @UseInterceptors(FileInterceptor('image'))
  create(
    @Req() req: RequestUser, // replace with your auth user decorator
    @Body() dto: CreateRestaurantDto,
    @UploadedFile() image?: Express.Multer.File,
  ) {
    const ownerId = req?.user?.sub; // adjust to how you access the authed user
    const imageUrl = image ? `/uploads/${image.filename}` : undefined;
    return this.restaurantsService.create(ownerId, dto, imageUrl);
  }
}
