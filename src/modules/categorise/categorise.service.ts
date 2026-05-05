import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { Category, CategoryDocument } from './schemas/category.schema';
import { CreateCategoryDto } from './dto/creatCategory.dto';
import { updateCategoryDto } from './dto/updateCategory.dto';
import slugify from 'slugify';

@Injectable()
export class categoriesService {
  constructor(
    @InjectModel(Category.name)
    private readonly categoryModel: Model<CategoryDocument>,
  ) {}

  async createCategory(dto: CreateCategoryDto, imagePath: string): Promise<CategoryDocument> {
    const slug = slugify(dto.name, { lower: true, strict: true });

    // check slug uniqueness
    const existingCategory = await this.categoryModel.findOne({ slug });
    if (existingCategory) {
      throw new BadRequestException('Category already exists');
    }

    // validate parent
    let parentId: Types.ObjectId | null = null;
    if (dto.parent) {
      if (!Types.ObjectId.isValid(dto.parent)) {
        throw new BadRequestException('Invalid parent id');
      }
      parentId = new Types.ObjectId(dto.parent);

      const parentExists = await this.categoryModel.findOne({
        _id: parentId,
        isDeleted: false,
       });

      if (!parentExists) {
        throw new NotFoundException('Parent category not found');
      }
    }

    return this.categoryModel.create({
      name: dto.name,
      slug,
      parent: parentId,
      image: [imagePath],
    });
  }

  async findCategories(): Promise<any[]> {
    return this.categoryModel.aggregate([
      {
        $match: {
          isDeleted: false,
          parent: null,
        },
      },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: 'parent',
          as: 'children',
          pipeline: [{ $match: { isDeleted: false } }],
        },
      },
    ]);
  }

  async findCategoryById(id: string): Promise<CategoryDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid category id');
    }

    const category = await this.categoryModel.findOne({
      _id: id,
      isDeleted: false,
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async findCategoryBySlug(slug: string): Promise<CategoryDocument > {
    const category = await this.categoryModel.findOne({
      slug,
      isDeleted: false,
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async updateCategory(
    id: string,
    dto: updateCategoryDto,
  ): Promise<Category> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid category id');
    }

    const category = await this.findCategoryById(id);

    if (dto.name) {
      const newSlug = slugify(dto.name, {
        lower: true,
        strict: true,
      });

      const slugExists = await this.categoryModel.findOne({
        slug: newSlug,
        _id: { $ne: id },
      });

      if (slugExists) {
        throw new BadRequestException('Category name already exists');
      }

      category.name = dto.name;
      category.slug = newSlug;
    }

    if (dto.parent) {
      if (!Types.ObjectId.isValid(dto.parent)) {
      throw new BadRequestException('Invalid parent id');
    }

    if (dto.parent === id) {
      throw new BadRequestException('Category cannot be parent of itself');
    }

    const parentExists = await this.categoryModel.findOne({
      _id: new Types.ObjectId(dto.parent),
      isDeleted: false,
    });

    if (!parentExists) {
      throw new NotFoundException('Parent category not found');
    }

    category.parent = new Types.ObjectId(dto.parent);
}

    
    await category.save();
    return category;
  }

  async softDelete(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid category id');
    }

    const category = await this.findCategoryById(id);

    category.isDeleted = true;
    await category.save();
  }
}
