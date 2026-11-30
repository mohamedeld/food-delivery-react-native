import { JwtPayload, UserRole } from '@food-delivery/types';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { Request as ExpressRequest } from 'express';
import { MenuService } from './menu.services';
import { JwtGuard } from 'src/common/guards/jwt.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { CreateCategoryDto } from './dto/create-category.dto';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { CreateMenuItemDto } from './dto/create-menu-item.dto';
import { UpdateMenuItemDto } from './dto/update-menu-item.dto';

type AuthRequest = ExpressRequest & {
  user: JwtPayload;
};

@Controller('menu')
export class MenuController {
  constructor(private menuService: MenuService) {}

  @Post('categories')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.RESTAURANT_OWNER)
  createCategory(@Request() req: AuthRequest, @Body() dto: CreateCategoryDto) {
    return this.menuService.createCategory(req?.user?.sub, dto);
  }

  @Get('categories/:restaurantId')
  getCategories(@Param('restaurantId') restaurantId: string) {
    return this.menuService.getCategories(restaurantId);
  }

  @Patch('categories/:id')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.RESTAURANT_OWNER)
  updateCategory(
    @Param('id') id: string,
    @Request() req: AuthRequest,
    @Body() dto: UpdateCategoryDto,
  ) {
    return this.menuService.updateCategory(id, req?.user?.sub, dto);
  }

  @Delete('categories/:id')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.RESTAURANT_OWNER)
  deleteCategory(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.menuService.deleteCategory(id, req?.user?.sub);
  }

  @Post('items')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.RESTAURANT_OWNER)
  createItem(@Request() req: AuthRequest, @Body() dto: CreateMenuItemDto) {
    return this.menuService.createItem(req?.user?.sub, dto);
  }

  @Get('items/:restaurantId')
  getItems(@Param('restaurantId') restaurantId: string) {
    return this.menuService.getItemsByRestaurant(restaurantId);
  }

  @Patch('items/:id')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.RESTAURANT_OWNER)
  updateItem(
    @Param('id') id: string,
    @Request() req: AuthRequest,
    @Body() dto: UpdateMenuItemDto,
  ) {
    return this.menuService.updateItem(id, req?.user?.sub, dto);
  }

  @Delete('items/:id')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.RESTAURANT_OWNER)
  deleteItem(@Param('id') id: string, @Request() req: AuthRequest) {
    return this.menuService.deleteItem(id, req?.user?.sub);
  }
}
