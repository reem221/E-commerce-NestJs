import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import * as Joi from 'joi';
import { MongoModule } from './mongo/mongo.module';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { CategoriseModule } from './modules/categorise/categorise.module';
import { BrandsModule } from './modules/brands/brands.module';
import { ProductsModule } from './modules/products/products.module';
import { EmailModule } from './modules/email/email.module';
import { UploadsModule } from './modules/uploads/uploads.module';
import { CartsModule } from './modules/carts/carts.module';
import { OrdersModule } from './modules/orders/orders.module';
import { ReviewsController } from './modules/reviews/reviews.controller';
import { ReviewsModule } from './modules/reviews/reviews.module';
import { CouponsModule } from './modules/coupons/coupons.module';

@Module({
  imports: [
    UploadsModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      validationSchema: Joi.object({
        PORT: Joi.number().required(),
      }),
    }),
    //DatabaseModule,
    MongoModule,
    UsersModule,
    AuthModule,
    CategoriseModule,
    BrandsModule,
    ProductsModule,
    EmailModule,
    UploadsModule,
    CartsModule,
    OrdersModule,
    ReviewsModule,
    CouponsModule
  ],
  controllers: [ReviewsController],
  providers: [],
  //providers: [ ReviewsService],
  //exports: [ReviewsService],
  
})
export class AppModule {}
