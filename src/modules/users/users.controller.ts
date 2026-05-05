import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UsersService } from './users.service';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { AuthGuard } from '@nestjs/passport';


@Controller('users')
@UseGuards(JwtAuthGuard) 
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @UseGuards(RolesGuard) 
  @Roles('ADMIN')
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Get()
  @Roles('ADMIN')
  findAll() {
    return this.usersService.findAll();
  }

  @Get('getMe')
  getMe(@CurrentUser() user: any) {
    return user;
  }

  @Patch('updateMe')
  updateMe(@Req() req, @Body() updateUserDto: UpdateUserDto) {
    const userId = req.user.userId ;
    return this.usersService.update(userId, updateUserDto);
  }

  @UseGuards(AuthGuard('jwt'))
  @Delete('deleteMe')
  deleteMe(@Req() req) {
    const userId = req.user.userId;
    return this.usersService.remove(userId);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN')
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }

  @Post('wishlist')
  async addToWishlist(@Body('productId') productId: string, @CurrentUser() user: any) {
    return this.usersService.addToWishlist(user.userId, productId);
  }

  @Delete('wishlist/:productId')
  async removeFromWishlist(@Param('productId') productId: string, @CurrentUser() user: any) {
    return this.usersService.removeFromWishlist(user.userId, productId);
  }

  @Get('mywishlist')
  async getMywishlist(@CurrentUser() user: any) {
    return this.usersService.getMyWishlist(user.userId);
  }
}
