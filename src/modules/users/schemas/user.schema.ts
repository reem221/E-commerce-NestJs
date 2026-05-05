import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN',
  SELLER = 'SELLER',
}

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true })
  name: string;

  @Prop({
    required: true,
    unique: true,
    lowercase: true,
    index: true,
  }) 
  email: string;

  @Prop({ required: true })
  password: string;

  @Prop({
    type: String,
    enum: UserRole,
    default: UserRole.USER,
  })
  role: UserRole;

  @Prop()
  profileImg: string;

  @Prop({ default: true })
  active: boolean;

  @Prop({ type: String }) 
  passwordResetCode?: string;

  @Prop({ type: Date }) 
  passwordResetExpires?: Date;

  @Prop({ type: Boolean, default: false }) 
  passwordResetVerified?: boolean;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Product' }] })
  wishlist: Types.ObjectId[];

  @Prop({ type: Boolean, default: false })
  isDeleted: boolean; 
}

export type UserDocument = HydratedDocument<User>;
export const UserSchema = SchemaFactory.createForClass(User);
