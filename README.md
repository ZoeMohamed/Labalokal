<p align="center">
  <img src="takar/public/logo.png" alt="LabaLokal" width="240" />
</p>

<h1 align="center">LabaLokal</h1>

<p align="center">
  Membantu pemilik warung memahami modal, menjaga keuntungan per menu, dan mengambil keputusan harga berdasarkan kondisi pasar lokal.
</p>

<p align="center">
  <a href="https://labalokal.vercel.app/demo"><strong>Open Demo</strong></a>
  &nbsp;·&nbsp;
  <a href="docs/01-PRODUCT.md">Product Overview</a>
  &nbsp;·&nbsp;
  <a href="docs/02-ARCHITECTURE.md">Architecture</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-149ECA?logo=react" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/Supabase-Postgres-3FCF8E?logo=supabase" alt="Supabase" />
  <img src="https://img.shields.io/badge/Node.js-24-339933?logo=nodedotjs" alt="Node.js 24" />
</p>

---

## Tentang LabaLokal

LabaLokal adalah aplikasi web untuk membantu pemilik warung makan memantau perubahan biaya bahan dan dampaknya terhadap keuntungan setiap menu. Aplikasi menggabungkan resep milik warung dengan data harga pangan lokal dari **Pusat Informasi Harga Pangan Strategis (PIHPS) Bank Indonesia**.

Pemilik cukup memasukkan resep berdasarkan proses memasak sehari-hari, misalnya *"2 kg ayam menghasilkan 8 porsi"*. LabaLokal menghitung modal per porsi, mengidentifikasi bahan yang paling berkontribusi terhadap perubahan biaya, dan memberikan informasi yang dapat digunakan sebagai pertimbangan untuk menyesuaikan harga jual.

LabaLokal dirancang untuk **melengkapi operasional warung**, bukan menggantikan aplikasi kasir atau sistem POS.

**Preview tanpa akun:** [Buka demo perbandingan harga](https://labalokal.vercel.app/demo) untuk melihat contoh perbandingan di Semarang dan Bandung.

## Akun Demo

Pengguna juga dapat mencoba dashboard LabaLokal menggunakan akun bersama berikut:

| Kredensial | Akses |
|---|---|
| **Email** | `demo@laba.test` |
| **Kata sandi** | `Lokal27!` |

[**Masuk ke Dashboard Demo**](https://labalokal.vercel.app/login)

> **Catatan:** akun ini digunakan bersama oleh pengunjung. Data yang tersimpan dapat dilihat atau berubah akibat aktivitas pengguna lain. Jangan memasukkan informasi pribadi, data usaha sebenarnya, atau kredensial yang sensitif.

## Fitur utama

| Area | Fitur | Deskripsi |
|---|---|---|
| **Analisis biaya** | Perhitungan modal per porsi | Menghitung biaya bahan dan biaya tambahan berdasarkan resep serta hasil sekali masak. |
| **Analisis biaya** | Bahan penyebab perubahan biaya | Menunjukkan bahan yang paling besar kontribusinya terhadap perubahan modal dalam nilai rupiah. |
| **Harga pasar** | Harga bahan per kota | Menggunakan data PIHPS sesuai kota yang dipilih. Bahan di luar data PIHPS dapat dicatat secara manual. |
| **Harga jual** | Rekomendasi harga | Memberikan saran harga dengan target margin 15% dan pembulatan ke atas per Rp500. |
| **Harga jual** | Simulasi komisi | Membandingkan harga jual langsung dan pesan-antar dengan pengaturan komisi aplikasi 0–35%. |
| **Pemantauan usaha** | Dashboard dan peringatan | Menampilkan ringkasan omzet, komisi, sisa setelah modal bahan, pengeluaran, arus kas, dan menu yang perlu diperhatikan. |
| **Pencatatan** | Buku kas dan CatatKas AI | Mencatat pemasukan atau pengeluaran serta membantu mengubah catatan transaksi menjadi draf yang dapat diperiksa sebelum disimpan. |
| **Pencatatan** | Pembacaan nota belanja | Membantu membaca foto nota menggunakan AI. Hasil pembacaan harus diperiksa pemilik sebelum disimpan. |
| **Penjualan** | Etalase WhatsApp | Membagikan daftar menu dan harga, menyediakan keranjang pesanan, lalu meneruskan pesanan ke WhatsApp. |
| **Analisis pasar** | Analisis dan peta harga kompetitor | Membandingkan menu sejenis serta menampilkan harga, varian, cabang, tanggal pemeriksaan, dan sumber data. Cakupan awal meliputi ayam geprek dan nasi goreng di Semarang dan Bandung. |
| **Perencanaan** | Simulator perubahan harga | Menguji skenario seperti kenaikan harga bahan dan melihat dampaknya terhadap modal menu. |
| **Onboarding** | Panduan awal | Membantu pemilik warung mengenali alur penggunaan aplikasi. |

## Cara kerja

Alur utama LabaLokal menghubungkan data harga pasar, resep warung, dan perhitungan biaya:

1. **Masukkan resep.** Pemilik mencatat bahan, jumlah yang digunakan dalam sekali masak, dan jumlah porsi yang dihasilkan.
2. **Perbarui harga bahan.** Harga komoditas tersedia melalui PIHPS Bank Indonesia, sedangkan bahan lain dapat dimasukkan secara manual atau melalui pencatatan nota.
3. **Hitung modal menu.** Sistem menghitung modal per porsi berdasarkan takaran dan harga bahan, termasuk biaya tambahan.
4. **Identifikasi perubahan.** Sistem membandingkan riwayat harga dan menunjukkan bahan yang paling memengaruhi perubahan modal.
5. **Tentukan tindak lanjut.** Pemilik dapat mengevaluasi harga jual, menggunakan simulator, atau membagikan menu melalui etalase WhatsApp.

### Arsitektur tingkat tinggi

Diagram berikut menunjukkan hubungan antara sumber harga, aplikasi, layanan AI, dan penyimpanan data.

```mermaid
flowchart TB
    BI["BI Hargapangan (PIHPS)"] -->|Pembaruan harga harian| CRON["Vercel Cron<br/>13:30 WIB"]
    CRON --> API["Next.js API Routes<br/>Ingestion harga"]
    API --> DB[("Supabase PostgreSQL<br/>Harga · resep · riwayat · transaksi · peringatan")]

    OWNER["Pemilik warung"] --> WEB["LabaLokal Web App<br/>Next.js 16 · React 19"]
    WEB <--> DB
    WEB --> AUTH["Supabase Auth<br/>Row Level Security (RLS)"]
    AUTH --> DB
    WEB --> AI["Gemini Flash<br/>OCR nota dan draf transaksi"]
    WEB --> EDGE["Supabase Edge Function<br/>register-user"]
    EDGE --> AUTH
```

Perhitungan modal, keuntungan, bahan penyebab, dan peringatan dijalankan oleh **business logic yang deterministik**, bukan oleh AI. Gemini Flash hanya membantu membaca informasi dari foto atau catatan. Pemilik tetap memeriksa dan mengonfirmasi hasil AI sebelum data disimpan.

## Teknologi yang digunakan

| Bagian | Teknologi |
|---|---|
| Frontend dan backend | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Database | Supabase PostgreSQL |
| Autentikasi dan keamanan data | Supabase Auth, Row Level Security (RLS) |
| Serverless function | Supabase Edge Functions |
| AI | Gemini Flash (Google AI Studio) |
| Sumber harga pangan | BI Hargapangan / PIHPS |
| Penjadwalan pekerjaan | Vercel Cron |
| Deployment | Vercel |

## Sumber data dan batasan

| Sumber | Penggunaan |
|---|---|
| [BI Hargapangan (PIHPS)](https://www.bi.go.id/hargapangan) | Data harga 21 varian komoditas pangan berdasarkan wilayah. |
| Gemini Flash | Membaca foto nota dan membantu menyusun draf catatan transaksi. |
| Data kompetitor | Referensi harga menu pesan-antar untuk cakupan awal Semarang dan Bandung. |

Beberapa hal yang perlu diperhatikan:

- Harga PIHPS tersedia pada tingkat kabupaten/kota, bukan harga untuk setiap pasar atau toko.
- Data harga otomatis hanya mencakup komoditas yang tersedia di PIHPS. Bahan lain seperti saus, tepung, gas, dan kemasan perlu dimasukkan atau dicatat oleh pemilik.
- Kelengkapan data harga dapat berbeda menurut komoditas dan tanggal. Aplikasi menampilkan bahan yang belum memiliki data harga yang memadai.
- LabaLokal berfokus pada perhitungan biaya dan keuntungan **per porsi**. Aplikasi tidak menghitung keuntungan bersih total usaha karena tidak memiliki data penjualan lengkap.

---

# Panduan Developer

Bagian ini berisi instruksi untuk menjalankan, menguji, dan melakukan deployment aplikasi.

## Struktur repository

```text
Labalokal/
├── takar/                         # Aplikasi utama (Next.js)
│   ├── app/                        # Halaman dan API routes
│   ├── components/                 # Komponen antarmuka
│   ├── lib/                        # Business logic dan integrasi layanan
│   ├── tests/                      # Pengujian otomatis
│   ├── scripts/                    # Seed data, database check, dan QA
│   └── public/                     # Logo dan aset statis
├── db/
│   └── supabase/                   # Migrasi SQL dan skrip verifikasi
├── supabase/                       # Konfigurasi CLI dan Edge Functions
├── docs/                           # Dokumentasi produk dan teknis
├── design/                         # Brief dan panduan desain
└── package.json                    # Pintasan perintah developer
```

**Area yang paling sering digunakan:**

- `takar/app/` dan `takar/components/` — pengembangan halaman serta antarmuka.
- `takar/lib/` — perhitungan modal, layanan data, autentikasi, dan integrasi AI.
- `db/supabase/` — perubahan skema database dan verifikasi migrasi.
- `docs/` — spesifikasi produk, arsitektur, kebutuhan sistem, dan panduan penggunaan.

> **Catatan database:** gunakan file migrasi di `db/supabase/` sebagai acuan skema yang berlaku. File `db/schema.sql` merupakan skema awal dan tidak lagi sepenuhnya sinkron dengan migrasi.

## Persyaratan

Sebelum menjalankan aplikasi, siapkan:

- [Node.js 24.x](https://nodejs.org/)
- npm
- Proyek Supabase untuk database dan autentikasi
- Gemini API key untuk fitur pembacaan nota dan draf transaksi berbasis AI

## Menjalankan secara lokal

1. Clone repository dan masuk ke direktori proyek:

   ```bash
   git clone https://github.com/ZoeMohamed/Labalokal.git
   cd Labalokal
   ```

2. Buat file environment lokal:

   ```bash
   cp takar/.env.example takar/.env.local
   ```

3. Isi variabel environment sesuai konfigurasi Supabase dan layanan yang digunakan.

4. Install dependency dan jalankan development server:

   ```bash
   npm ci --prefix takar
   npm run dev
   ```

5. Buka [http://localhost:3000](http://localhost:3000).

Pengguna yang belum masuk akan diarahkan ke halaman login.

### Environment variables

| Variabel | Keterangan |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL proyek Supabase. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key untuk akses dari browser. |
| `DATABASE_URL` | Connection string Supabase PostgreSQL, disarankan menggunakan transaction pooler pada port `6543`. |
| `GEMINI_API_KEY` | API key untuk fitur AI. |
| `GEMINI_API_KEY_NEXT` | Opsional, digunakan saat proses rotasi API key. |
| `CRON_SECRET` | Secret untuk mengamankan endpoint pekerjaan terjadwal. |
| `TAKAR_DEMO_MODE` | Aktifkan hanya untuk presentasi lokal dengan data seed. Wajib `false` pada deployment produksi. |
| `TAKAR_DEMO_BUSINESS_ID` | ID warung demo yang digunakan pada mode demo lokal. |

Simpan nilai rahasia di password manager atau secret manager. Jangan membagikan nilainya melalui chat dan jangan pernah melakukan commit terhadap file `.env.local`.

## Database Setup

Bagian ini menjelaskan cara menerapkan skema Supabase pada database baru atau database pengembangan. Jalankan seluruh perintah dari **root repository**.

### 1. Siapkan koneksi database

Gunakan connection string PostgreSQL dengan hak akses admin. Untuk Supabase, gunakan connection string yang sesuai dengan konfigurasi proyek.

```bash
export DB_URL="postgresql://<USER>:<PASSWORD>@<HOST>:6543/postgres"
```

> Ganti placeholder dengan kredensial database yang sebenarnya. Jangan commit connection string atau menyimpan kredensial produksi di repository.

### 2. Jalankan migrasi secara berurutan

Gunakan urutan berikut. Setiap file migrasi dijalankan dalam satu transaksi; proses akan berhenti jika salah satu migrasi gagal.

```bash
set -euo pipefail

migrations=(
  "db/supabase/01_migration.sql"
  "db/supabase/03_security_alignment.sql"
  "db/supabase/04_integrity_alignment.sql"
  "db/supabase/05_resep_efektif.sql"
  "db/supabase/06_security_and_price_provenance.sql"
  "db/supabase/06_ai_ocr_hardening.sql"
  "db/supabase/06_timezone_jakarta.sql"
  "db/supabase/07_bahan_warung.sql"
  "db/supabase/08_bi_semarang_repair.sql"
  "db/supabase/09_onboarding_panduan.sql"
  "db/supabase/10_buku_kas_etalase.sql"
)

for migration in "${migrations[@]}"; do
  echo "Applying ${migration}"
  psql "$DB_URL" -X -v ON_ERROR_STOP=1 -1 -f "$migration"
done
```

### 3. Verifikasi hasil migrasi

Setelah seluruh migrasi berhasil, jalankan skrip verifikasi berikut:

```bash
psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f db/supabase/05_verify.sql
psql "$DB_URL" -X -v ON_ERROR_STOP=1 -f db/supabase/07_verify.sql
```

### Catatan file SQL

| File | Keterangan |
|---|---|
| `02_queries.sql` | Catatan query dari tahap perancangan; tidak dijalankan sebagai migrasi. |
| `07_rollback.sql` | Hanya digunakan jika perubahan katalog dari migrasi 07 perlu dibatalkan. |

### Mengisi data awal

Jalankan perintah berikut dari direktori `takar`:

```bash
npx tsx scripts/seed-regions.ts
```

Perintah tersebut mengisi referensi 110 kota/kabupaten BI. Untuk database demo, daftarkan akun khusus terlebih dahulu, lalu jalankan:

```bash
LABALOKAL_DEMO_EMAIL=demo@example.com npx tsx scripts/seed.ts
```

## Supabase Edge Function

Proses pendaftaran akun menggunakan Edge Function `register-user`. Deploy fungsi tersebut ke proyek Supabase:

```bash
supabase functions deploy register-user --project-ref <PROJECT_REF>
```

Konfigurasi fungsi terdapat di `supabase/config.toml`. Fungsi ini menggunakan konfigurasi Supabase dari environment proyek.

## Pengujian dan pemeriksaan kode

Jalankan perintah berikut dari root repository:

| Perintah | Kegunaan |
|---|---|
| `npm test` | Menjalankan seluruh 12 rangkaian pengujian. |
| `npm run lint` | Menjalankan pemeriksaan ESLint. |
| `npm run build` | Membuat production build Next.js. |
| `npm run db:check` | Memeriksa koneksi dan data database; membutuhkan `DATABASE_URL`. |

Pengujian unit mencakup perhitungan modal, tanggal, bahan, biaya, prioritas, OCR, integrasi BI, format rupiah, onboarding, buku kas, resep AI, dan pencocokan kompetitor.

QA browser tersedia di `takar/scripts/qa-browser.mjs`. Jalankan hanya menggunakan akun uji dan database yang memang disiapkan untuk pengujian karena skrip tersebut membuat serta menghapus data uji.

## Deployment

Aplikasi dapat di-deploy melalui Vercel dengan konfigurasi berikut:

| Pengaturan | Nilai |
|---|---|
| Production Branch | `main` |
| Framework Preset | Next.js |
| Root Directory | `takar` |
| Install Command | `npm ci` |
| Build Command | `npm run build` |
| Function Region | `bom1` |

Tambahkan environment variables dari `takar/.env.example` pada Vercel Project Settings. Pastikan:

- `TAKAR_DEMO_MODE=false` untuk deployment produksi.
- `CRON_SECRET` menggunakan nilai acak yang kuat.
- `DATABASE_URL` menggunakan transaction pooler Supabase pada port `6543`.
- Jika koneksi database produksi menggunakan `DATABASE_SSL_CA`, sertifikat CA harus disediakan melalui environment dan konfigurasi SSL mengikuti panduan aplikasi.

Vercel Cron menjalankan proses pembaruan harga melalui endpoint `/api/cron/harian` setiap hari pukul **13:30 WIB** (06:30 UTC). Cron menggunakan `CRON_SECRET` sebagai bearer token dan dijalankan pada deployment Production.

## Aturan bisnis penting

Dua aturan berikut merupakan bagian inti dari perhitungan produk dan harus dipertahankan saat melakukan perubahan kode.

**1. Bahan penyebab ditentukan berdasarkan kontribusi rupiah (BR-04).**

Sistem memilih bahan yang memberikan kontribusi kenaikan modal terbesar dalam nilai rupiah, bukan bahan dengan persentase kenaikan harga tertinggi. Aturan ini memastikan rekomendasi relevan terhadap komposisi resep masing-masing warung. Detail tersedia di [SRS — BR-04](docs/06-SRS.md).

**2. Resep dicatat berdasarkan sekali masak (FR-09).**

Input resep mengikuti cara pemilik warung bekerja, misalnya *"2 kg ayam menghasilkan 8 porsi"*. Pemilik tidak diwajibkan menghitung sendiri takaran untuk setiap porsi. Detail tersedia di [SRS](docs/06-SRS.md).

---

## Dokumentasi

Dokumentasi produk dan teknis tersedia di folder [`docs/`](docs/).

| Dokumen | Isi |
|---|---|
| [01 — Product](docs/01-PRODUCT.md) | Latar belakang, tujuan, segmentasi pengguna, dan posisi produk. |
| [02 — Architecture](docs/02-ARCHITECTURE.md) | Arsitektur sistem, database, API, dan integrasi BI. |
| [03 — Team](docs/03-TEAM.md) | Pembagian peran dan kepemilikan pekerjaan tim. |
| [04 — Execution](docs/04-EXECUTION.md) | Ruang lingkup, timeline, demo, risiko, dan rencana eksekusi. |
| [05 — PRD](docs/05-PRD.md) | Product requirements, persona, job stories, dan prioritas fitur. |
| [06 — SRS](docs/06-SRS.md) | Kebutuhan fungsional, non-fungsional, dan aturan bisnis. |
| [07 — UX](docs/07-UX.md) | Prinsip pengalaman pengguna dan rancangan antarmuka. |
| [08 — AI Use Case](docs/08-AI-USECASE.md) | Peran AI dan batas penggunaannya dalam aplikasi. |
| [09 — Cara Pakai](docs/09-CARA-PAKAI.md) | Panduan penggunaan untuk pemilik warung. |
| [10 — AI Validation](docs/10-AI-VALIDATION.md) | Rencana validasi fitur AI. |
| [11 — Plan Input Bahan](docs/11-PLAN-INPUT-BAHAN.md) | Rencana pengembangan input bahan. |
| [12 — PRD LabaLokal](docs/12-PRD-LabaLokal.md) | PRD gabungan dan pembagian kerja. |
| [13 — TECHCOMFEST 2027](docs/13-TECHCOMFEST-2027.md) | Brief kompetisi, skenario demo, dan pembagian kerja. |
| [AI Process](docs/AI-PROCESS.md) | Catatan penggunaan AI tools selama pengembangan. |
| [Design Brief & Guideline](design/) | Brief dan panduan visual aplikasi. |

---

<p align="center">
  Dikembangkan untuk membantu warung lokal mengambil keputusan usaha berdasarkan data.
</p>
