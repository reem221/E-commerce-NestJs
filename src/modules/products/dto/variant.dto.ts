import { IsString, IsNumber, IsOptional } from 'class-validator';

export class VariantDto {
  @IsString()
  color: string;

  @IsOptional()
  @IsString()
  size: string;

  @IsNumber()
  stock: number;
}