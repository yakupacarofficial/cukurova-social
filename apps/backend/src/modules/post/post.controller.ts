import {
    Controller,
    Get,
    Post,
    Delete,
    Body,
    Param,
    Query,
    UseGuards,
    UseInterceptors,
    UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
    ApiTags,
    ApiOperation,
    ApiBearerAuth,
    ApiConsumes,
    ApiQuery,
} from '@nestjs/swagger';
import { PostService } from './post.service';
import { CreatePostDto } from './dto/create-post.dto';
import { AuthGuard } from '../auth/guards/auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Post')
@Controller('posts')
@UseGuards(AuthGuard)
@ApiBearerAuth()
export class PostController {
    constructor(private postService: PostService) { }

    @Post()
    @ApiConsumes('multipart/form-data')
    @ApiOperation({ summary: 'Yeni gönderi oluştur' })
    @UseInterceptors(FileInterceptor('image'))
    async create(
        @CurrentUser('id') userId: string,
        @Body() dto: CreatePostDto,
        @UploadedFile() file?: Express.Multer.File,
    ) {
        return this.postService.create(userId, dto, file);
    }

    @Get()
    @ApiOperation({ summary: 'Gönderi akışı (feed)' })
    @ApiQuery({ name: 'page', required: false, type: Number })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    async findAll(
        @CurrentUser('id') userId: string,
        @Query('page') page?: number,
        @Query('limit') limit?: number,
    ) {
        return this.postService.findAll(userId, page || 1, limit || 20);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Tek gönderi görüntüle' })
    async findOne(
        @Param('id') postId: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.postService.findOne(postId, userId);
    }

    @Get('user/:userId')
    @ApiOperation({ summary: 'Kullanıcının gönderileri' })
    @ApiQuery({ name: 'page', required: false, type: Number })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    async findByUser(
        @Param('userId') targetUserId: string,
        @CurrentUser('id') currentUserId: string,
        @Query('page') page?: number,
        @Query('limit') limit?: number,
    ) {
        return this.postService.findByUser(
            targetUserId,
            currentUserId,
            page || 1,
            limit || 20,
        );
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Gönderi sil' })
    async delete(
        @Param('id') postId: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.postService.delete(postId, userId);
    }
}
