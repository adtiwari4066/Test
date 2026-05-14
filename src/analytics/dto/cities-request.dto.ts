import { IsArray, IsString, ArrayNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CitiesRequestDto {
  @ApiProperty({
    example: ['London', 'New York', 'Tokyo'],
    description: 'Array of city names',
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  cities: string[];
}
