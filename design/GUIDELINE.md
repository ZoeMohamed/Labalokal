# Panduan Desain — LabaLokal

Dokumen ini menjadi acuan visual untuk aplikasi LabaLokal. Arah desainnya adalah **Leaf & Paper**: hangat, tenang, editorial, dan fungsional. Antarmuka harus terasa seperti alat bantu usaha yang dibuat dengan cermat, bukan dashboard SaaS dari template.

## Prinsip visual

- **Informasi lebih penting daripada dekorasi.** Jangan menambah grafik, badge, warna, atau card jika tidak membantu keputusan pengguna.
- **Satu hierarki yang jelas.** Angka keuntungan, masalah utama, dan tindakan berikutnya harus mudah ditemukan.
- **Gunakan ruang, bukan kotak.** Utamakan whitespace dan divider lembut. Jangan membungkus setiap kelompok teks dengan card.
- **Hangat, bukan vintage.** Nuansa kertas dan bahan pangan hadir melalui warna, bukan ilustrasi dekoratif atau tekstur berlebihan.
- **Aksesibel di ponsel.** Target sentuh minimal 44 × 44 px, teks cukup besar, dan status tidak dibedakan hanya lewat warna.

## Palet warna

| Token | Nilai | Kegunaan |
|---|---|---|
| Warm Paper | #F7F3E9 | Latar aplikasi |
| Soft White | #FFFEFB | Surface dan panel |
| Leaf Green | #285B43 | Merek, tombol utama, navigasi aktif |
| Leaf Tint | #EAF0E8 | Latar lembut untuk navigasi dan konfirmasi |
| Terracotta | #C47756 | Aksen visual terbatas, bukan status |
| Charcoal | #252923 | Teks utama |
| Warm Border | #E4DED1 | Garis pemisah dan border |
| Amber | #805914 | Menu yang perlu diperiksa |
| Brick | #A04336 | Menu rugi |

Hijau adalah warna merek, bukan penanda kondisi menu sehat. Menu yang sehat menggunakan teks netral. Amber dan brick hanya digunakan saat ada kondisi yang perlu perhatian. Jangan memasangkan hijau dan merah sebagai satu-satunya pembeda status.

## Tipografi

Gunakan **IBM Plex Sans** untuk judul dan isi, serta **IBM Plex Mono** hanya untuk data angka yang membutuhkan perataan. Jangan mencampur lebih dari dua keluarga font.

| Peran | Ukuran panduan |
|---|---:|
| Judul halaman | 30–42 px |
| Judul bagian | 20–24 px |
| Judul komponen | 16–18 px |
| Isi | 14–16 px |
| Keterangan | 12–13 px |
| Angka utama | 28–48 px |

Angka uang harus lebih menonjol daripada labelnya. Aktifkan tabular numerals untuk nilai rupiah.

## Bentuk dan ritme

- Radius input dan tombol: 10–13 px.
- Radius panel utama: 16–20 px.
- Border: 1 px, warna warm border.
- Bayangan: sangat ringan, hanya untuk memisahkan surface bila diperlukan.
- Jarak utama mengikuti kelipatan 4: 8, 12, 16, 24, 32, dan 40 px.
- Tombol utama maksimal satu per konteks.
- Ikon memakai Lucide stroke dengan ukuran 18–20 px dan ketebalan konsisten.

## Pola antarmuka

### Dashboard
Mulai dari kondisi warung dan hal yang perlu diperhatikan. Letakkan daftar menu setelah ringkasan. Kas warung adalah informasi pendukung, bukan fokus terbesar di bagian atas.

### Daftar menu
Gunakan baris horizontal yang mudah dipindai. Tampilkan nama, bahan paling berpengaruh, untung per porsi, dan status dalam satu hirarki yang jelas. Hindari grid card tebal untuk daftar panjang.

### Detail menu
Angka keuntungan menjadi fokus. Penjelasan bahan penyebab perubahan biaya diberi ruang yang cukup dan menggunakan bahasa sehari-hari. Rincian modal ditampilkan sebagai daftar yang mudah dibandingkan.

### Formulir
Label harus menjelaskan tindakan dengan bahasa pemilik warung. Input memiliki ukuran sentuh memadai dan fokus yang terlihat. Perkiraan yang tidak perlu diubah ditampilkan sebagai informasi, bukan input disabled.

## Hindari

- Gradient dekoratif, glassmorphism, dan blur yang tidak punya fungsi.
- Card bersarang atau border tebal di setiap elemen.
- Badge untuk setiap status, angka, dan label biasa.
- Warna neon, gradient hijau, atau palet status hijau-merah.
- Font display yang terlalu geometris atau kombinasi banyak font.
- Placeholder yang menggantikan label formulir.
- Grafik yang hanya memperindah tampilan tanpa membantu keputusan.

## Pemeriksaan sebelum merge

1. Uji halaman pada lebar 375 px, 768 px, dan desktop.
2. Pastikan semua angka rupiah terbaca dan tidak terpotong.
3. Pastikan status tetap dapat dikenali tanpa warna.
4. Pastikan tombol dan kontrol dapat digunakan dengan keyboard.
5. Periksa kontras foreground/background terhadap WCAG 2.1 AA.
6. Pastikan perubahan presentasi tidak mengubah business logic dan alur penyimpanan data.
