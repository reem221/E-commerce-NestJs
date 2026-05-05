import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Brand, BrandDocument } from './schemas/brand.schema';
import { Model, Types } from 'mongoose';
import slugify from 'slugify';
import { CreateBrandDto } from './dto/creatBrand.dto';
import { UpdateBrandDto } from './dto/updateBrand.dto';

@Injectable()
export class BrandsService {
  constructor(
    @InjectModel(Brand.name)
    private readonly brandModel: Model<BrandDocument>,
  ) {}

  async createBrand(dto: CreateBrandDto, imagePath: string, userId: string): Promise<BrandDocument> {
    const slug = slugify(dto.name, { lower: true, strict: true });
    
    // check slug uniqueness
    const existingBrand = await this.brandModel.findOne({
      slug,
      isDeleted: false,
    });
    if (existingBrand) {
      throw new BadRequestException('Brand already exists');
    }
    
    return this.brandModel.create({
      name: dto.name,
      slug,
      image: [imagePath],
      createdBy: userId,
    });
  }
    
  async findBrands(): Promise<Brand[]> {
    return this.brandModel.find({ isDeleted: false }).exec();
  }
    
  async findBrandById(id: string): Promise<BrandDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid brand id');
    }
    
    const brand = await this.brandModel.findOne({
      _id: id,
      isDeleted: false,
    });
    
    if (!brand) {
      throw new NotFoundException('Brand not found');
    }
    
    return brand;
  }
    
  async findBrandBySlug(slug: string): Promise<BrandDocument> {
    const brand = await this.brandModel.findOne({
      slug,
      isDeleted: false,
    });
    
    if (!brand) {
      throw new NotFoundException('Brand not found');
    }
    
    return brand;
  }
    
  async updateBrand(
    userRole: string,
    userId: string,
    id: string,
    dto: UpdateBrandDto,
  ): Promise<BrandDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid brand id');
    }
    
    const brand = await this.findBrandById(id);

    if (userRole !== 'ADMIN' && brand.createdBy.toString() !== userId) {
      throw new ForbiddenException('You do not have permission to update this brand');
    }
    
    if (dto.name) {
      const newSlug = slugify(dto.name, {
        lower: true,
        strict: true,
      });
    
      const slugExists = await this.brandModel.findOne({
        slug: newSlug,
        _id: { $ne: id },
      });
    
      if (slugExists) {
        throw new BadRequestException('Brand name already exists');
      }
    
      brand.name = dto.name;
      brand.slug = newSlug;
    }
        
    await brand.save();
    return brand;
  }
    
  async softDelete(id: string, userRole: string, userId: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid brand id');
    }
    
    const brand = await this.findBrandById(id);
    
    if (userRole !== 'ADMIN' && brand.createdBy.toString() !== userId) {
      throw new ForbiddenException('You do not have permission to delete this brand');
    }
    
    brand.isDeleted = true;
    await brand.save();
  }
}
