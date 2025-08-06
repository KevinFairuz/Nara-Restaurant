# Sistem Manajemen Restoran

Ini adalah aplikasi web Next.js yang dirancang untuk manajemen restoran. Aplikasi ini mencakup fitur-fitur seperti manajemen menu, pesanan, pelanggan, reservasi, dan laporan.

## Tumpukan Teknologi (Tech Stack)

Proyek ini dibangun menggunakan teknologi modern berikut:

- **Framework:** [Next.js](https://nextjs.org/) (v14.2.3) - Framework React untuk aplikasi web sisi server (SSR) dan statis (SSG).
- **Bahasa:** [TypeScript](https://www.typescriptlang.org/) (v5.x) - Superset JavaScript yang menambahkan tipe statis.
- **Styling:** [Tailwind CSS](https://tailwindcss.com/) - Framework CSS utility-first untuk desain antarmuka yang cepat.
- **UI Components:** [Shadcn/ui](https://ui.shadcn.com/) - Kumpulan komponen UI yang dapat digunakan kembali.
- **Database:** [Neon](https://neon.tech/) - Database PostgreSQL serverless.
- **ORM:** [Prisma](https://www.prisma.io/) (v6.13.0) - ORM modern untuk Node.js dan TypeScript.

## Prasyarat

Pastikan perangkat Anda telah terinstal perangkat lunak berikut:

- [Node.js](https://nodejs.org/en) (v18.x atau lebih baru)
- [npm](https://www.npmjs.com/) (biasanya terinstal bersama Node.js)
- [Docker](https://www.docker.com/products/docker-desktop/) (opsional, untuk menjalankan via container)

## Instalasi dan Konfigurasi

Ikuti langkah-langkah berikut untuk menjalankan proyek ini secara lokal.

### 1. Clone Repositori

```bash
git clone https://github.com/username/nama-repositori.git
cd nama-repositori
```

### 2. Instal Dependensi

Instal semua dependensi proyek menggunakan npm:

```bash
npm install
```

### 3. Konfigurasi Database Neon

Proyek ini menggunakan Neon sebagai database PostgreSQL.

1. Buka [Neon.tech](https://neon.tech/) dan buat akun jika belum punya.
2. Buat proyek baru.
3. Setelah proyek dibuat, cari dan salin **connection string** (URL koneksi) dari dashboard proyek Anda. URL ini akan terlihat seperti `postgresql://user:password@host/dbname`.

### 4. Konfigurasi Environment Variable

Buat file `.env` di root direktori proyek. Salin konten dari `.env.example` (jika ada) atau gunakan template di bawah ini.

```bash
# .env
DATABASE_URL="MASUKKAN_CONNECTION_STRING_NEON_ANDA_DI_SINI"
```

Ganti `MASUKKAN_CONNECTION_STRING_NEON_ANDA_DI_SINI` dengan URL koneksi yang Anda dapatkan dari Neon.

### 5. Setup Database (Migrasi dan Seed Data)

Proyek ini menggunakan Prisma untuk manajemen skema database. Ikuti langkah-langkah berikut untuk menyiapkan database Anda:

1.  **Jalankan Migrasi Prisma:**
    Perintah ini akan membuat tabel database berdasarkan skema Prisma Anda (`prisma/schema.prisma`).
    ```bash
    npx prisma migrate dev --name init
    ```
    *Catatan: `--name init` adalah nama migrasi awal. Anda bisa menggantinya dengan nama yang lebih deskriptif jika Anda membuat migrasi baru.* 

2.  **Hasilkan Klien Prisma:**
    Perintah ini menghasilkan klien Prisma yang digunakan aplikasi untuk berinteraksi dengan database.
    ```bash
    npx prisma generate
    ```

3.  **Isi Data Awal (Seed Data):**
    Jalankan skrip seed untuk mengisi database dengan data awal yang diperlukan (misalnya, pengguna admin, item menu default).
    ```bash
    npm run db:seed
    ```

## Menjalankan Aplikasi

Setelah semua konfigurasi selesai, jalankan server pengembangan:

```bash
npm run dev
```

Buka browser Anda dan akses [http://localhost:3000](http://localhost:3000).

## Informasi Login

Anda dapat login ke aplikasi menggunakan kredensial default yang telah ditambahkan melalui proses seeding data.

- **Admin:**
  - Username: `admin`
  - Password: `admin123`
- **Waiter:**
  - Username: `waiter1`
  - Password: `waiter123`
- **Cook:**
  - Username: `cook1`
  - Password: `cook123`
- **Cashier:**
  - Username: `cashier1`
  - Password: `cashier123`

*Catatan: Kredensial ini kemungkinan diatur di dalam file `prisma/seed.ts`. Anda dapat mengubahnya di sana sebelum menjalankan `npm run db:seed` jika diperlukan.*

### Menambahkan Pengguna Baru

Untuk saat ini, cara termudah untuk menambahkan pengguna baru adalah dengan menambahkan perintah `INSERT` baru ke dalam file `prisma/seed.ts` dan menjalankan ulang proses seeding.

## Setup dengan Docker (Opsional)

Anda juga dapat menjalankan aplikasi ini menggunakan Docker.

### 1. Build Docker Image

Pastikan Docker Desktop sudah berjalan. Build image dari `Dockerfile` yang tersedia:

```bash
docker build -t restaurant-management .
```

### 2. Jalankan Docker Container

Jalankan container dari image yang telah di-build. Jangan lupa untuk menyertakan `DATABASE_URL` sebagai environment variable.

```bash
docker run -p 3000:3000 -e DATABASE_URL="MASUKKAN_CONNECTION_STRING_NEON_ANDA_DI_SINI" restaurant-management
```

Aplikasi sekarang akan berjalan di [http://localhost:3000](http://localhost:3000) dari dalam container.