import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Max,
  Min,
} from 'class-validator';

export class CreateProductDto {
  @IsString()
  @Length(3, 50)
  @IsNotEmpty()
  sku!: string;

  @IsString()
  @IsNotEmpty()
  @Length(1, 200)
  name!: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsNotEmpty({ message: 'Price  must be required!' })
  @Min(0)
  @Max(99999999.99)
  @IsNumber({ maxDecimalPlaces: 2 })
  price!: number;
}
