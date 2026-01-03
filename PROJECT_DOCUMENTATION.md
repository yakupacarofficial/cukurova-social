
# Çukurova Social - Proje Dokümantasyonu

## Proje Hakkında
Çukurova Social, Çukurova Üniversitesi öğrencileri için geliştirilen, modern ve gerçek zamanlı özelliklere sahip bir sosyal medya platformudur. Proje, ölçeklenebilirlik ve performans gözetilerek **Nx Monorepo** yapısı üzerinde inşa edilmiştir.

## Teknoloji Yığını (Tech Stack)

### Backend
- **Framework:** NestJS (Node.js)
- **Veritabanı:** PostgreSQL (Supabase üzerinden barındırılmaktadır)
- **ORM:** Prisma
- **Real-time:** Socket.io (WebSocketGateway)
- **Authentication:** Supabase Auth (JWT)
- **Storage:** Supabase Storage (Avatar ve medya yüklemeleri için)

### Frontend
- **Framework:** Next.js 14 (App Router)
- **Dil:** TypeScript
- **Styling:** Tailwind CSS + CSS Modules
- **State Management:** Zustand
- **Real-time Client:** Socket.io Client
- **UI Components:** Özel tasarım (Radix UI tabanlı bileşenler kullanılabilir)

---

## Gerçekleştirilen Özellikler ve Modüller

### 1. Kimlik Doğrulama (Authentication)
- **Kayıt ve Giriş:** `@ogr.cu.edu.tr` e-posta doğrulaması ile kayıt sistemi.
- **Test Kullanıcısı:** Geliştirme sürecini hızlandırmak için `test@test.com` hesabı özel bypass kuralı ile sisteme entegre edilmiştir.
- **JWT Doğrulama:** Backend `AuthGuard`, Supabase JWT tokenlarını doğrular.

### 2. Sosyal Özellikler
- **Gönderiler (Posts):** Kullanıcılar metin ve resim içeren gönderiler oluşturabilir.
- **Yorumlar (Comments):** Gönderilere yorum yapılabilir. Optimistik UI güncellemeleri ile yorumlar anında ekranda belirir.
- **Beğeni (Likes):** Gönderiler beğenilebilir.

### 3. Kullanıcı Arayüzü (UI/UX)
- **Tema:** Çukurova Üniversitesi renk paletine (Yeşil/Siyah) uygun, modern "Dark Mode" arayüzü.
- **Glassmorphism:** Kartlar ve panellerde yarı saydam, bulanık arka plan efektleri.
- **Mobil Uyumluluk:** Responsive tasarım.

### 4. Gerçek Zamanlı Sohbet (Real-time Chat)
- **Kullanıcı Listesi:** Sağ kenar çubuğunda (Right Sidebar) kayıtlı kullanıcılar listelenir.
- **Online Durumu:** Kullanıcılar giriş yaptığında yanlarında yeşil nokta ile "Çevrimiçi" durumu gösterilir. (WebSocket üzerinden anlık güncellenir).
- **Mesajlaşma:**
    - Kullanıcılar birbirine anlık mesaj gönderebilir.
    - Sohbet pencereleri sayfanın altında "pop-up" şeklinde açılır (Facebook/LinkedIn tarzı).
    - **Veritabanı Kaydı:** Mesajlar PostgreSQL veritabanında saklanır (`messages` tablosu). Sohbet penceresi açıldığında geçmiş mesajlar yüklenir.

---

## Veritabanı Şeması (Özet)

- **User:** Kullanıcı profili (Ad, Okul No/Departman, Avatar vb.)
- **Post:** Gönderi içeriği ve yazarı.
- **Comment:** Gönderi yorumları.
- **Like:** Beğeni ilişkileri.
- **Message:** (YENİ) Gönderici, Alıcı, İçerik ve Okundu bilgisi.

---

## Kurulum ve Çalıştırma

### Gereksinimler
- Node.js (v18+)
- Postgres Database (Supabase URL)

### Komutlar

1. **Gerekli Paketlerin Yüklenmesi:**
   ```bash
   npm install
   ```

2. **Veritabanı Senkronizasyonu:**
   ```bash
   npx prisma db push
   npx prisma generate
   ```

3. **Uygulamayı Başlatma (Development):**
   Backend ve Frontend aynı anda başlatılır:
   ```bash
   npm run dev
   ```
   Veya ayrı ayrı:
   - Backend: `apps/backend` klasöründe `npm run dev`
   - Frontend: `apps/frontend` klasöründe `npm run dev`

### Test Hesabı Bilgileri
- **Email:** `test@test.com`
- **Şifre:** `123123123`
- *Not: Bu hesap email domain kısıtlamasına takılmaz.*

---

## Yapılan Optimizasyonlar ve İyileştirmeler

1.  **Optimistic Updates:** Yorum yapma ve beğeni işlemlerinde sunucu yanıtı beklenmeden arayüz güncellenerek kullanıcıya "anında" tepki hissi verildi.
2.  **Socket.io Entegrasyonu:** Polling yerine WebSocket kullanılarak sunucu yükü azaltıldı ve gerçek zamanlı etkileşim sağlandı.
3.  **Global State (Zustand):** Auth, Chat ve Feed state'leri global store'larda tutularak prop-drilling önlendi.
4.  **Güvenlik:** API endpointleri `AuthGuard` ile korunuyor. Sohbet mesajlarında gönderici kimliği (senderId) token'dan alınarak kimlik sahteciliği önlendi.

---

## Sonraki Adımlar (Önerilen)
- **Bildirim Sistemi:** Mesaj geldiğinde veya gönderi beğenildiğinde bildirim çanı eklenebilir.
- **Medya Mesajları:** Sohbette resim/dosya gönderme özelliği.
- **Okundu Bilgisi:** Mesajların görüldüğüne dair (çift tik) özelliği `isRead` alanı kullanılarak arayüze yansıtılabilir.
