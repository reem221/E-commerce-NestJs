import { Body, Controller, Param, Post, Req, UseGuards, Get, Delete, Patch } from "@nestjs/common";
import { CartsService } from "./carts.service";
import { AuthGuard } from "@nestjs/passport";
import { RolesGuard } from "src/common/guards/roles.guard";

@Controller('cart')
export class CartsController {
  constructor(private readonly cartService: CartsService) {}

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Post()
  async addProductToCart(@Req() req, @Body() body: { productId: string; color: string }, ) {
    return this.cartService.addProductToCart(req.user.userId, body.productId, body.color);
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Get()
  async getLoggedUserCart(@Req() req) {
    return this.cartService.getLoggedUserCart(req.user.userId);
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Delete(':itemId')
  async removeSpecificCartItem(@Req() req, @Param('itemId') itemId: string) {
    return this.cartService.removeSpecificCartItem(req.user.userId, itemId);
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Patch(':itemId')
  async updateCartItemQuantity(
    @Req() req,
    @Param('itemId') itemId: string,
    @Body('quantity') quantity: number,
  ) {
    return this.cartService.updateCartItemQuantity(req.user.userId, itemId, quantity);
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Delete()
  async clearCart(@Req() req) {
    return this.cartService.clearCart(req.user.userId);
  }
}