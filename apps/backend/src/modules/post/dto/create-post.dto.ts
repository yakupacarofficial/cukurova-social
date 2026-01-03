import { IsString, MaxLength, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePostDto {
    @ApiProperty({
        example: 'Bugün harika bir gün! ☀️',
        maxLength: 500,
    })
    @IsString()
    @MinLength(1, { message: 'Gönderi içeriği boş olamaz.' })
    @MaxLength(500, { message: 'Gönderi en fazla 500 karakter olabilir.' })
    content: string;
}
