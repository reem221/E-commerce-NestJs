import { IsString, IsNumber, IsOptional, IsMongoId, IsBoolean } from 'class-validator';

export class UpdateProductDto {
  @IsOptional()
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
 
  @IsOptional()
  @IsMongoId()
  category: string;

  @IsOptional()
  @IsMongoId()
  brand?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}