import { Controller, Post, Body, Get, Param, UseGuards, Patch, Delete, HttpCode, HttpStatus, Query, UseInterceptors, UploadedFile, Req } from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { Product, ProductDocument } from './schemas/product.schema';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { UpdateProductDto } from './dto/update-product.dto';
import { diskStorage } from 'multer';
import { FileInterceptor } from '@nestjs/platform-express';
import { GetProductsQueryDto } from './dto/get-products-query.dto';

@Controller('products')
@UseGuards(JwtAuthGuard)
export class ProductsController {
    constructor(private readonly productsService: ProductsService) {}

    @Get()
    async findAllProduct(@Query() query: GetProductsQueryDto): Promise<ProductDocument[]> {
      return this.productsService.findProducts(query);
    }
  
    @Roles('ADMIN' , 'SELLER')
    @Get(':id')
    findProductById(@Param('id') id: string) : Promise<Product> {
        return this.productsService.findProductById(id);
    }
  
    @Get('slug/:slug')
    findProductBySlug(@Param('slug') slug: string) : Promise<Product> {
      return this.productsService.findProductBySlug(slug);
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
    create(
      @UploadedFile() file: Express.Multer.File,
      @Body() dto: CreateProductDto,
      @Req() req: any,
    ) {
      return this.productsService.create(dto, file?.filename, req.user.userId);
    }

    @Roles('ADMIN' , 'SELLER')
    @UseGuards(RolesGuard)
    @Patch(':id')
    updateProduct(@Param('id') id: string, @Body() dto: UpdateProductDto): Promise<Product> {
      return this.productsService.updateProduct(id, dto);
    }
    
    @Roles('ADMIN', 'SELLER')
    @UseGuards(RolesGuard)
    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    deleteProduct(@Param('id') id: string, @Req() req): Promise<void> {
      return this.productsService.softDelete(id, req.user.role, req.user.userId);
    }

    // PRODUCTS WITH FINAL PRICE
    @Get('analytics/final-price')
    getFinalPrice() {
      return this.productsService.getProductsWithFinalPrice();
    }

    // MOST POPULAR PRODUCTS
    @Roles('ADMIN')
    @Get('analytics/popular')
    getPopular() {
      return this.productsService.getPopularProducts();
    }

    // STATS
    @Roles('ADMIN', 'SELLER')
    @Get('analytics/stats')
    getStats() {
      return this.productsService.getStats();
    }
}