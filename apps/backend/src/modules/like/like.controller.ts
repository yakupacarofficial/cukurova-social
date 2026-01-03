import { Controller, Post, Delete, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { LikeService } from './like.service';
import { AuthGuard } from '../auth/guards/auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Like')
@Controller('posts/:postId/likes')
@UseGuards(AuthGuard)
@ApiBearerAuth()
export class LikeController {
    constructor(private likeService: LikeService) { }

    @Post()
    @ApiOperation({ summary: 'Gönderiyi beğen' })
    async like(
        @Param('postId') postId: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.likeService.like(userId, postId);
    }

    @Delete()
    @ApiOperation({ summary: 'Beğeniyi kaldır' })
    async unlike(
        @Param('postId') postId: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.likeService.unlike(userId, postId);
    }

    @Post('toggle')
    @ApiOperation({ summary: 'Beğen/Beğenme toggle' })
    async toggle(
        @Param('postId') postId: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.likeService.toggle(userId, postId);
    }
}
