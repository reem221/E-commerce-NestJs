import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Review } from "./schemas/review.schema";
import { Product } from "../products/schemas/product.schema";
import { Model, Types } from "mongoose";

@Injectable()
export class ReviewsService {
  constructor(
    @InjectModel(Review.name) private reviewModel: Model<Review>,
    @InjectModel(Product.name) private productModel: Model<Product>,
  ) {}

  async create(userId: string, createReviewDto: any) {
    const { product, ratings, comment } = createReviewDto;

    const existReview = await this.reviewModel.findOne({ user: userId, product });
    if (existReview) {
      throw new BadRequestException('You already reviewed this product');
    }

    const review = await this.reviewModel.create({
      user: new Types.ObjectId(userId),
      product: new Types.ObjectId(product),
      ratings,
      comment,
    });

    await this.calcAverageRatings(product);

    return review;
  }

  async findAllByProduct(productId: string) {
    return this.reviewModel.find({ 
      product: new Types.ObjectId(productId)
     })
      .populate('user', 'name profileImg') 
      .sort('-createdAt');
  }

  async remove(id: string, userId: string) {
    const review = await this.reviewModel.findById(id);
    if (!review) throw new NotFoundException('Review not found');

    if (review.user.toString() !== userId) {
      throw new ForbiddenException('You are not allowed to delete this review');
    }

    await review.deleteOne();
    
    await this.calcAverageRatings(review.product.toString());
    
    return { message: 'Review deleted successfully' };
  }

  private async calcAverageRatings(productId: string) {
    const result = await this.reviewModel.aggregate([
      { $match: { product: new Types.ObjectId(productId) } },
      {
        $group: {
          _id: '$product',
          avgRating: { $avg: '$ratings' },
          ratingsQuantity: { $sum: 1 },
        },
      },
    ]);

    if (result.length > 0) {
      await this.productModel.findByIdAndUpdate(productId, {
        ratingsAverage: result[0].avgRating,
        ratingsQuantity: result[0].ratingsQuantity,
      });
    } else {
      await this.productModel.findByIdAndUpdate(productId, {
        ratingsAverage: 0,
        ratingsQuantity: 0,
      });
    }
  }
}