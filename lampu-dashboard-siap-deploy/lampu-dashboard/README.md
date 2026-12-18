# Dashboard Kontrol Lampu

Next.js + TypeScript. Data disimpan di `data/db.json`, jadwal dijalankan server (WIB, dicek tiap 15 detik).

## Menjalankan
```bash
npm install
cp .env.example .env     # isi ADMIN_PASSWORD dan SESSION_SECRET
npm run dev              # http://localhost:3000
# produksi: npm run build && npm start
```
Tanpa `.env`, password bawaan adalah `admin123` (hanya untuk uji coba).

## Menyambungkan hardware asli
Buka `lib/core.ts`. Perangkat dikendalikan lewat `DeviceController` (sekarang `Simulated`, hanya mencetak log).
Buat kelas baru dengan method `apply(d)` yang mengirim perintah ke ESP32/relay (MQTT atau HTTP, misalnya
`fetch('http://<ip-esp32>/relay?id='+d.id+'&state='+(d.on?1:0))`), lalu ganti `export const controller`. UI tidak perlu diubah.
Tambahkan field seperti `ip` atau `topic` di tipe `Device` (`lib/db.ts`) bila tiap perangkat punya alamat sendiri.

## Catatan
- Server harus berjalan terus agar jadwal aktif (jangan pakai hosting serverless).
- Font Inter dimuat dari Google Fonts; tanpa internet, tampilan memakai font sistem.
