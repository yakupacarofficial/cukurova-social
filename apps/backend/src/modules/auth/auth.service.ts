import {
    Injectable,
    BadRequestException,
    UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { SupabaseService } from '../../supabase/supabase.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
    private readonly allowedDomain: string;

    constructor(
        private prisma: PrismaService,
        private supabase: SupabaseService,
        private configService: ConfigService,
    ) {
        this.allowedDomain =
            this.configService.get<string>('ALLOWED_EMAIL_DOMAIN') || 'ogr.cu.edu.tr';
    }

    private validateEmailDomain(email: string): boolean {
        const domain = email.split('@')[1];
        return domain === this.allowedDomain;
    }

    async register(dto: RegisterDto) {
        // Validate email domain
        if (!this.validateEmailDomain(dto.email)) {
            throw new BadRequestException(
                `Sadece @${this.allowedDomain} uzantılı e-postalar kabul edilmektedir.`,
            );
        }

        try {
            // Check if user already exists in database
            const existingUser = await this.prisma.user.findUnique({
                where: { email: dto.email },
            });

            if (existingUser) {
                throw new BadRequestException('Bu e-posta adresi zaten kayıtlı.');
            }

            // Create user in Supabase Auth
            const { data: authData, error: authError } = await this.supabase
                .getAdminClient()
                .auth.admin.createUser({
                    email: dto.email,
                    password: dto.password,
                    email_confirm: false,
                });

            if (authError) {
                console.error('Supabase auth error:', authError);
                throw new BadRequestException(authError.message);
            }

            // Create user in database
            const user = await this.prisma.user.create({
                data: {
                    id: authData.user.id,
                    email: dto.email,
                    name: dto.name || null,
                    emailVerified: false,
                },
            });

            // Send verification email
            try {
                await this.supabase.getClient().auth.resend({
                    type: 'signup',
                    email: dto.email,
                });
            } catch (emailError) {
                console.error('Email resend error:', emailError);
                // Don't throw, user is already created
            }

            return {
                message:
                    'Kayıt başarılı! Lütfen e-posta adresinize gönderilen doğrulama bağlantısını tıklayın.',
                user: {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                },
            };
        } catch (err) {
            console.error('Register error:', err);
            throw err;
        }
    }

    async login(dto: LoginDto) {
        // Validate email domain (Bypass for test user)
        if (dto.email !== 'test@test.com' && !this.validateEmailDomain(dto.email)) {
            throw new BadRequestException(
                `Sadece @${this.allowedDomain} uzantılı e-postalar ile giriş yapılabilir.`,
            );
        }

        try {
            // Sign in with Supabase
            const { data, error } = await this.supabase
                .getClient()
                .auth.signInWithPassword({
                    email: dto.email,
                    password: dto.password,
                });

            if (error) {
                console.error('Supabase login error:', error);
                throw new UnauthorizedException('E-posta veya şifre hatalı.');
            }

            // Check if email is verified
            if (!data.user.email_confirmed_at) {
                throw new UnauthorizedException(
                    'E-posta adresinizi doğrulamanız gerekmektedir.',
                );
            }

            // Upsert user in database (create if not exists, update if exists)
            const user = await this.prisma.user.upsert({
                where: { id: data.user.id },
                update: { emailVerified: true },
                create: {
                    id: data.user.id,
                    email: dto.email,
                    emailVerified: true,
                },
            });

            return {
                user,
                session: {
                    accessToken: data.session.access_token,
                    refreshToken: data.session.refresh_token,
                    expiresAt: data.session.expires_at,
                },
            };
        } catch (err) {
            console.error('Login error:', err);
            throw err;
        }
    }

    async refreshToken(refreshToken: string) {
        const { data, error } = await this.supabase
            .getClient()
            .auth.refreshSession({ refresh_token: refreshToken });

        if (error) {
            throw new UnauthorizedException('Oturum yenilenemedi. Lütfen tekrar giriş yapın.');
        }

        return {
            accessToken: data.session?.access_token,
            refreshToken: data.session?.refresh_token,
            expiresAt: data.session?.expires_at,
        };
    }

    async logout(token: string) {
        await this.supabase.getClient().auth.admin.signOut(token);
        return { message: 'Çıkış başarılı.' };
    }

    async resendVerification(email: string) {
        if (!this.validateEmailDomain(email)) {
            throw new BadRequestException(
                `Sadece @${this.allowedDomain} uzantılı e-postalar kabul edilmektedir.`,
            );
        }

        const { error } = await this.supabase.getClient().auth.resend({
            type: 'signup',
            email,
        });

        if (error) {
            throw new BadRequestException('Doğrulama e-postası gönderilemedi.');
        }

        return { message: 'Doğrulama e-postası tekrar gönderildi.' };
    }

    async getCurrentUser(userId: string) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            throw new UnauthorizedException('Kullanıcı bulunamadı.');
        }

        return user;
    }
}
