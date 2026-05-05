import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CategoriseController } from './categorise.controller';
import { categoriesService } from './categorise.service';
import { Category, CategorySchema } from './schemas/category.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Category.name, schema: CategorySchema },
    ]),
  ],
  controllers: [CategoriseController],
  providers: [categoriesService],
  exports: [categoriesService], 
})
export class CategoriseModule {}