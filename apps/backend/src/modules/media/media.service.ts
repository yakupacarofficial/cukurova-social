import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as sharp from 'sharp';
import { SupabaseService } from '../../supabase/supabase.service';

@Injectable()
export class MediaService {
    private readonly maxFileSizeMB: number;
    private readonly allowedMimeTypes = [
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/webp',
    ];

    constructor(
        private supabase: SupabaseService,
        private configService: ConfigService,
    ) {
        this.maxFileSizeMB = this.configService.get<number>('MAX_FILE_SIZE_MB') || 5;
    }

    private validateFile(file: Express.Multer.File) {
        // Check file exists
        if (!file) {
            throw new BadRequestException('Dosya yüklenmedi.');
        }

        // Check file size
        const maxBytes = this.maxFileSizeMB * 1024 * 1024;
        if (file.size > maxBytes) {
            throw new BadRequestException(
                `Dosya boyutu ${this.maxFileSizeMB}MB'dan büyük olamaz.`,
            );
        }

        // Check mime type
        if (!this.allowedMimeTypes.includes(file.mimetype)) {
            throw new BadRequestException(
                'Sadece JPEG, PNG, GIF ve WebP formatları desteklenmektedir.',
            );
        }
    }

    private async processImage(
        buffer: Buffer,
        options: { width?: number; height?: number; quality?: number } = {},
    ): Promise<Buffer> {
        const { width = 1200, quality = 80 } = options;

        return sharp(buffer)
            .resize(width, undefined, {
                withoutEnlargement: true,
                fit: 'inside',
            })
            .webp({ quality })
            .toBuffer();
    }

    async uploadAvatar(userId: string, file: Express.Multer.File): Promise<string> {
        this.validateFile(file);

        // Process avatar (square crop, smaller size)
        const processedBuffer = await sharp(file.buffer)
            .resize(400, 400, {
                fit: 'cover',
                position: 'center',
            })
            .webp({ quality: 85 })
            .toBuffer();

        const fileName = `avatars/${userId}/avatar.webp`;
        const { publicUrl } = await this.supabase.uploadFile(
            'media',
            fileName,
            processedBuffer,
            'image/webp',
        );

        return publicUrl;
    }

    async uploadPostImage(
        userId: string,
        postId: string,
        file: Express.Multer.File,
    ): Promise<string> {
        this.validateFile(file);

        // Process post image
        const processedBuffer = await this.processImage(file.buffer, {
            width: 1200,
            quality: 80,
        });

        const fileName = `posts/${userId}/${postId}/image.webp`;
        const { publicUrl } = await this.supabase.uploadFile(
            'media',
            fileName,
            processedBuffer,
            'image/webp',
        );

        return publicUrl;
    }

    async deletePostImage(userId: string, postId: string): Promise<void> {
        const fileName = `posts/${userId}/${postId}/image.webp`;
        await this.supabase.deleteFile('media', fileName);
    }
}
