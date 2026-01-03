import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { MediaService } from '../media/media.service';

@Injectable()
export class UserService {
    constructor(
        private prisma: PrismaService,
        private mediaService: MediaService,
    ) { }

    async getProfile(userId: string) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                email: true,
                name: true,
                department: true,
                avatarUrl: true,
                createdAt: true,
                _count: {
                    select: {
                        posts: true,
                    },
                },
            },
        });

        if (!user) {
            throw new NotFoundException('Kullanıcı bulunamadı.');
        }

        return user;
    }

    async updateProfile(userId: string, dto: UpdateUserDto) {
        const user = await this.prisma.user.update({
            where: { id: userId },
            data: {
                name: dto.name,
                department: dto.department,
            },
            select: {
                id: true,
                email: true,
                name: true,
                department: true,
                avatarUrl: true,
                createdAt: true,
            },
        });

        return user;
    }

    async updateAvatar(userId: string, file: Express.Multer.File) {
        // Upload avatar using media service
        const avatarUrl = await this.mediaService.uploadAvatar(userId, file);

        // Update user avatar URL
        const user = await this.prisma.user.update({
            where: { id: userId },
            data: { avatarUrl },
            select: {
                id: true,
                email: true,
                name: true,
                department: true,
                avatarUrl: true,
                createdAt: true,
            },
        });

        return user;
    }

    async getPublicProfile(userId: string) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                name: true,
                department: true,
                avatarUrl: true,
                createdAt: true,
                _count: {
                    select: {
                        posts: true,
                    },
                },
            },
        });

        if (!user) {
            throw new NotFoundException('Kullanıcı bulunamadı.');
        }

        return user;
    }
    async findAll() {
        return this.prisma.user.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                department: true,
                avatarUrl: true,
                createdAt: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }
}
