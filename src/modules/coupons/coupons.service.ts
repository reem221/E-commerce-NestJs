// coupons/coupons.service.ts
import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Coupon } from './schemas/coupons.schema';
import { CreateCouponsDto } from './dto/createcoupons.dto';

@Injectable()
export class CouponsService {
  constructor(@InjectModel(Coupon.name) private couponModel: Model<Coupon>) {}

  async create(dto: CreateCouponsDto) {
    return this.couponModel.create(dto);
  }

  async validateAndApply(code: string, userId: string, cartTotal: number) {
    const coupon = await this.couponModel.findOne({ code: code.toUpperCase(), isActive: true });

    if (!coupon) throw new NotFoundException('this coupon does not exist or is inactive');

    if (new Date() > coupon.expiryDate) {
      throw new BadRequestException('this coupon has expired');
    }

    if (coupon.usersUsed.some(id => id.toString() === userId)) {
      throw new BadRequestException('you have already used this coupon');
    }

    if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
      throw new BadRequestException('sorry, the quantity of this coupon has been exhausted');
    }

    let discountAmount = coupon.type === 'percentage' 
      ? (cartTotal * coupon.value) / 100 
      : coupon.value;

    return {
      couponId: coupon._id,
      discountAmount: Math.min(discountAmount, cartTotal),
      code: coupon.code
    };
  }

  async incrementUsage(couponId: string, userId: string) {
    await this.couponModel.findByIdAndUpdate(couponId, {
      $inc: { usedCount: 1 },
      $addToSet: { usersUsed: userId }
    });
  }
}