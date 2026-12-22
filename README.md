# Suitmedia Frontend Developer Intern — Ideas Page

Project React + Vite untuk membuat ulang halaman Ideas Suitmedia.

## Fitur
- Header fixed: menghilang saat scroll ke bawah dan muncul saat scroll ke atas.
- Active menu pada Ideas.
- Banner dengan potongan bawah miring dan efek parallax.
- Data artikel diambil dari API Suitmedia.
- Sorting terbaru/terlama.
- Show per page: 10, 20, 50.
- Pagination dan status jumlah artikel.
- Preferensi page, page size, dan sorting tersimpan di URL serta localStorage.
- Thumbnail konsisten (4:3), lazy loading, dan judul maksimal 3 baris.
- Responsive untuk desktop dan mobile.

## Menjalankan di komputer
Pastikan Node.js versi LTS sudah terpasang.

```bash
npm install
npm run dev
```

Buka alamat lokal yang muncul di terminal, biasanya `http://localhost:5173`.

## Build untuk production
```bash
npm run build
npm run preview
```

## API
Endpoint yang digunakan:
`https://suitmedia-backend.suitdev.com/api/ideas`

Parameter:
- `page[number]`
- `page[size]`
- `append[]=small_image`
- `append[]=medium_image`
- `sort=-published_at` untuk terbaru
- `sort=published_at` untuk terlama

Proxy development diatur di `vite.config.js`. Rewrite untuk deployment Vercel diatur di `vercel.json`.

## Deploy ke Vercel
1. Push project ke repository GitLab.
2. Buka Vercel dan pilih **Add New → Project**.
3. Import repository GitLab (izinkan akses jika diminta).
4. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
5. Deploy, lalu tes sorting, page size, pagination, dan refresh halaman.

## Catatan sebelum dikumpulkan
- Pastikan API bisa diakses dari jaringan yang digunakan.
- Periksa apakah nama field gambar dan struktur response API sesuai dengan data yang dikembalikan. Komponen sudah mendukung response umum berbentuk `data` dan `data.attributes`.
- Ganti visual banner jika perusahaan menyediakan aset banner resmi.
- Tambahkan URL repository GitLab dan URL deployment Vercel pada kolom jawaban test.
