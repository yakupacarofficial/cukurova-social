import { IsString, MaxLength, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCommentDto {
    @ApiProperty({
        example: 'Harika bir paylaşım!',
        maxLength: 300,
    })
    @IsString()
    @MinLength(1, { message: 'Yorum içeriği boş olamaz.' })
    @MaxLength(300, { message: 'Yorum en fazla 300 karakter olabilir.' })
    content: string;
}
