import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import slugify from 'slugify';
import { Product, ProductDocument } from './schemas/product.schema';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name)
    private productModel: Model<ProductDocument>,
  ) {}

  async create(dto: CreateProductDto,imagePath: string, userId: string) {
    const product = await this.productModel.create({
      ...dto,
      slug: slugify(dto.title, { lower: true, strict: true }),
      image: [imagePath],
      createdBy: userId
    });

    return product;
  }

  async findProducts(query: any): Promise<ProductDocument[]> { 
    const page = +query.page || 1;
    const limit = +query.limit || 10;
    const skip = (page - 1) * limit;

    const filter: any = { isDeleted: false, isActive: true };

    if (query.keyword) {
      filter.$text = { $search: query.keyword };
    }

    if (query.minPrice || query.maxPrice) {
      filter.price = {};
      if (query.minPrice) filter.price.$gte = +query.minPrice;
      if (query.maxPrice) filter.price.$lte = +query.maxPrice;
    }

    return this.productModel.find(filter)
      .populate('category')
      .sort(query.keyword ? { score: { $meta: 'textScore' } } : { createdAt: -1 }) 
      .skip(skip)
      .limit(limit)
      .exec();
  }
  
  async findProductById(id: string): Promise<ProductDocument> {
     if (!Types.ObjectId.isValid(id)) {
        throw new BadRequestException('Invalid product id');
      }
  
     const product = await this.productModel.findOne({
        _id: id,
        isDeleted: false,
      });
  
      if (!product) {
        throw new NotFoundException('Product not found');
      }
  
      return product;
  }
  
  async findProductBySlug(slug: string): Promise<ProductDocument> {
    const product = await this.productModel.findOne({
      slug,
      isDeleted: false,
    });
  
    if (!product) {
      throw new NotFoundException('Product not found');
    }
  
    return product;
  }
  
  async updateProduct(id: string, dto: UpdateProductDto): Promise<ProductDocument> {
    const product = await this.findProductById(id);

    if (dto.title) {
      const newSlug = slugify(dto.title, { lower: true, strict: true });
      product.title = dto.title;
      product.slug = newSlug;
    }

    if (dto.price) product.price = dto.price;
    if (dto.category) product.category = new Types.ObjectId(dto.category) as any;
    if (dto.description) product.description = dto.description;
    if (dto.discount !== undefined) product.discount = dto.discount;
    if (dto.isActive !== undefined) product.isActive = dto.isActive;

    await product.save();
    return product;
  }

  async softDelete(id: string, userRole: string, userId: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid product id');
    }

    const product = await this.findProductById(id);

    if (userRole !== 'ADMIN' && product.createdBy.toString() !== userId) {
      throw new ForbiddenException('You do not have permission to delete this product');
    }

    product.isDeleted = true;
    await product.save();
  }

  async getProductsWithFinalPrice() {
    return this.productModel.aggregate([
      {
        $match: { isActive: true }
      },
      {
        $addFields: {
          finalPrice: {
            $subtract: [
              "$price",
              { $multiply: ["$price", { $divide: ["$discount", 100] }] }
            ]
          }
        }
      }
    ]);
  }

  async getPopularProducts() {
    return this.productModel.aggregate([
      {
        $unwind: {
          path: "$variants",
          preserveNullAndEmptyArrays: true
        } 
     },
     {
        $group: {
          _id: "$_id",
          title: { $first: "$title" },
          totalStock: { $sum: { $ifNull: ["$variants.stock", 0] } }
        }
      },
      {
        $sort: { totalStock: -1 }
      }
    ]);
  }

  async getStats() {
    return this.productModel.aggregate([
      {
        $group: {
          _id: null,
          avgPrice: { $avg: "$price" },
          maxPrice: { $max: "$price" },
          minPrice: { $min: "$price" },
          totalProducts: { $sum: 1 }
        }
      }
    ]);
  }
}