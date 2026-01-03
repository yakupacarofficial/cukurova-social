
import {
    WebSocketGateway,
    WebSocketServer,
    OnGatewayConnection,
    OnGatewayDisconnect,
    SubscribeMessage,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { SupabaseService } from '../../supabase/supabase.service';
import { Injectable } from '@nestjs/common';
import { ChatService } from './chat.service';

@WebSocketGateway({
    cors: {
        origin: '*', // In production, restrict this
    },
})
@Injectable()
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    // Track connected users: userId -> Set of socket IDs (a user might have multiple tabs)
    private connectedUsers = new Map<string, Set<string>>();

    constructor(
        private supabaseService: SupabaseService,
        private chatService: ChatService
    ) { }

    async handleConnection(client: Socket) {
        try {
            // Get token from auth header or query param
            const token = client.handshake.auth.token || client.handshake.query.token;

            if (!token) {
                client.disconnect();
                return;
            }

            const user = await this.supabaseService.verifyToken(token as string);

            if (!user) {
                client.disconnect();
                return;
            }

            // Store user connection
            const userId = user.id;
            if (!this.connectedUsers.has(userId)) {
                this.connectedUsers.set(userId, new Set());
                // Notify others that this user is now online
                this.server.emit('user_status', { userId, status: 'online' });
            }
            this.connectedUsers.get(userId)?.add(client.id);

            // Store userId in socket for disconnect handling
            client.data.userId = userId;

            console.log(`User connected: ${userId} (${client.id})`);

            // Send current online users to the newly connected user
            const onlineUserIds = Array.from(this.connectedUsers.keys());
            client.emit('initial_online_users', onlineUserIds);

        } catch (error) {
            console.error('Connection error:', error);
            client.disconnect();
        }
    }

    handleDisconnect(client: Socket) {
        const userId = client.data.userId;
        if (userId && this.connectedUsers.has(userId)) {
            const userSockets = this.connectedUsers.get(userId);
            if (userSockets) {
                userSockets.delete(client.id);

                if (userSockets.size === 0) {
                    this.connectedUsers.delete(userId);
                    // Notify others that this user is now offline
                    this.server.emit('user_status', { userId, status: 'offline' });
                    console.log(`User disconnected: ${userId}`);
                }
            }
        }
    }

    @SubscribeMessage('private_message')
    async handlePrivateMessage(client: Socket, payload: { to: string; content: string }) {
        const senderId = client.data.userId;
        const { to, content } = payload;

        if (!senderId || !to || !content) return;

        // Save to database
        const savedMessage = await this.chatService.saveMessage(senderId, to, content);

        const messageData = {
            id: savedMessage.id,
            from: senderId,
            content,
            timestamp: savedMessage.createdAt.toISOString(),
        };

        // Send to recipient
        this.sendToUser(to, 'private_message', messageData);

        // Send back to sender (for confirmation/optimistic update if needed, though frontend usually handles optimistic)
        // But if user has multiple tabs open, they need to see their own sent message on other tabs
        this.sendToUser(senderId, 'private_message', messageData);
    }

    // Helper to send message to specific user
    sendToUser(userId: string, event: string, data: any) {
        if (this.connectedUsers.has(userId)) {
            const socketIds = this.connectedUsers.get(userId);
            socketIds?.forEach(socketId => {
                this.server.to(socketId).emit(event, data);
            });
        }
    }
}
