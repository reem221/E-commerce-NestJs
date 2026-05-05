import { BadRequestException, forwardRef, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Cart, CartDocument } from './schemas/cart.schema';
import { Product, ProductDocument } from '../products/schemas/product.schema';
import { CouponsService } from '../coupons/coupons.service';

@Injectable()
export class CartsService {
  constructor(
    @InjectModel(Cart.name) private cartModel: Model<CartDocument>,
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    @Inject(forwardRef(() => CouponsService))
    private readonly couponsService: CouponsService,
  ) {}

  async applyCoupon(userId: string, code: string) {
    const cart = await this.cartModel.findOne({ user: new Types.ObjectId(userId) });
    if (!cart) throw new NotFoundException('Cart not found');

    const couponData = await this.couponsService.validateAndApply(
      code,
      userId,
      cart.totalCartPrice,
    );

    cart.totalPriceAfterDiscount = cart.totalCartPrice - couponData.discountAmount;

    await cart.save();
    return cart;
  }

  private calcTotalCartPrice(cart: CartDocument) {
    let totalPrice = 0;
    cart.cartItems.forEach((item) => {
      totalPrice += (item.quantity || 0) * (item.price || 0);
    });
    cart.totalCartPrice = totalPrice;
  
    cart.totalPriceAfterDiscount = undefined; 
    return totalPrice;
  }

  async addProductToCart(userId: string, productId: string, color: string) {
    const userObjectId = new Types.ObjectId(userId);

    const product = await this.productModel.findById(productId);
    if (!product) throw new NotFoundException('Product not found');

    let cart = await this.cartModel.findOne({ user: userObjectId });

    if (!cart) {
      cart = await this.cartModel.create({
        user: userObjectId,
        cartItems: [{ 
            product: new Types.ObjectId(productId), 
            color, 
            price: product.price, 
            quantity: 1 
        }],
      });
      this.calcTotalCartPrice(cart);
      await cart.save();
    } else {
      const itemIndex = cart.cartItems.findIndex(
        (item) => item.product.toString() === productId && item.color === color,
      );

      if (itemIndex > -1) {
          cart.cartItems[itemIndex].quantity += 1;
      } else {
          cart.cartItems.push({ 
              product: new Types.ObjectId(productId) as any, 
              color, 
              price: product.price, 
              quantity: 1 
          });
      }
      this.calcTotalCartPrice(cart);
      await cart.save();
    }

    return cart;
  }

  async getLoggedUserCart(userId: string) {
    const cart = await this.cartModel.findOne({ user: new Types.ObjectId(userId) })
      .populate('cartItems.product', 'name imageCover');
    if (!cart) throw new NotFoundException('Cart is empty');
    return cart;
  }

  async removeSpecificCartItem(userId: string, itemId: string) {
 
    const cart = await this.cartModel.findOneAndUpdate(
      { user: new Types.ObjectId(userId) }, 
      { 
        $pull: { cartItems: { _id: new Types.ObjectId(itemId) } } 
      },
      { new: true },
    );

    if (!cart) {
      throw new NotFoundException('Cart not found for this user');
    }
    this.calcTotalCartPrice(cart);
    return await cart.save();
  }

  async updateCartItemQuantity(userId: string, itemId: string, quantity: number) {
    const cart = await this.cartModel.findOne({ user: new Types.ObjectId(userId) });

    if (!cart) {
      throw new NotFoundException('Cart not found for this user');
    }

    const itemIndex = cart.cartItems.findIndex(
        (item) => item._id!.toString() === itemId
    );

    if (itemIndex > -1) {
      cart.cartItems[itemIndex].quantity = quantity;
    } else {
      throw new NotFoundException('Item not found in cart');
    }
    this.calcTotalCartPrice(cart);
    return await cart.save();
  }

  async clearCart(userId: string) {
    const userObjectId = new Types.ObjectId(userId);

    const result = await this.cartModel.findOneAndDelete({ user: userObjectId });

    if (!result) {
      throw new NotFoundException('Cart not found for this user in database');
    }

    return { message: 'Cart deleted successfully from MongoDB' };
  }
}