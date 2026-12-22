# Dokumentasi Fitur ASCEND QUIZ

## 1. Gambaran Umum

ASCEND QUIZ adalah platform kuis interaktif berbasis web untuk mendukung kompetisi individu dalam acara ASCEND (*A Step Closer to Excellence and New Direction*). Platform menghubungkan peserta dan panitia dalam satu sesi kuis, mulai dari proses bergabung, pengerjaan soal, perhitungan skor, hingga pengumuman peringkat.

Dokumen ini menjelaskan tujuan, aktor, alur penggunaan, kebutuhan fungsional, aturan bisnis, dan kebutuhan teknis setiap fitur. Dokumen juga membedakan fitur yang sudah memiliki implementasi awal dengan target pengembangan yang masih perlu diselesaikan.

### 1.1 Target penggunaan

- Mode kompetisi: individu.
- Jumlah soal: 15 pertanyaan.
- Target kapasitas perencanaan: sekitar 270 peserta dalam satu sesi.
- Durasi acara: maksimal sekitar 25 menit.
- Penilaian: ketepatan jawaban dan kecepatan menjawab.
- Pembaruan peringkat: realtime atau mendekati realtime.

Angka kapasitas dan durasi merupakan target perencanaan. Keduanya tetap harus divalidasi melalui uji beban dan simulasi sebelum acara berlangsung.

### 1.2 Teknologi

| Bagian | Teknologi | Tanggung jawab |
|---|---|---|
| Frontend | React | Antarmuka peserta dan admin |
| Development server dan bundler | Vite | Menjalankan dan membangun aplikasi |
| Backend platform dan database | Supabase | Penyimpanan data dan layanan backend |
| Authentication | Supabase Auth | Autentikasi admin |
| Realtime | Supabase Realtime | Mengirim perubahan data ke client |
| Routing | React Router | Navigasi antarhalaman |

## 2. Jenis Pengguna

### 2.1 Participant (peserta)

Peserta adalah pengguna yang mengikuti kompetisi. Peserta tidak perlu memiliki akun admin. Peserta masuk menggunakan kode sesi dan identitas yang ditentukan panitia.

Hak akses peserta:
- Bergabung ke sesi yang menerima peserta.
- Menunggu kuis dimulai.
- Melihat pertanyaan dan pilihan jawaban.
- Mengirim jawaban selama waktu masih tersedia.
- Melihat skor dan peringkat sesuai kebijakan tampilan yang ditentukan panitia.

Peserta tidak boleh:
- Membuat atau mengubah sesi.
- Mengakses dashboard admin.
- Membaca kunci jawaban sebelum kuis selesai.
- Mengubah skor atau jawaban peserta lain.
- Mengirim jawaban untuk peserta lain.

### 2.2 Admin/Host (panitia)

Admin atau host adalah pengguna yang memiliki akses untuk mengelola dan mengontrol sesi kuis.

Hak akses admin:
- Login dan logout.
- Membuat sesi kuis.
- Melihat kode dan status sesi.
- Melihat daftar peserta yang bergabung.
- Mengubah status sesi.
- Memulai dan mengakhiri sesi sesuai alur yang diterapkan.
- Memantau hasil dan leaderboard.

Akses admin wajib dilindungi oleh autentikasi dan pemeriksaan otorisasi di sisi server/database. Menyembunyikan tombol atau halaman pada frontend saja tidak cukup untuk mengamankan akses.

## 3. Fitur Participant

### 3.1 Join Quiz

**Tujuan**

Memungkinkan peserta masuk ke sesi kompetisi yang benar sebelum kuis dimulai.

**Alur penggunaan**

1. Peserta membuka halaman ASCEND QUIZ.
2. Peserta memasukkan kode sesi yang dibagikan panitia.
3. Peserta mengisi nama atau identitas peserta.
4. Aplikasi memvalidasi input dan mengirim permintaan bergabung.
5. Sistem memeriksa keberadaan sesi, status sesi, dan aturan pendaftaran.
6. Jika valid, data peserta disimpan dan peserta diarahkan ke halaman menunggu.
7. Jika tidak valid, aplikasi menampilkan pesan yang menjelaskan masalahnya.

**Input**
- Kode sesi.
- Nama/identitas peserta.

**Validasi**
- Kode sesi wajib diisi.
- Nama/identitas wajib diisi.
- Sesi harus ditemukan.
- Sesi harus berada pada status yang mengizinkan peserta bergabung, umumnya `waiting`.
- Aturan identitas ganda harus diterapkan agar satu orang tidak membuat banyak entri tanpa sengaja.
- Input harus dibatasi panjang dan karakternya untuk mencegah data tidak valid.

**Output**
- Status berhasil atau gagal bergabung.
- Identitas peserta dan sesi yang diikuti.
- Halaman menunggu sebelum kuis dimulai.

**Kondisi gagal yang perlu ditangani**
- Kode sesi tidak ditemukan.
- Sesi sudah dimulai atau selesai.
- Nama/identitas belum diisi.
- Peserta sudah terdaftar.
- Koneksi internet terputus.
- Server/database gagal memproses permintaan.

**Kriteria penerimaan**
- Peserta dengan kode sesi valid dapat bergabung ketika sesi masih menerima peserta.
- Peserta tidak dapat bergabung ke sesi yang sudah ditutup.
- Pesan kesalahan tampil dengan jelas.
- Data peserta tersimpan dan dapat dilihat oleh host.

**Status implementasi awal**

Branch `feature/participant-join` memiliki komponen dan service awal untuk mencari sesi waiting berdasarkan kode serta menyimpan peserta. Validasi identitas ganda, pengamanan permintaan, integrasi halaman, dan pengujian tetap perlu diperiksa.

### 3.2 Waiting Room

**Tujuan**

Menjadi halaman sementara setelah peserta berhasil bergabung, sebelum host memulai kuis.

**Informasi yang sebaiknya ditampilkan**
- Nama atau identitas peserta.
- Nama/kode sesi.
- Status sesi.
- Instruksi singkat untuk menunggu arahan panitia.

**Perilaku**
- Halaman memantau perubahan status sesi.
- Ketika status berubah menjadi active, peserta diarahkan ke halaman gameplay.
- Jika sesi dibatalkan atau berakhir sebelum dimulai, peserta menerima informasi yang sesuai.

**Catatan**

Waiting Room merupakan bagian dari alur produk yang perlu diintegrasikan. Pastikan mekanisme perpindahan halaman tidak hanya mengandalkan refresh manual.

### 3.3 Quiz Gameplay

**Tujuan**

Menyediakan antarmuka pengerjaan soal dan mengumpulkan jawaban peserta selama kompetisi berlangsung.

**Alur penggunaan**

1. Peserta masuk ke halaman gameplay setelah host memulai sesi.
2. Aplikasi mengambil pertanyaan yang boleh ditampilkan.
3. Pertanyaan, pilihan jawaban, nomor soal, dan timer ditampilkan.
4. Peserta memilih satu jawaban.
5. Jawaban dikirim ke backend.
6. Backend memvalidasi peserta, sesi, pertanyaan, waktu, dan status pengiriman.
7. Sistem menyimpan jawaban dan menghitung skor secara aman.
8. Peserta melanjutkan ke soal berikutnya.
9. Setelah seluruh soal selesai atau waktu sesi habis, peserta diarahkan ke halaman hasil.

**Komponen antarmuka**
- Nomor pertanyaan.
- Teks pertanyaan.
- Pilihan jawaban.
- Countdown timer.
- Indikator progres, misalnya pertanyaan 4 dari 15.
- Indikator status jawaban atau loading ketika jawaban dikirim.

**Aturan pengerjaan**
- Peserta hanya dapat menjawab pertanyaan untuk sesi yang diikutinya.
- Satu pertanyaan hanya boleh memiliki satu jawaban final per peserta, kecuali aturan perubahan jawaban ditentukan secara eksplisit.
- Jawaban setelah batas waktu tidak boleh diterima.
- Pengiriman berulang harus ditangani secara idempotent agar tidak menghasilkan skor ganda.
- Kunci jawaban tidak boleh dikirim ke browser sebelum waktu yang diizinkan.
- Timer pada browser hanya untuk tampilan; validasi waktu final harus dilakukan menggunakan waktu server.

**Timer**

Setiap pertanyaan direncanakan memiliki batas waktu. Durasi tiap pertanyaan perlu ditentukan oleh panitia sebelum sesi dimulai. Sistem harus menangani:
- Peserta menjawab sebelum waktu habis.
- Peserta tidak menjawab sampai waktu habis.
- Peserta kehilangan koneksi sementara.
- Peserta melakukan refresh atau membuka ulang halaman.
- Host mengakhiri sesi.

**Kriteria penerimaan**
- Pertanyaan yang tampil sesuai urutan sesi.
- Timer berjalan dan menunjukkan sisa waktu.
- Jawaban tersimpan satu kali sesuai aturan.
- Jawaban yang terlambat ditolak oleh backend.
- Peserta tidak dapat mengakses kunci jawaban melalui data frontend.
- Progres peserta dapat dipulihkan setelah refresh jika koneksi dan sesi masih valid.

**Status implementasi awal**

Branch `feature/quiz-gameplay` memiliki komponen gameplay dan fungsi perhitungan skor awal. Integrasi penyimpanan jawaban, validasi waktu di server, penanganan timeout, dan pembaruan skor peserta masih perlu diselesaikan. Implementasi awal belum boleh dianggap siap untuk kompetisi produksi.

### 3.4 Scoring System

**Tujuan**

Menghasilkan skor yang konsisten berdasarkan ketepatan dan kecepatan peserta menjawab.

**Aturan skor awal**

Implementasi awal menggunakan konsep:
- Jawaban benar mendapatkan poin dasar 500.
- Jawaban benar dapat memperoleh bonus kecepatan maksimal 500.
- Jawaban salah mendapatkan 0 poin.
- Jawaban kosong atau terlambat mendapatkan 0 poin.

Dengan demikian, skor maksimum satu pertanyaan adalah 1.000 poin dan skor maksimum 15 pertanyaan adalah 15.000 poin, jika seluruh pertanyaan menggunakan bobot yang sama.

**Rumus konseptual**

`Skor pertanyaan = 500 + bonus kecepatan`

Untuk jawaban salah atau tidak dijawab:

`Skor pertanyaan = 0`

Besaran bonus harus berada pada rentang 0 sampai 500. Rumus rinci bonus kecepatan perlu ditetapkan dan diuji agar adil, konsisten, dan tidak dapat dimanipulasi.

**Contoh ilustrasi**

| Kondisi | Poin dasar | Bonus | Total |
|---|---:|---:|---:|
| Benar dan sangat cepat | 500 | 450 | 950 |
| Benar dengan kecepatan sedang | 500 | 250 | 750 |
| Benar mendekati batas waktu | 500 | 50 | 550 |
| Salah | 0 | 0 | 0 |
| Tidak menjawab | 0 | 0 | 0 |

Angka bonus di atas hanya ilustrasi, bukan hasil pengujian atau formula final.

**Keamanan perhitungan**
- Browser hanya mengirim pilihan jawaban dan identitas pertanyaan.
- Backend menentukan benar atau salah.
- Backend mengambil waktu mulai dan waktu penerimaan jawaban yang tepercaya.
- Backend menghitung bonus dan total skor.
- Peserta tidak boleh mengirim nilai skor sebagai sumber kebenaran.
- Skor tidak boleh bertambah akibat pengiriman jawaban berulang.

**Tie-breaker**

Jika dua peserta memiliki total skor sama, aturan pemecah seri harus ditentukan sebelum acara. Opsi yang dapat dipertimbangkan adalah jumlah jawaban benar, total waktu menjawab untuk jawaban benar, atau aturan seri yang disepakati panitia. Jangan mengubah aturan setelah kompetisi berjalan.

### 3.5 Live Leaderboard

**Tujuan**

Menampilkan peringkat peserta berdasarkan akumulasi skor selama kompetisi.

**Informasi yang ditampilkan**
- Peringkat.
- Nama peserta.
- Total skor.
- Jumlah jawaban benar (jika diaktifkan).
- Status atau progres peserta (opsional).

**Alur kerja**
1. Backend menyimpan hasil jawaban dan perubahan skor.
2. Leaderboard mengambil data skor peserta dalam sesi yang sama.
3. Data diurutkan berdasarkan aturan peringkat.
4. Perubahan skor dikirim melalui mekanisme realtime atau diambil ulang secara berkala.
5. Tampilan peserta dan host diperbarui.

**Aturan**
- Leaderboard hanya menampilkan peserta pada sesi terkait.
- Skor tertinggi berada pada peringkat teratas.
- Aturan tie-breaker harus konsisten.
- Kunci jawaban dan informasi sensitif tidak boleh ikut dikirim.
- Setelah sesi selesai, hasil akhir harus stabil dan tidak berubah kecuali ada koreksi resmi oleh admin melalui mekanisme tercatat.

**Kriteria penerimaan**
- Data peringkat sesuai skor di database.
- Perubahan skor tercermin tanpa pengguna harus memuat ulang halaman secara manual.
- Peserta tidak dapat mengubah skor melalui browser.
- Hasil akhir dapat ditampilkan setelah sesi selesai.

**Status implementasi awal**

Branch `feature/leaderboard` memiliki service untuk membaca peserta berdasarkan skor dan subscription perubahan data peserta. Namun, gameplay awal belum memperbarui skor peserta secara terintegrasi. Karena itu, leaderboard belum dapat dianggap menampilkan skor kompetisi yang valid sampai proses scoring backend selesai.

### 3.6 Result Page

**Tujuan**

Menampilkan hasil peserta setelah kompetisi selesai.

**Informasi yang disarankan**
- Nama peserta.
- Total skor.
- Jumlah jawaban benar.
- Jumlah pertanyaan yang dijawab.
- Peringkat akhir, jika kebijakan acara mengizinkan.
- Informasi bahwa sesi telah selesai.

**Catatan**

Halaman hasil akhir merupakan kebutuhan produk yang perlu dipastikan implementasinya. Jangan menampilkan hasil final sebelum seluruh perhitungan skor selesai dan status sesi sudah ditutup.

## 4. Fitur Admin/Host

### 4.1 Admin Login

**Tujuan**

Memastikan hanya admin yang berwenang dapat mengakses fitur pengelolaan kuis.

**Alur penggunaan**
1. Admin membuka halaman login.
2. Admin memasukkan email dan password.
3. Supabase Authentication memverifikasi kredensial.
4. Jika berhasil, aplikasi membuat sesi autentikasi dan mengarahkan admin ke dashboard.
5. Jika gagal, aplikasi menampilkan pesan kesalahan.
6. Admin dapat logout untuk mengakhiri sesi.

**Validasi dan keamanan**
- Email dan password wajib diisi.
- Pesan kesalahan tidak boleh membocorkan informasi sensitif.
- Sesi autentikasi harus diperiksa saat halaman admin dibuka.
- Akses data admin harus dibatasi melalui kebijakan database/backend.
- Jangan menyimpan password secara manual di database aplikasi.
- Jangan menaruh service role key Supabase di frontend atau repository.

**Kriteria penerimaan**
- Admin dengan kredensial valid dapat login.
- Kredensial tidak valid ditolak.
- Pengguna tanpa sesi admin tidak dapat mengakses fungsi host.
- Logout mengakhiri sesi dan mencegah akses dashboard menggunakan sesi yang sudah berakhir.

**Status implementasi awal**

Branch `feature/auth-admin` memiliki service autentikasi Supabase dan komponen login awal. Integrasi ke routing utama dan proteksi seluruh operasi admin masih perlu diselesaikan.

### 4.2 Host Dashboard

**Tujuan**

Menjadi pusat kontrol panitia untuk mengelola sesi kompetisi.

**Bagian dashboard yang disarankan**

#### A. Session Management

Admin dapat membuat sesi kuis dan melihat sesi yang tersedia.

Data sesi:
- Nama sesi.
- Kode sesi.
- Status.
- Waktu dibuat.
- Waktu mulai dan selesai, jika tersedia.

Alur membuat sesi:
1. Admin memilih aksi membuat sesi.
2. Sistem membuat kode sesi yang unik.
3. Sistem menyimpan sesi dengan status waiting.
4. Kode ditampilkan agar dapat dibagikan kepada peserta.
5. Admin dapat memantau peserta yang bergabung.

Kode sesi sebaiknya dibuat oleh backend dengan mekanisme yang mengurangi kemungkinan bentrok. Kode tidak boleh menjadi satu-satunya pengamanan untuk operasi admin.

#### B. Session Status Control

Status sesi yang direncanakan:

| Status | Makna | Perilaku |
|---|---|---|
| waiting | Sesi menunggu dimulai | Peserta dapat bergabung |
| active | Kuis berlangsung | Peserta mengerjakan soal |
| finished | Kuis selesai | Jawaban baru ditolak dan hasil difinalisasi |

Perubahan status harus mengikuti urutan yang valid. Misalnya, sesi waiting dapat dimulai menjadi active, kemudian diakhiri menjadi finished. Perubahan status harus dilakukan oleh admin yang berwenang.

#### C. Participant Monitoring

Admin dapat melihat daftar peserta dalam sesi.

Informasi yang disarankan:
- Nama/identitas peserta.
- Waktu bergabung.
- Status pengerjaan.
- Skor sementara.
- Jumlah pertanyaan yang sudah dijawab.

Data monitoring tidak boleh memberi admin kemampuan mengubah jawaban peserta secara diam-diam. Jika koreksi manual diperlukan, harus ada otorisasi dan catatan audit.

#### D. Quiz Control

Kontrol yang direncanakan:
- Memulai sesi.
- Mengakhiri sesi.
- Memantau jumlah peserta.
- Memantau progres pengerjaan.
- Membuka leaderboard.
- Melihat hasil akhir.

Kontrol seperti mengubah pertanyaan atau durasi setelah sesi aktif perlu dibatasi agar tidak mengganggu keadilan kompetisi.

**Status implementasi awal**

Branch `feature/host-dashboard` memiliki komponen dan service awal untuk membuat sesi, mengubah status, dan mengambil daftar peserta. Proteksi admin, sinkronisasi realtime, dan integrasi dengan gameplay perlu dilengkapi.

## 5. Responsive User Interface

**Tujuan**

Memastikan website dapat digunakan pada perangkat peserta dan panitia dengan ukuran layar berbeda.

**Perangkat target**
- Smartphone.
- Tablet.
- Laptop/desktop.

**Prinsip tampilan**
- Tombol jawaban mudah ditekan pada layar sentuh.
- Teks pertanyaan mudah dibaca.
- Timer tetap terlihat tanpa menutupi pertanyaan.
- Layout tidak menyebabkan scroll horizontal.
- Leaderboard tetap terbaca pada layar kecil.
- Form join dan login nyaman digunakan.

**Identitas visual ASCEND**

| Warna | Kode |
|---|---|
| Cream | `#FAEBD7` |
| Yellow | `#FCD366` |
| Coral | `#FD5D5C` |
| Pink | `#E03D64` |
| Maroon | `#AE183D` |
| Deep burgundy | `#370819` |

Branch `feature/ui-responsive` memiliki stylesheet responsif awal. Pastikan stylesheet tersebut diimpor oleh aplikasi utama dan diuji pada beberapa ukuran layar.

## 6. Alur Sistem End-to-End

1. Admin login.
2. Admin membuat sesi kuis.
3. Sistem menghasilkan kode sesi.
4. Admin membagikan kode kepada peserta.
5. Peserta memasukkan kode dan identitas.
6. Sistem memvalidasi dan menyimpan peserta.
7. Peserta menunggu di waiting room.
8. Admin memulai sesi.
9. Peserta menerima pertanyaan pertama.
10. Peserta mengirim jawaban dalam batas waktu.
11. Backend memvalidasi jawaban dan menghitung skor.
12. Skor peserta diperbarui.
13. Leaderboard menerima perubahan skor.
14. Proses berulang sampai seluruh pertanyaan selesai atau sesi diakhiri.
15. Sistem memfinalisasi skor dan peringkat.
16. Peserta dan admin melihat hasil akhir.

## 7. Gambaran Data Utama

Skema database awal berada pada `supabase/schema.sql`. Secara konseptual, sistem membutuhkan entitas berikut:

| Entitas | Kegunaan |
|---|---|
| sessions | Menyimpan sesi kuis, kode, dan status |
| participants | Menyimpan identitas peserta dan skor agregat |
| questions | Menyimpan pertanyaan, pilihan, dan konfigurasi |
| answers | Menyimpan jawaban peserta untuk setiap pertanyaan |
| admin/auth users | Mengelola identitas admin melalui Supabase Auth |

Relasi konseptual:
- Satu sesi memiliki banyak peserta.
- Satu sesi memiliki banyak pertanyaan.
- Satu peserta memiliki banyak jawaban.
- Satu pertanyaan memiliki banyak jawaban dari peserta yang berbeda.
- Setiap jawaban terkait dengan satu peserta dan satu pertanyaan.

Skema final perlu memastikan foreign key, unique constraint, index, aturan penghapusan, dan kebijakan akses sesuai kebutuhan. Jangan menganggap tabel dan kebijakan awal sudah aman untuk produksi tanpa review.

## 8. Keamanan dan Integritas Kompetisi

Bagian ini wajib diselesaikan sebelum website digunakan pada acara sesungguhnya.

### 8.1 Validasi server-side
- Validasi kode sesi dan status sesi di backend.
- Validasi bahwa peserta terdaftar pada sesi yang sama.
- Validasi pertanyaan termasuk dalam sesi tersebut.
- Validasi waktu berdasarkan jam server.
- Hitung skor di backend.
- Tolak jawaban ganda atau pengiriman terlambat sesuai aturan.

### 8.2 Supabase Row Level Security (RLS)
- Aktifkan RLS pada tabel yang dapat diakses melalui client.
- Batasi peserta agar hanya dapat membaca dan mengubah data yang memang menjadi haknya.
- Peserta tidak boleh membaca kunci jawaban.
- Peserta tidak boleh mengubah total skor secara langsung.
- Operasi admin harus memeriksa identitas dan role admin.
- Hindari policy yang memberikan akses anon terlalu luas.

### 8.3 Perlindungan data
- Jangan commit file `.env.local`.
- Jangan memasukkan service role key ke frontend.
- Simpan secret hanya pada lingkungan server yang sesuai.
- Batasi informasi peserta yang tampil pada publik.
- Siapkan prosedur penghapusan atau retensi data setelah acara.

### 8.4 Reliabilitas
- Tangani koneksi terputus dan reconnect.
- Cegah duplikasi jawaban.
- Gunakan transaksi atau fungsi database untuk perubahan skor yang saling terkait.
- Catat error penting untuk keperluan diagnosis.
- Siapkan prosedur jika host harus mengakhiri sesi secara darurat.

## 9. Kebutuhan Non-Fungsional

| Kategori | Kebutuhan |
|---|---|
| Performance | Halaman utama, join, dan gameplay harus tetap responsif saat banyak peserta mengakses |
| Scalability | Uji beban untuk target sekitar 270 peserta bersamaan |
| Reliability | Jawaban yang sudah diterima tidak hilang saat halaman diperbarui |
| Security | Validasi skor dan waktu dilakukan di backend |
| Usability | Instruksi, timer, dan pilihan jawaban mudah dipahami |
| Compatibility | Mendukung browser modern pada HP dan desktop |
| Accessibility | Kontras warna, ukuran teks, dan kontrol dapat digunakan dengan nyaman |

Target performa numerik seperti batas waktu respons dan tingkat keberhasilan request harus ditetapkan setelah pengujian awal.

## 10. Pembagian Branch

| Branch | Ruang lingkup |
|---|---|
| `develop` | Fondasi aplikasi dan integrasi fitur |
| `feature/auth-admin` | Login, logout, dan autentikasi admin |
| `feature/participant-join` | Join quiz dan registrasi peserta |
| `feature/quiz-gameplay` | Tampilan soal, timer, pengiriman jawaban, scoring |
| `feature/leaderboard` | Pengambilan data skor dan leaderboard |
| `feature/host-dashboard` | Pembuatan sesi dan kontrol host |
| `feature/ui-responsive` | Responsivitas antarmuka |

Branch fitur bukan aplikasi terpisah yang otomatis siap dijalankan sebagai halaman mandiri. Setelah pekerjaan fitur selesai, perubahan perlu diintegrasikan ke `develop`, disambungkan dengan routing dan service bersama, kemudian diuji.

## 11. Checklist Sebelum Digunakan

### Fungsional
- [ ] Peserta dapat bergabung dengan kode sesi yang valid.
- [ ] Peserta tidak dapat bergabung ke sesi yang sudah ditutup.
- [ ] Host dapat membuat dan memulai sesi.
- [ ] Semua 15 pertanyaan tampil dengan urutan benar.
- [ ] Timer dan timeout bekerja.
- [ ] Jawaban tersimpan dengan benar.
- [ ] Skor dihitung otomatis di backend.
- [ ] Leaderboard menampilkan skor yang benar.
- [ ] Hasil akhir dapat difinalisasi.

### Keamanan
- [ ] RLS seluruh tabel sudah direview.
- [ ] Kunci jawaban tidak dikirim ke browser sebelum waktunya.
- [ ] Peserta tidak dapat mengubah skor.
- [ ] Admin-only operation terlindungi.
- [ ] Secret tidak tersimpan di repository.
- [ ] Pengiriman jawaban ganda ditangani.

### Pengujian
- [ ] Uji alur lengkap sebagai peserta.
- [ ] Uji alur lengkap sebagai admin.
- [ ] Uji pada HP dan laptop.
- [ ] Uji koneksi terputus dan reconnect.
- [ ] Uji beberapa peserta secara bersamaan.
- [ ] Uji beban mendekati target 270 peserta.
- [ ] Uji hasil akhir dan aturan tie-breaker.

## 12. Catatan Status Dokumen

Dokumen ini merupakan spesifikasi fitur dan acuan pengembangan. Keberadaan file atau komponen awal pada branch tidak berarti fitur telah selesai, terintegrasi, aman, atau lulus pengujian. Status implementasi harus diperbarui setelah kode diintegrasikan dan diuji.

Prioritas pengembangan yang disarankan:
1. Menyelesaikan integrasi autentikasi admin dan proteksi akses.
2. Menyelesaikan alur sesi dan join peserta.
3. Menyelesaikan gameplay, timer, dan validasi jawaban di backend.
4. Menyelesaikan perhitungan skor server-side.
5. Menghubungkan skor dengan leaderboard realtime.
6. Menyelesaikan halaman hasil.
7. Melakukan pengujian responsivitas, keamanan, dan beban.
