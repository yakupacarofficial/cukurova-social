import { Module } from '@nestjs/common';
import { PostService } from './post.service';
import { PostController } from './post.controller';
import { MediaModule } from '../media/media.module';

@Module({
    imports: [MediaModule],
    controllers: [PostController],
    providers: [PostService],
    exports: [PostService],
})
export class PostModule { }
