import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { Category} from './schemas/category.schema';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { CreateCategoryDto } from './dto/creatCategory.dto';
import { updateCategoryDto } from './dto/updateCategory.dto';
import { categoriesService } from './categorise.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';

@Controller('categorise')
@UseGuards(JwtAuthGuard)
export class CategoriseController {
    constructor(private readonly categoriseService: categoriesService) {}

    @Get()
    findAllCategories() : Promise<Category[]> {
        return this.categoriseService.findCategories();
    }

    @Roles('ADMIN' , 'SELLER')
    @Get(':id')
    findCategoryById(@Param('id') id: string) : Promise<Category> {
        return this.categoriseService.findCategoryById(id);
    }

    @Get('slug/:slug')
    findCategoryBySlug(@Param('slug') slug: string) : Promise<Category> {
        return this.categoriseService.findCategoryBySlug(slug);
    }

    @Roles('ADMIN' , 'SELLER')
    @UseGuards(RolesGuard)
    @Post()
    @UseInterceptors(FileInterceptor('image', {
          storage: diskStorage({
            destination: './uploads',
            filename: (req, file, cb) => {
              const name = Date.now() + '-' + file.originalname;
              cb(null, name);
            }
          })
        }))
    createCategory(@UploadedFile() file: Express.Multer.File,@Body() dto: CreateCategoryDto): Promise<Category> {
        return this.categoriseService.createCategory(dto, file?.filename);
    }

    @Roles('ADMIN' , 'SELLER')
    @UseGuards(RolesGuard)
    @Patch(':id')
    updateCategory(@Param('id') id: string, @Body() dto: updateCategoryDto): Promise<Category> {
        return this.categoriseService.updateCategory(id, dto);
    }

    @Roles('ADMIN')
    @UseGuards(RolesGuard)
    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    deleteCategory(@Param('id') id: string): Promise<void> {
        return this.categoriseService.softDelete(id);
    }
}
