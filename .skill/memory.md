# Project memory

## Product intent & audience

- Landing page untuk lembaga kursus "Nusantara Tech" yang membuka program pendidikan vokasi 1 tahun dengan kurikulum berstandar perusahaan.
- Target audiens: calon peserta didik vokasi (usia kerja/muda) yang ingin siap kerja; juga calon mitra industri (implisit).
- Output teknis: HTML + CSS + JS vanilla (tanpa framework), di-build sebagai situs statis.

## Brand personality & voice

- Bernama "Nusantara Tech" (placeholder nama yang dipakai saat generate; belum dikonfirmasi user).
- Nada: profesional namun ramah dan memotivasi, berfokus pada kesiapan kerja dan hasil karier.

## Visual design & UX direction

- Warna utama: oranye (karakter oren), diterapkan konsisten pada tombol, gradien, hingga footer gelap sebagai kontras.
- Estetika: bersih, modern, minimalis dengan whitespace lega.
- Animasi/transisi kaya tapi ringan: hero blob bergerak, angka statistik menghitung naik, kartu program hover, reveal on scroll, accordion.
- Aksesibilitas/performa: menghormati `prefers-reduced-motion` (kurangi gerakan); fokus menjaga bobot animasi tetap ringan.
- Komponen/section yang sudah ada: hero + badge "Pendaftaran Dibuka", 4 kartu program keahlian (Software Engineering, Data Analytics, Cloud & Network, Digital Marketing), keunggulan kurikulum (70% praktik, mentor praktisi, sertifikasi BNSP, penyaluran kerja), accordion kurikulum 12 bulan, alur pendaftaran 4 langkah, testimoni alumni, FAQ, form pendaftaran dengan validasi + notifikasi sukses, nav mobile, tombol kembali ke atas.

## Decisions, constraints & rationale

- Stack vanilla HTML/CSS/JS (permintaan eksplisit user), situs statis tanpa backend.
- Formulir pendaftaran saat ini hanya menampilkan pesan sukses di layar — belum ada penyimpanan data/backend.
- Isi konten (nama program, keahlian, kurikulum, alur pendaftaran, testimoni, FAQ) adalah placeholder yang di-generate, belum dikonfirmasi user.

## Open questions & assumptions

- Nama resmi lembaga belum dikonfirmasi ("Nusantara Tech" dipakai sementara).
- Apakah data pendaftar perlu disimpan ke database agar bisa dilihat tim admin? (sudah ditawarkan ke user, belum ada jawaban).
- Detail program (harga, jadwal, lokasi/on-site vs online, daftar mitra perusahaan) belum ada dan mungkin perlu dilengkapi.
- Asumsi: Bahasa Indonesia sebagai bahasa utama situs.