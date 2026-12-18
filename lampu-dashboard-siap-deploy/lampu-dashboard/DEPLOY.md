# Panduan Deploy Otomatis (GitHub + Vercel)

1. Ekstrak folder ini lalu upload ke repository GitHub baru.
2. Buka https://vercel.com -> Add New Project -> Import repository GitHub tersebut.
3. Klik Deploy (pengaturan Next.js otomatis terdeteksi).
4. Setelah selesai, Anda langsung mendapatkan link HTTPS publik yang otomatis ter-update setiap kali Anda push perubahan ke GitHub.

Catatan:
- Middleware autentikasi login sudah dinonaktifkan di `middleware.ts` sehingga API `/api/state` dan `/api/action` bisa langsung diakses tanpa login.
