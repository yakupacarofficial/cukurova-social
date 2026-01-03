import { IsEmail, IsString, MinLength, MaxLength, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
    @ApiProperty({ example: 'ogrenci@ogr.cu.edu.tr' })
    @IsEmail({}, { message: 'Geçerli bir e-posta adresi giriniz.' })
    email: string;

    @ApiProperty({ example: 'Güçlü Şifre123' })
    @IsString()
    @MinLength(8, { message: 'Şifre en az 8 karakter olmalıdır.' })
    @MaxLength(50, { message: 'Şifre en fazla 50 karakter olabilir.' })
    password: string;

    @ApiProperty({ example: 'Ahmet Yılmaz', required: false })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    name?: string;
}
