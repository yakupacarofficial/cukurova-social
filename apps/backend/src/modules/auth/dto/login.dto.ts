import { IsEmail, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
    @ApiProperty({ example: 'ogrenci@ogr.cu.edu.tr' })
    @IsEmail({}, { message: 'Geçerli bir e-posta adresi giriniz.' })
    email: string;

    @ApiProperty({ example: 'Güçlü Şifre123' })
    @IsString()
    password: string;
}
