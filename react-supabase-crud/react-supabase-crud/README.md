# React + Supabase CRUD — Task Manager

Aplikasi CRUD sederhana untuk belajar React, Supabase PostgreSQL, dan deployment ke Vercel.

## Stack

- React 19 + Vite
- Supabase JavaScript Client
- Supabase PostgreSQL
- Vercel

## 1. Persiapan

Pastikan sudah menginstal:
- Node.js versi LTS (disarankan Node.js 20.19+ atau 22.12+)
- npm
- Git
- Akun [Supabase](https://supabase.com/)
- Akun [Vercel](https://vercel.com/)

Periksa instalasi:

```bash
node -v
npm -v
```

## 2. Jalankan project secara lokal

Ekstrak ZIP, masuk ke folder project, lalu jalankan:

```bash
cd react-supabase-crud
npm install
```

Buat file `.env` di root project dengan menyalin `.env.example`.

macOS/Linux:

```bash
cp .env.example .env
```

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

## 3. Buat project Supabase

1. Login ke [Supabase Dashboard](https://supabase.com/dashboard).
2. Klik **New project**.
3. Pilih organization, masukkan nama project, database password, dan region terdekat.
4. Tunggu sampai database selesai dibuat.
5. Buka **SQL Editor** pada project Supabase.
6. Buka file `supabase/schema.sql` dari project ini, salin seluruh isinya, lalu jalankan di SQL Editor.
7. Buka **Project Settings → API** (atau bagian API Keys pada dashboard).
8. Salin **Project URL** dan **anon / publishable key**. Jangan pernah menggunakan `service_role` atau secret key di frontend.

Isi file `.env`:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

Ganti nilainya dengan milik project Supabase Anda. Jangan beri tanda kutip.

> Catatan keamanan: SQL contoh mengizinkan role `anon` membaca, menambah, mengubah, dan menghapus semua tugas. Ini sengaja dibuat agar demo CRUD dapat langsung dicoba tanpa sistem login. Siapa pun yang mengetahui URL aplikasi dapat mengakses data. Gunakan hanya untuk belajar/demo dengan data dummy. Untuk aplikasi nyata, gunakan Supabase Auth dan policy RLS yang membatasi akses berdasarkan `auth.uid()`.

## 4. Jalankan aplikasi

Setelah `.env` diisi, jalankan:

```bash
npm run dev
```

Buka URL yang ditampilkan Vite, biasanya:

```text
http://localhost:5173
```

Coba tambah, edit, cari, dan hapus tugas. Data disimpan di Supabase, bukan di browser.

Jika baru mengubah `.env`, hentikan server (`Ctrl + C`) lalu jalankan `npm run dev` kembali.

## 5. Tes build production

Sebelum deploy, jalankan:

```bash
npm run build
```

Jika berhasil, Vite akan membuat folder `dist`.

Opsional, lihat hasil build secara lokal:

```bash
npm run preview
```

## 6. Upload project ke GitHub

Buat repository baru di GitHub, lalu dari root project jalankan:

```bash
git init
git add .
git commit -m "Initial React Supabase CRUD"
git branch -M main
git remote add origin https://github.com/USERNAME/REPOSITORY.git
git push -u origin main
```

Ganti URL remote dengan repository milik Anda.

Pastikan `.env` tidak ikut ter-upload. File tersebut sudah dimasukkan ke `.gitignore`.

## 7. Deploy ke Vercel

1. Login ke [Vercel](https://vercel.com/).
2. Klik **Add New → Project**.
3. Import repository GitHub yang baru dibuat.
4. Framework preset biasanya terdeteksi sebagai **Vite**.
5. Pastikan Build Command `npm run build` dan Output Directory `dist`.
6. Buka **Environment Variables** dan tambahkan:

   | Name | Value |
   |---|---|
   | `VITE_SUPABASE_URL` | Project URL dari Supabase |
   | `VITE_SUPABASE_ANON_KEY` | anon / publishable key dari Supabase |

7. Klik **Deploy**.
8. Setelah deployment selesai, buka domain `.vercel.app` yang diberikan Vercel.

Jika environment variable ditambahkan atau diubah setelah deployment, lakukan redeploy agar nilainya diterapkan pada build baru.

## 8. Alur CRUD di dalam kode

| Operasi | Implementasi Supabase |
|---|---|
| Read | `.from('tasks').select('*')` |
| Create | `.from('tasks').insert(payload)` |
| Update | `.from('tasks').update(payload).eq('id', id)` |
| Delete | `.from('tasks').delete().eq('id', id)` |

Lokasi file utama:
- `src/App.jsx` — UI, state, dan fungsi CRUD.
- `src/lib/supabase.js` — inisialisasi Supabase client.
- `src/style.css` — styling responsive.
- `supabase/schema.sql` — struktur tabel dan RLS policies.
- `.env` — konfigurasi koneksi lokal (jangan commit).

## 9. Troubleshooting

### Data tidak muncul
- Pastikan SQL `supabase/schema.sql` sudah dijalankan.
- Pastikan nama tabel adalah `tasks`.
- Periksa `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`.
- Periksa Console browser dan pesan error pada aplikasi.

### Error `Invalid API key`
Pastikan key yang digunakan berasal dari project Supabase yang sama dengan Project URL. Gunakan anon/publishable key, bukan service role/secret key.

### Error permission / RLS
Pastikan RLS aktif dan policy dari `schema.sql` berhasil dibuat. Untuk demo ini, policy mengizinkan role `anon`.

### Aplikasi lokal berhasil, tetapi Vercel gagal
Pastikan kedua environment variable sudah ditambahkan pada Vercel untuk environment yang sesuai (Production/Preview), lalu lakukan redeploy.

## 10. Pengembangan berikutnya

Untuk mengembangkan aplikasi menjadi lebih aman dan siap digunakan:
1. Tambahkan Supabase Auth (login/register).
2. Tambahkan kolom `user_id` pada tabel.
3. Ubah RLS agar setiap pengguna hanya dapat mengakses data miliknya.
4. Tambahkan validasi input dan pagination.
5. Tambahkan konfirmasi dan notifikasi yang lebih baik.
