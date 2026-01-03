import {
    Controller,
    Get,
    Post,
    Delete,
    Body,
    Param,
    Query,
    UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { CommentService } from './comment.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { AuthGuard } from '../auth/guards/auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Comment')
@Controller('posts/:postId/comments')
@UseGuards(AuthGuard)
@ApiBearerAuth()
export class CommentController {
    constructor(private commentService: CommentService) { }

    @Post()
    @ApiOperation({ summary: 'Yorum ekle' })
    async create(
        @Param('postId') postId: string,
        @CurrentUser('id') userId: string,
        @Body() dto: CreateCommentDto,
    ) {
        return this.commentService.create(userId, postId, dto);
    }

    @Get()
    @ApiOperation({ summary: 'Gönderinin yorumları' })
    @ApiQuery({ name: 'page', required: false, type: Number })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    async findByPost(
        @Param('postId') postId: string,
        @Query('page') page?: number,
        @Query('limit') limit?: number,
    ) {
        return this.commentService.findByPost(postId, page || 1, limit || 20);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Yorum sil' })
    async delete(
        @Param('id') commentId: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.commentService.delete(commentId, userId);
    }
}
