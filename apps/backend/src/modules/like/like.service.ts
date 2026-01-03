import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class LikeService {
    constructor(private prisma: PrismaService) { }

    async like(userId: string, postId: string) {
        // Check if post exists
        const post = await this.prisma.post.findUnique({
            where: { id: postId },
        });

        if (!post) {
            throw new NotFoundException('Gönderi bulunamadı.');
        }

        // Check if already liked
        const existingLike = await this.prisma.like.findUnique({
            where: {
                userId_postId: {
                    userId,
                    postId,
                },
            },
        });

        if (existingLike) {
            return { message: 'Gönderi zaten beğenilmiş.', liked: true };
        }

        await this.prisma.like.create({
            data: {
                userId,
                postId,
            },
        });

        const likesCount = await this.prisma.like.count({
            where: { postId },
        });

        return { message: 'Gönderi beğenildi.', liked: true, likesCount };
    }

    async unlike(userId: string, postId: string) {
        // Check if post exists
        const post = await this.prisma.post.findUnique({
            where: { id: postId },
        });

        if (!post) {
            throw new NotFoundException('Gönderi bulunamadı.');
        }

        // Check if liked
        const existingLike = await this.prisma.like.findUnique({
            where: {
                userId_postId: {
                    userId,
                    postId,
                },
            },
        });

        if (!existingLike) {
            return { message: 'Gönderi zaten beğenilmemiş.', liked: false };
        }

        await this.prisma.like.delete({
            where: {
                userId_postId: {
                    userId,
                    postId,
                },
            },
        });

        const likesCount = await this.prisma.like.count({
            where: { postId },
        });

        return { message: 'Beğeni kaldırıldı.', liked: false, likesCount };
    }

    async toggle(userId: string, postId: string) {
        const existingLike = await this.prisma.like.findUnique({
            where: {
                userId_postId: {
                    userId,
                    postId,
                },
            },
        });

        if (existingLike) {
            return this.unlike(userId, postId);
        }

        return this.like(userId, postId);
    }
}
