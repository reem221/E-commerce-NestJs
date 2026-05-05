import { BadRequestException, Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, Req, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { BrandsService } from './brands.service';
import { Brand } from './schemas/brand.schema';
import { Roles } from 'src/common/decorators/roles.decorator';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { CreateBrandDto } from './dto/creatBrand.dto';
import { UpdateBrandDto } from './dto/updateBrand.dto';
import { diskStorage } from 'multer';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '@nestjs/passport';

@Controller('brands')
@UseGuards(JwtAuthGuard)
export class BrandsController {
    constructor(private readonly brandsService: BrandsService) {}

    @Get()
    findAllBrands() : Promise<Brand[]> {
        return this.brandsService.findBrands();
    }
    
    @Get('slug/:slug')
    findBrandBySlug(@Param('slug') slug: string) : Promise<Brand> {
        return this.brandsService.findBrandBySlug(slug);
    }

    @Roles('ADMIN' , 'SELLER')
    @Get(':id')
    findBrandById(@Param('id') id: string) : Promise<Brand> {
        return this.brandsService.findBrandById(id);
    }
    
    @Roles('ADMIN' , 'SELLER')
    @UseGuards(AuthGuard('jwt'), RolesGuard)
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
    createBrand(
        @UploadedFile() file: Express.Multer.File,
        @Body() dto: CreateBrandDto,
        @Req() req: any
    ): Promise<Brand> {
        if (!file) throw new BadRequestException('Still nothing!');

        const userId = req.user.userId || req.user._id;

        return this.brandsService.createBrand(dto, file.filename, userId);
    }
    
    @Roles('ADMIN' , 'SELLER')
    @UseGuards(RolesGuard)
    @Patch(':id')
    updateBrand(@Param('id') id: string, @Body() dto: UpdateBrandDto, @Req() req): Promise<Brand> {
        return this.brandsService.updateBrand(req.user.role, req.user.userId, id, dto);
    }
    
    @Roles('ADMIN', 'SELLER')
    @UseGuards(RolesGuard)
    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    deleteBrand(@Param('id') id: string, @Req() req): Promise<void> {
        return this.brandsService.softDelete(id, req.user.role, req.user.userId);
    }
}
