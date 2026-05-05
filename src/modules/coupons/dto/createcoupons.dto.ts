import { IsString, IsNotEmpty, IsEnum, IsNumber, IsDateString, Min, IsOptional, IsBoolean } from 'class-validator';

export class CreateCouponsDto {
  @IsString()
  @IsNotEmpty()
  code: string;

  @IsEnum(['percentage', 'fixed'], { message: 'Type must be percentage or fixed' })
  type: string;

  @IsNumber()
  @Min(1)
  value: number;

  @IsDateString()
  expiryDate: string;

  @IsOptional()
  @IsNumber()
  usageLimit?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}