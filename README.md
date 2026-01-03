# Çukurova Social - Başlangıç Rehberi

Bu rehber projeyi başlatmak için gerekli adımları içerir.

## 1. Supabase Projesi Oluşturma

1. [supabase.com](https://supabase.com) adresinde yeni bir proje oluşturun
2. Proje URL ve API anahtarlarını kopyalayın
3. Storage bölümünden `media` adında public bir bucket oluşturun:

```sql
-- Supabase SQL Editor'da çalıştırın
INSERT INTO storage.buckets (id, name, public)
VALUES ('media', 'media', true);
```

## 2. Environment Dosyalarını Yapılandırma

**Backend (.env):**
```bash
cp apps/backend/.env.example apps/backend/.env
```

Aşağıdaki değerleri güncelleyin:
```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
DATABASE_URL=postgresql://postgres:password@db.your-project.supabase.co:5432/postgres
```

**Frontend (.env.local):**
```bash
cp apps/frontend/.env.example apps/frontend/.env.local
```

## 3. Bağımlılıkları Kurma

```bash
cd "c:\Users\yakup\Documents\Projects\Cukurova Social"
npm install
```

## 4. Veritabanı Migration

```bash
npm run db:generate
npm run db:migrate
```

## 5. Projeyi Başlatma

```bash
npm run dev
```

- Backend: http://localhost:3001
- API Docs: http://localhost:3001/api/docs
- Frontend: http://localhost:3000

## Notlar

- Kayıt için `@ogr.cu.edu.tr` uzantılı e-posta gereklidir
- Test için Supabase'de e-posta doğrulamasını geçici olarak kapatabilirsiniz
