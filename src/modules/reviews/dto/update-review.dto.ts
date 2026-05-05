import { IsNotEmpty, IsString, IsNumber, Min, Max, IsMongoId, IsOptional } from 'class-validator';

export class UpdateReviewDto {
  @IsOptional()
  @IsNotEmpty({ message: 'Review comment is required' })
  @IsString()
  comment: string;

  @IsOptional()
  @IsNotEmpty({ message: 'Ratings value is required' })
  @IsNumber()
  @Min(1, { message: 'Min rating is 1.0' })
  @Max(5, { message: 'Max rating is 5.0' })
  ratings: number;

  @IsOptional()
  @IsNotEmpty({ message: 'Product ID is required' })
  @IsMongoId({ message: 'Invalid Product ID format' })
  product: string;
}