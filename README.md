# ASCEND QUIZ

Website kuis interaktif untuk event ASCEND — *A Step Closer to Excellence and New Direction.*

## Teknologi
- React + Vite
- Supabase Database, Auth, dan Realtime
- React Router
- Vercel untuk deployment

## Menjalankan project
1. Install Node.js versi LTS.
2. Jalankan `npm install`.
3. Salin `.env.example` menjadi `.env.local`.
4. Isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` dari project Supabase.
5. Jalankan `npm run dev`.

## Database
Jalankan SQL pada `supabase/schema.sql` melalui Supabase SQL Editor. Buat akun admin melalui Supabase Authentication. Sebelum production, lengkapi policy RLS dan pindahkan operasi sensitif (validasi jawaban, penambahan skor, serta kontrol host) ke server-side function.

## Branch
- `main`: versi rilis stabil.
- `develop`: fondasi integrasi.
- `feature/auth-admin`: login admin.
- `feature/participant-join`: pendaftaran peserta dengan kode.
- `feature/quiz-gameplay`: timer, jawaban, dan perhitungan poin.
- `feature/leaderboard`: leaderboard real-time.
- `feature/host-dashboard`: kontrol sesi host.
- `feature/ui-responsive`: penyesuaian tampilan mobile dan tablet.

## Catatan pengembangan
Jumlah kuis yang direncanakan adalah 15 pertanyaan dengan durasi acara maksimal 25 menit. Uji beban untuk sekitar 270 peserta dan review keamanan Supabase wajib dilakukan sebelum hari acara.