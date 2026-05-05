import { Type } from 'class-transformer';
import { IsString, IsNumber, IsOptional, IsMongoId, IsArray, ValidateNested, IsBoolean } from 'class-validator';
import { VariantDto } from './variant.dto';

export class CreateProductDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsNumber()
  price: number;

  @IsOptional()
  @IsNumber()
  discount?: number;

  @IsMongoId()
  category: string;

  @IsOptional()
  @IsMongoId()
  brand?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => VariantDto)
  variants?: VariantDto[];

  @IsOptional()
  @IsArray()
  images?: string[];

  @IsOptional() 
  @IsBoolean()
  isActive?: boolean;
}