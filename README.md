# RacikKilat
Generator ide masakan dari isi kulkas. Dibuat oleh WK Studio.

## 1. Pasang di GitHub Pages
1. Buat repository baru, unggah semua file di folder ini (kecuali folder `worker` boleh ikut, isinya tidak rahasia).
2. Settings > Pages > Deploy from a branch > `main` > `/ (root)` > Save.
3. Buka `https://USERNAME.github.io/NAMA-REPO`.

## 2. Aktifkan Chef AI (Gemini) tanpa membocorkan API key
File di GitHub Pages bisa dibaca siapa saja, jadi API key TIDAK boleh ditaruh di `index.html`. Pakai Cloudflare Worker (gratis) sebagai perantara:
1. Buat API key baru di https://aistudio.google.com/apikey
2. Cloudflare Dashboard > Workers & Pages > Create > Hello World > Edit code, tempel isi `worker/worker.js`.
3. Ubah `ALLOW` menjadi `https://USERNAME.github.io`, lalu Deploy.
4. Settings > Variables and Secrets > Add > tipe **Secret**, nama `GEMINI_API_KEY`, isi dengan API key. Deploy ulang.
5. Salin URL worker (`https://racikkilat-ai.xxx.workers.dev`), tempel ke `const AI_URL=""` di `index.html`, commit.

Selama `AI_URL` kosong, tombol Chef AI tersembunyi dan aplikasi tetap jalan dengan resep bawaan.

## Keamanan
- Jangan pernah commit API key. Kalau pernah tertulis di chat, dokumen, atau repo, hapus dan buat yang baru.
- Pengecekan Origin hanya menahan penyalahgunaan dari browser. Tambahkan Rate Limiting rule di Cloudflare supaya kuota gratis tidak dihabiskan orang lain.
