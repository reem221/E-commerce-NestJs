// coupons/coupons.module.ts
import { forwardRef, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Coupon, CouponSchema } from './schemas/coupons.schema';
import { CouponsController } from './coupons.controller';
import { CouponsService } from './coupons.service';
import { CartsModule } from '../carts/carts.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Coupon.name, schema: CouponSchema }]),
    forwardRef(() => CartsModule),
  ],
  controllers: [CouponsController],
  providers: [CouponsService],
  exports: [CouponsService], 
})
export class CouponsModule {}