# Aplikasi Manajemen Tugas Pengawas Sekolah

Aplikasi web untuk membantu pengawas sekolah mencatat dan mengelola tugas harian mereka, termasuk supervisi akademik, supervisi manajerial, pendampingan guru dan kepala sekolah, serta pelaporan hasil kerja.

## Fitur Utama

1. **Halaman Login & Registrasi**
   - Login untuk Admin dan Pengawas
   - Registrasi untuk mendapatkan akun baru

2. **Daftar Tugas Harian**
   - Tambah, ubah, dan tandai tugas sebagai selesai
   - Kategori tugas: Perencanaan, Pendampingan, Pelaporan
   - Menu cetak
   - Upload maksimal 2 foto

3. **Jadwal Kegiatan**
   - Kalender untuk menjadwalkan kunjungan ke sekolah
   - Notifikasi pengingat kegiatan

4. **Kegiatan Supervisi**
   - Formulir sederhana untuk mencatat hasil supervisi akademik dan manajerial
   - Upload foto maksimal 2 foto
   - Simpan dan lihat riwayat
   - Cetak supervisi per sekolah

5. **Laporan Ringkas**
   - Buat laporan bulanan kompilasi dari kegiatan harian
   - Buat laporan tahunan kompilasi dari kegiatan bulanan
   - Ekspor ke PDF

6. **Profil Sekolah Binaan**
   - Data dasar sekolah: nama, alamat, kontak
   - Riwayat kegiatan pengawasan
   - Menu tambah dan hapus data sekolah

7. **Tugas Tambahan**
   - Nama kegiatan
   - Tanggal Kegiatan
   - Tempat Kegiatan
   - Penyelenggara kegiatan
   - Deskripsi atau hasil kegiatan
   - Upload maksimal 2 foto kegiatan

## Teknologi yang Digunakan

- **Next.js 16** - Framework React
- **TypeScript** - Type safety
- **Prisma** - ORM untuk database
- **SQLite** - Database
- **NextAuth** - Authentication
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI Components
- **FullCalendar** - Calendar component
- **React PDF** - PDF generation
- **bcrypt** - Password hashing

## Setup

1. **Clone repository**
   ```bash
   git clone <repository-url>
   cd personal-website
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Setup environment variables**
   Buat file `.env` di root directory dengan isi:
   ```
   DATABASE_URL="file:./prisma/dev.db"
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="your-secret-key-here-change-in-production"
   ```

4. **Setup database**
   ```bash
   npx prisma generate
   npx prisma migrate dev
   ```

5. **Run development server**
   ```bash
   npm run dev
   ```

6. **Buka browser**
   Buka [http://localhost:3000](http://localhost:3000)

## Struktur Project

```
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── migrations/            # Database migrations
├── public/
│   └── uploads/              # Uploaded files
├── src/
│   ├── app/
│   │   ├── api/              # API routes
│   │   ├── dashboard/        # Dashboard pages
│   │   ├── login/            # Login page
│   │   └── register/         # Register page
│   ├── components/
│   │   ├── ui/               # UI components (shadcn/ui)
│   │   └── DashboardLayout.tsx
│   ├── generated/
│   │   └── prisma/           # Generated Prisma client
│   └── lib/
│       ├── auth.ts           # Authentication utilities
│       ├── prisma.ts         # Prisma client
│       └── pdf-reports.tsx  # PDF report components
└── package.json
```

## Penggunaan

1. **Registrasi Akun**
   - Buka halaman register
   - Isi form dengan nama, email, password, dan pilih role (Admin atau Pengawas)
   - Klik "Daftar"

2. **Login**
   - Buka halaman login
   - Masukkan email dan password
   - Klik "Login"

3. **Mengelola Tugas Harian**
   - Buka menu "Tugas Harian"
   - Klik "Tambah Tugas" untuk menambah tugas baru
   - Isi form dan upload foto (maksimal 2)
   - Klik icon centang untuk menandai tugas selesai
   - Klik "Cetak" untuk mencetak daftar tugas

4. **Mengelola Jadwal**
   - Buka menu "Jadwal Kegiatan"
   - Klik tanggal di kalender atau tombol "Tambah Jadwal"
   - Isi form jadwal kegiatan
   - Klik event di kalender untuk melihat detail

5. **Mengelola Supervisi**
   - Buka menu "Supervisi"
   - Klik "Tambah Supervisi"
   - Pilih sekolah, jenis supervisi, tanggal, dan catatan
   - Upload foto (maksimal 2)
   - Filter per sekolah untuk melihat riwayat
   - Klik icon printer untuk mencetak laporan supervisi

6. **Mengelola Sekolah Binaan**
   - Buka menu "Sekolah Binaan"
   - Klik "Tambah Sekolah" untuk menambah sekolah baru
   - Isi data sekolah (nama, alamat, kontak)
   - Lihat riwayat kegiatan per sekolah

7. **Mengelola Tugas Tambahan**
   - Buka menu "Tugas Tambahan"
   - Klik "Tambah Tugas"
   - Isi form dengan nama kegiatan, tanggal, tempat, penyelenggara, dan hasil
   - Upload foto (maksimal 2)

8. **Generate Laporan**
   - Buka menu "Laporan"
   - Pilih jenis laporan (Bulanan atau Tahunan)
   - Pilih bulan/tahun
   - Klik tombol generate
   - PDF akan otomatis terdownload

## Catatan Penting

- Upload foto dibatasi maksimal 2 foto per item
- Semua data tersimpan di database SQLite lokal
- File upload disimpan di folder `public/uploads/`
- Pastikan folder `public/uploads/` memiliki permission write

## Lisensi

Designed by @w.yogaswara_kcdXi
