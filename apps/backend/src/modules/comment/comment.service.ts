import {
    Injectable,
    NotFoundException,
    ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';

@Injectable()
export class CommentService {
    constructor(private prisma: PrismaService) { }

    async create(userId: string, postId: string, dto: CreateCommentDto) {
        // Check if post exists
        const post = await this.prisma.post.findUnique({
            where: { id: postId },
        });

        if (!post) {
            throw new NotFoundException('Gönderi bulunamadı.');
        }

        const comment = await this.prisma.comment.create({
            data: {
                content: dto.content,
                authorId: userId,
                postId,
            },
            include: {
                author: {
                    select: {
                        id: true,
                        name: true,
                        avatarUrl: true,
                    },
                },
            },
        });

        return comment;
    }

    async findByPost(postId: string, page = 1, limit = 20) {
        const skip = (page - 1) * limit;

        // Check if post exists
        const post = await this.prisma.post.findUnique({
            where: { id: postId },
        });

        if (!post) {
            throw new NotFoundException('Gönderi bulunamadı.');
        }

        const [comments, total] = await Promise.all([
            this.prisma.comment.findMany({
                where: { postId },
                skip,
                take: limit,
                orderBy: { createdAt: 'asc' },
                include: {
                    author: {
                        select: {
                            id: true,
                            name: true,
                            avatarUrl: true,
                        },
                    },
                },
            }),
            this.prisma.comment.count({ where: { postId } }),
        ]);

        return {
            data: comments,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    async delete(commentId: string, userId: string) {
        const comment = await this.prisma.comment.findUnique({
            where: { id: commentId },
        });

        if (!comment) {
            throw new NotFoundException('Yorum bulunamadı.');
        }

        if (comment.authorId !== userId) {
            throw new ForbiddenException('Bu yorumu silme yetkiniz yok.');
        }

        await this.prisma.comment.delete({
            where: { id: commentId },
        });

        return { message: 'Yorum silindi.' };
    }
}
