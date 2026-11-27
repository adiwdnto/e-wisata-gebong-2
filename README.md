# E-Wisata Gebong Memarong

Aplikasi wisata dengan dua aplikasi terpisah: React + Tailwind CSS untuk web, dan Express + MySQL untuk API.

## Database

Gunakan satu dump final di `api/sql/final.sql`; dump ini sudah mencakup skema aplikasi, data contoh, dan akun demo. Buat database MySQL bernama `ewisata_gebong_memarong`, pilih database tersebut di phpMyAdmin, buka tab **Import**, lalu pilih `C:\laragon\www\e-wisata-gebong-main\api\sql\final.sql` dan impor **satu kali**. Tidak perlu menjalankan file upgrade terpisah.

Akun demo lokal (semua memakai kata sandi `Demo123!`):

| Peran | Email |
| --- | --- |
| Admin | `admin@demo.gebong.local` |
| Pemandu | `pemandu@demo.gebong.local` |
| Pengunjung | `pengunjung@demo.gebong.local` |

Akun dan kata sandi ini hanya untuk demo lokal. Ganti atau hapus sebelum aplikasi dipublikasikan.

## Persiapan API

Buka terminal pertama di `api/`:

```powershell
cd C:\laragon\www\e-wisata-gebong-main\api
npm install
Copy-Item .env.example .env
```

Isi pengaturan MySQL di `api/.env`, kemudian buat nilai rahasia JWT acak minimal 32 karakter. Contoh PowerShell:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Salin hasilnya ke `JWT_SECRET`, lalu jalankan API:

```powershell
npm run dev
```

API berjalan di `http://localhost:4000`. Pemeriksaan koneksi tersedia di `http://localhost:4000/api/health`.

## Persiapan web

Buka terminal kedua di `web-app/`:

```powershell
cd C:\laragon\www\e-wisata-gebong-main\web-app
npm install
Copy-Item .env.example .env
npm run dev
```

Web berjalan di `http://localhost:5173`. Bila API memakai origin/port yang berbeda, perbarui `VITE_API_URL` pada `web-app/.env` dan `WEB_ORIGIN` pada `api/.env`.

## Fitur

- Pengunjung: katalog tempat, paket, dan agenda budaya; pendaftaran/login; pemesanan kunjungan, paket, event, atau pemandu; status pemesanan.
- Admin: kelola tempat, paket, event, dan akun pemandu; tinjau pemesanan serta konfirmasi pembayaran secara manual.
- Pemandu: kelola spesialisasi/tarif dan ketersediaan per tanggal; lihat pemesanan yang ditugaskan.
- Pembayaran online/payment gateway tidak termasuk. Ilustrasi alam pada halaman depan bersifat dekoratif; tambahkan foto dan informasi faktual melalui pengelolaan katalog.

Setiap aplikasi dijalankan secara independen pada terminalnya sendiri. Jangan commit file `.env` atau kredensial.
