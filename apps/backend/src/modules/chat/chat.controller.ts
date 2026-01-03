
import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ChatService } from './chat.service';
import { AuthGuard } from '../auth/guards/auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Chat')
@Controller('chat')
@UseGuards(AuthGuard)
@ApiBearerAuth()
export class ChatController {
    constructor(private chatService: ChatService) { }

    @Get('messages/:userId')
    @ApiOperation({ summary: 'Kullanıcı ile olan mesaj geçmişini getir' })
    async getMessages(
        @CurrentUser('id') currentUserId: string,
        @Param('userId') otherUserId: string,
    ) {
        return this.chatService.getMessages(currentUserId, otherUserId);
    }
}
