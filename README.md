# SMTP Tester

CLI sederhana untuk membantu menguji kredensial SMTP dan mengirim email uji menggunakan Nodemailer. Aplikasi ini membaca konfigurasi dari file `.env` atau variabel lingkungan, dan dapat dioverride langsung melalui opsi CLI.

## Fitur

- Verifikasi koneksi SMTP dan kredensial secara cepat (`npm run verify`).
- Kirim email uji dengan subject dan konten kustom.
- Override seluruh konfigurasi melalui variabel lingkungan atau opsi CLI seperti `--to`, `--subject`, dan lain-lain.
- Dukungan `dotenv`, sehingga mudah disesuaikan antar lingkungan tanpa mengubah kode.

## Prasyarat

- Node.js 18 atau lebih baru.
- Akses ke server SMTP beserta kredensialnya.

## Instalasi

1. Clone atau salin repositori ini.
2. Jalankan `npm install` untuk menginstal dependensi.

## Konfigurasi

Buat file `.env` berdasarkan contoh berikut (`.env.example` juga tersedia di repo ini):

```
MAIL_HOST=smtp.zoho.com
MAIL_PORT=465
MAIL_SECURE=true
MAIL_USER=nama@domain.com
MAIL_PASS=app_password
MAIL_FROM=nama@domain.com
MAIL_FROM_NAME=Nama Pengirim
MAIL_TO=cek@domain.com
MAIL_SUBJECT=Tes SMTP
MAIL_TEXT=Halo dari Nodemailer via SMTP
# MAIL_HTML=<p>Halo dari Nodemailer via SMTP</p>
```

Catatan:

- `MAIL_SECURE` otomatis bernilai `true` bila port yang digunakan 465. Atur ke `false` untuk port 587 / STARTTLS.
- `MAIL_TO` dan `MAIL_FROM` akan default ke `MAIL_USER` apabila tidak diisi.

## Cara Pakai

Verifikasi koneksi tanpa mengirim email:

```bash
npm run verify
```

Verifikasi + kirim email uji menggunakan konfigurasi pada `.env`:

```bash
npm start
```

Override konfigurasi langsung via CLI (berguna untuk mencoba tujuan atau konten lain tanpa mengubah `.env`):

```bash
npm start -- --to=ops@example.com --subject="Tes SMTP" --text="Halo dari CLI"
```

Menampilkan bantuan lengkap opsi CLI:

```bash
node index.js --help
```

## Opsi CLI yang Tersedia

- `--host`, `--port`, `--user`, `--pass`
- `--from`, `--from-name`
- `--to`
- `--subject`, `--text`, `--html`
- `--secure=true|false`
- `--verify-only` / `--no-send`
- `--help`

Semua opsi di atas akan menggantikan nilai dari variabel lingkungan bila diberikan.

## Troubleshooting

- Pastikan kredensial SMTP yang digunakan sudah benar dan mail server mengizinkan koneksi dari jaringan Anda.
- Untuk port 587, biasanya `MAIL_SECURE=false` dan server akan melakukan upgrade ke TLS otomatis.
- Jika percobaan gagal, periksa pesan error yang ditampilkan oleh CLI untuk detail tambahan (misal kesalahan autentikasi atau koneksi timeout).
- Error `553 Sender is not allowed to relay emails` dari Zoho biasanya berarti alamat `MAIL_FROM` belum diizinkan. Samakan `MAIL_FROM` dengan `MAIL_USER`, atau pastikan alias/relay eksternal sudah disetujui di Zoho Mail Admin.

Semoga bermanfaat!
