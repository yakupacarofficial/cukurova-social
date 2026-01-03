import {
    Injectable,
    CanActivate,
    ExecutionContext,
    UnauthorizedException,
} from '@nestjs/common';
import { SupabaseService } from '../../../supabase/supabase.service';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class AuthGuard implements CanActivate {
    constructor(
        private supabase: SupabaseService,
        private prisma: PrismaService,
    ) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const authHeader = request.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new UnauthorizedException('Yetkilendirme başarısız.');
        }

        const token = authHeader.substring(7);
        const supabaseUser = await this.supabase.verifyToken(token);

        if (!supabaseUser) {
            throw new UnauthorizedException('Geçersiz veya süresi dolmuş token.');
        }

        // Check if email is verified
        if (!supabaseUser.email_confirmed_at) {
            throw new UnauthorizedException(
                'E-posta adresinizi doğrulamanız gerekmektedir.',
            );
        }

        // Get user from database
        const user = await this.prisma.user.findUnique({
            where: { id: supabaseUser.id },
        });

        if (!user) {
            throw new UnauthorizedException('Kullanıcı bulunamadı.');
        }

        // Attach user to request
        request.user = user;
        return true;
    }
}
