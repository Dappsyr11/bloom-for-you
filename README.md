# Bloom for You

Buat buket bunga digital, tulis pesan, lalu kirim lewat link.

Stack: React 19 + Vite + Tailwind CSS v4 + TypeScript.

## Jalankan di komputer

Butuh Node.js 20.19+ (disarankan 22).

```bash
npm install
npm run dev        # buka http://localhost:5173
```

## Build production

```bash
npm run build      # hasil di folder dist/
npm run preview    # cek hasil build di http://localhost:4173
```

> Jangan buka `index.html` atau `dist/index.html` dengan double-click. Aplikasi
> harus lewat server (`npm run dev` / `npm run preview`), kalau tidak halaman kosong.

## Deploy ke Vercel

1. Push folder ini ke GitHub.
2. Di vercel.com: **Add New → Project → Import** repo tersebut.
3. Framework otomatis terdeteksi sebagai **Vite** (Build: `npm run build`, Output: `dist`). Klik **Deploy**.
4. Domain sendiri: **Project → Settings → Domains → Add**, lalu atur DNS sesuai petunjuk Vercel.

Link hadiah (`?gift=...`) dibuat dari alamat situs yang sedang dibuka, jadi otomatis
memakai domain kamu setelah di-deploy.
