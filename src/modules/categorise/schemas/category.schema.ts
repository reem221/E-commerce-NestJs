import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Category {

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ trim: true, maxlength: 500 })
  description: string;

  @Prop({ required: true, unique: true, index: true })
  slug: string;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Category',
    default: null,
  })
  parent: Types.ObjectId | null;

  @Prop({ type: [String], default: [] })
  image: string[];

  @Prop({ default: false })
  isDeleted: boolean;

}

export type CategoryDocument = HydratedDocument<Category>;
export const CategorySchema = SchemaFactory.createForClass(Category);
