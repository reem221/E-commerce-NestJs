import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Order, OrderDocument } from './schemas/order.schema';
import { Model, Types } from 'mongoose';
import { Cart, CartDocument } from '../carts/schemas/cart.schema';
import { Product, ProductDocument } from '../products/schemas/product.schema';
import { ConfigService } from '@nestjs/config';
import { CouponsService } from '../coupons/coupons.service';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    @InjectModel(Cart.name) private cartModel: Model<CartDocument>,
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    private configService: ConfigService,
    private couponsService: CouponsService,
  ) {}

  async createCashOrder(userId: string, shippingAddress: any) {
    const userObjectId = new Types.ObjectId(userId);
    const cart = await this.cartModel.findOne({ user: userObjectId });
    if (!cart) throw new NotFoundException('Cart not found');

    const shippingPrice = Number(this.configService.get<number>('SHIPPING_PRICE')) || 0;
    const taxRate = Number(this.configService.get<number>('TAX_RATE')) || 0;

    const cartPrice = cart.totalPriceAfterDiscount || cart.totalCartPrice;
    const discountAmount = cart.totalCartPrice - (cart.totalPriceAfterDiscount || cart.totalCartPrice);

    const taxPrice = cartPrice * taxRate;
    const totalOrderPrice = cartPrice + shippingPrice + taxPrice;

    const order = await this.orderModel.create({
      user: userId,
      cartItems: cart.cartItems,
      shippingAddress,
      shippingPrice,
      taxPrice,
      totalOrderPrice,
      discountAmount: discountAmount, 
      totalPriceAfterDiscount: cartPrice, 
      coupon: cart.coupon,
    });

    if (order) {
      if (cart.coupon) {
        await this.couponsService.incrementUsage(cart.coupon.toString(), userId);
      }
      const bulkOption = cart.cartItems.map((item) => ({
        updateOne: {
          filter: { _id: item.product },
          update: { 
            $inc: { quantity: -item.quantity, sold: +item.quantity } 
          },
        },
      }));
      await this.productModel.bulkWrite(bulkOption);

      await this.cartModel.findByIdAndDelete(cart._id);
    }

    return order;
  }
}
