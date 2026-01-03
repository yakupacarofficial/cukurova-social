import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePostDto } from './dto/create-post.dto';
import { MediaService } from '../media/media.service';

@Injectable()
export class PostService {
    constructor(
        private prisma: PrismaService,
        private mediaService: MediaService,
    ) { }

    async create(userId: string, dto: CreatePostDto, file?: Express.Multer.File) {
        // Create post first
        const post = await this.prisma.post.create({
            data: {
                content: dto.content,
                authorId: userId,
            },
        });

        // Upload image if provided
        let imageUrl: string | null = null;
        if (file) {
            imageUrl = await this.mediaService.uploadPostImage(userId, post.id, file);
            await this.prisma.post.update({
                where: { id: post.id },
                data: { imageUrl },
            });
        }

        return this.findOne(post.id, userId);
    }

    async findAll(userId: string, page = 1, limit = 20) {
        const skip = (page - 1) * limit;

        const [posts, total] = await Promise.all([
            this.prisma.post.findMany({
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    author: {
                        select: {
                            id: true,
                            name: true,
                            avatarUrl: true,
                            department: true,
                        },
                    },
                    _count: {
                        select: {
                            likes: true,
                            comments: true,
                        },
                    },
                    likes: {
                        where: { userId },
                        select: { id: true },
                    },
                },
            }),
            this.prisma.post.count(),
        ]);

        // Transform posts to include isLiked flag
        const transformedPosts = posts.map((post) => ({
            ...post,
            isLiked: post.likes.length > 0,
            likes: undefined, // Remove likes array from response
            likesCount: post._count.likes,
            commentsCount: post._count.comments,
            _count: undefined,
        }));

        return {
            data: transformedPosts,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    async findOne(postId: string, userId: string) {
        const post = await this.prisma.post.findUnique({
            where: { id: postId },
            include: {
                author: {
                    select: {
                        id: true,
                        name: true,
                        avatarUrl: true,
                        department: true,
                    },
                },
                _count: {
                    select: {
                        likes: true,
                        comments: true,
                    },
                },
                likes: {
                    where: { userId },
                    select: { id: true },
                },
            },
        });

        if (!post) {
            throw new NotFoundException('Gönderi bulunamadı.');
        }

        return {
            ...post,
            isLiked: post.likes.length > 0,
            likes: undefined,
            likesCount: post._count.likes,
            commentsCount: post._count.comments,
            _count: undefined,
        };
    }

    async findByUser(
        targetUserId: string,
        currentUserId: string,
        page = 1,
        limit = 20,
    ) {
        const skip = (page - 1) * limit;

        const [posts, total] = await Promise.all([
            this.prisma.post.findMany({
                where: { authorId: targetUserId },
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    author: {
                        select: {
                            id: true,
                            name: true,
                            avatarUrl: true,
                            department: true,
                        },
                    },
                    _count: {
                        select: {
                            likes: true,
                            comments: true,
                        },
                    },
                    likes: {
                        where: { userId: currentUserId },
                        select: { id: true },
                    },
                },
            }),
            this.prisma.post.count({ where: { authorId: targetUserId } }),
        ]);

        const transformedPosts = posts.map((post) => ({
            ...post,
            isLiked: post.likes.length > 0,
            likes: undefined,
            likesCount: post._count.likes,
            commentsCount: post._count.comments,
            _count: undefined,
        }));

        return {
            data: transformedPosts,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    async delete(postId: string, userId: string) {
        const post = await this.prisma.post.findUnique({
            where: { id: postId },
        });

        if (!post) {
            throw new NotFoundException('Gönderi bulunamadı.');
        }

        if (post.authorId !== userId) {
            throw new ForbiddenException('Bu gönderiyi silme yetkiniz yok.');
        }

        // Delete image if exists
        if (post.imageUrl) {
            await this.mediaService.deletePostImage(userId, postId);
        }

        await this.prisma.post.delete({
            where: { id: postId },
        });

        return { message: 'Gönderi silindi.' };
    }
}
