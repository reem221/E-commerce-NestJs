import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

@Schema({ timestamps: true })
export class CartItem {

  _id?: Types.ObjectId;

  @Prop({required: true, trim: true})
  color: string;

  @Prop({})
  price: number;

  @Prop({default: 1})
  quantity: number;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Product',
    required: true,
  })
  product:Types.ObjectId;
}

@Schema({ timestamps: true })
export class Cart {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  user: Types.ObjectId;

  @Prop({ type: [CartItem] })
  cartItems: CartItem[];

  @Prop({ default: 0 })
  totalCartPrice: number;

  @Prop()
  totalPriceAfterDiscount?: number;

  @Prop({ type: Types.ObjectId, ref: 'Coupon' })
  coupon?: Types.ObjectId;
}

export type CartDocument = HydratedDocument<Cart>;
export const CartSchema = SchemaFactory.createForClass(Cart);