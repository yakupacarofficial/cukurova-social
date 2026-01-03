import { IsString, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateUserDto {
    @ApiProperty({ example: 'Ahmet Yılmaz', required: false })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    name?: string;

    @ApiProperty({ example: 'Bilgisayar Mühendisliği', required: false })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    department?: string;
}
