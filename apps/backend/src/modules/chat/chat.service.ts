
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ChatService {
    constructor(private prisma: PrismaService) { }

    async saveMessage(senderId: string, receiverId: string, content: string) {
        return this.prisma.message.create({
            data: {
                senderId,
                receiverId,
                content,
            },
        });
    }

    async getMessages(userId: string, otherUserId: string) {
        return this.prisma.message.findMany({
            where: {
                OR: [
                    { senderId: userId, receiverId: otherUserId },
                    { senderId: otherUserId, receiverId: userId },
                ],
            },
            orderBy: {
                createdAt: 'asc',
            },
        });
    }

    async markAsRead(messageIds: string[]) {
        if (messageIds.length === 0) return;

        await this.prisma.message.updateMany({
            where: {
                id: { in: messageIds },
            },
            data: {
                isRead: true,
            },
        });
    }
}
