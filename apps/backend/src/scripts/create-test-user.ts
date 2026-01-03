
import { createClient } from '@supabase/supabase-js';
import { PrismaClient } from '@prisma/client';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing Supabase configuration');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);
const prisma = new PrismaClient();

async function createTestUser() {
    const email = 'test@test.com';
    const password = '123123123';
    const name = 'Test Kullanıcı';

    console.log(`Creating user: ${email}...`);

    try {
        // 1. Create user in Supabase Auth (auto-confirmed)
        const { data: authData, error: authError } = await supabase.auth.admin.createUser({
            email,
            password,
            email_confirm: true,
            user_metadata: { name }
        });

        if (authError) {
            console.error('Supabase error:', authError.message);
            return;
        }

        console.log('Supabase Auth user created:', authData.user.id);

        // 2. Create user in Postgres Database
        const user = await prisma.user.upsert({
            where: { email },
            update: {
                emailVerified: true,
                name
            },
            create: {
                id: authData.user.id,
                email,
                name,
                emailVerified: true
            }
        });

        console.log('Database user created/updated:', user);
        console.log('----------------------------------------');
        console.log('✅ SUCCESS! You can now login with:');
        console.log(`Email: ${email}`);
        console.log(`Password: ${password}`);

    } catch (error) {
        console.error('Error creating user:', error);
    } finally {
        await prisma.$disconnect();
    }
}

createTestUser();
