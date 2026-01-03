import {
    Controller,
    Get,
    Patch,
    Body,
    Param,
    UseGuards,
    UseInterceptors,
    UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { UserService } from './user.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { AuthGuard } from '../auth/guards/auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('User')
@Controller('users')
export class UserController {
    constructor(private userService: UserService) { }

    @Get()
    @UseGuards(AuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Tüm kullanıcıları listele' })
    async getUsers() {
        return this.userService.findAll();
    }

    @Get('me')
    @UseGuards(AuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Mevcut kullanıcı profili' })
    async getProfile(@CurrentUser('id') userId: string) {
        return this.userService.getProfile(userId);
    }

    @Patch('me')
    @UseGuards(AuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Profil güncelleme' })
    async updateProfile(
        @CurrentUser('id') userId: string,
        @Body() dto: UpdateUserDto,
    ) {
        return this.userService.updateProfile(userId, dto);
    }

    @Patch('me/avatar')
    @UseGuards(AuthGuard)
    @ApiBearerAuth()
    @ApiConsumes('multipart/form-data')
    @ApiOperation({ summary: 'Avatar güncelleme' })
    @UseInterceptors(FileInterceptor('avatar'))
    async updateAvatar(
        @CurrentUser('id') userId: string,
        @UploadedFile() file: Express.Multer.File,
    ) {
        return this.userService.updateAvatar(userId, file);
    }

    @Get(':id')
    @UseGuards(AuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Kullanıcı profili görüntüleme' })
    async getPublicProfile(@Param('id') userId: string) {
        return this.userService.getPublicProfile(userId);
    }
}
