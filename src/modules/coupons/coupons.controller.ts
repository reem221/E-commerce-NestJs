import { Controller, Post, Body, UseGuards, forwardRef, Inject } from '@nestjs/common';
import { CouponsService } from './coupons.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { CreateCouponsDto } from './dto/createcoupons.dto';
import { CartsService } from '../carts/carts.service';

@Controller('coupons')
export class CouponsController {
  constructor(
    private readonly couponsService: CouponsService,
    @Inject(forwardRef(() => CartsService))
  private readonly cartService: CartsService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  create(@Body() dto: CreateCouponsDto) {
    return this.couponsService.create(dto);
  }

  @Post('apply')
  @UseGuards(JwtAuthGuard)
  async applyCoupon(@Body('code') code: string, @CurrentUser() user: any) {
  
    const cart = await this.cartService.getLoggedUserCart(user.userId);
    
    const couponData = await this.couponsService.validateAndApply(code, user.userId, cart.totalCartPrice);
    
    cart.totalPriceAfterDiscount = cart.totalCartPrice - couponData.discountAmount;
    await cart.save(); 
    
    return couponData;
  }
}