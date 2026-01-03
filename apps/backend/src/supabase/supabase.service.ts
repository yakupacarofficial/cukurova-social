import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService implements OnModuleInit {
    private supabase: SupabaseClient;
    private supabaseAdmin: SupabaseClient;

    constructor(private configService: ConfigService) { }

    onModuleInit() {
        const supabaseUrl = this.configService.get<string>('SUPABASE_URL');
        const supabaseAnonKey = this.configService.get<string>('SUPABASE_ANON_KEY');
        const supabaseServiceRoleKey = this.configService.get<string>(
            'SUPABASE_SERVICE_ROLE_KEY',
        );

        if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceRoleKey) {
            throw new Error('Missing Supabase configuration');
        }

        this.supabase = createClient(supabaseUrl, supabaseAnonKey);
        this.supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey, {
            auth: {
                autoRefreshToken: false,
                persistSession: false,
            },
        });
    }

    getClient(): SupabaseClient {
        return this.supabase;
    }

    getAdminClient(): SupabaseClient {
        return this.supabaseAdmin;
    }

    async verifyToken(token: string) {
        const {
            data: { user },
            error,
        } = await this.supabase.auth.getUser(token);
        if (error || !user) {
            return null;
        }
        return user;
    }

    async uploadFile(
        bucket: string,
        path: string,
        file: Buffer,
        contentType: string,
    ) {
        const { data, error } = await this.supabaseAdmin.storage
            .from(bucket)
            .upload(path, file, {
                contentType,
                upsert: true,
            });

        if (error) {
            throw error;
        }

        const {
            data: { publicUrl },
        } = this.supabaseAdmin.storage.from(bucket).getPublicUrl(path);

        return { path: data.path, publicUrl };
    }

    async deleteFile(bucket: string, path: string) {
        const { error } = await this.supabaseAdmin.storage.from(bucket).remove([path]);
        if (error) {
            throw error;
        }
    }
}
