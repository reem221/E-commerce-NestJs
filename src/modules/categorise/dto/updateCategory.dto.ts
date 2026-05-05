import { IsMongoId, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class updateCategoryDto {
  @IsOptional()
  @IsString()
  name: string;
   
  @IsOptional()
  @IsString() 
  description?: string;
  
  @IsOptional()
  @IsMongoId()
  parent?: string;
}
