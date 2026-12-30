# KOS-KOSAN — Horror Survival

Game horror 3D sederhana berbasis browser menggunakan Three.js. Bisa di-host gratis dengan GitHub Pages.

## Cara menjalankan di komputer

Karena `game.js` menggunakan JavaScript module, jalankan melalui server lokal (jangan membuka `index.html` langsung dengan `file://`).

Cara mudah:
1. Install ekstensi **Live Server** di Visual Studio Code.
2. Buka folder proyek.
3. Klik kanan `index.html` → **Open with Live Server**.

Atau gunakan Python:
```bash
python -m http.server 8000
```
Lalu buka `http://localhost:8000`.

## Upload ke GitHub Pages

1. Buat repository baru di GitHub, misalnya `kos-kosan-horror`.
2. Upload `index.html`, `style.css`, `game.js`, dan `README.md` ke root repository.
3. Buka **Settings → Pages**.
4. Pada **Build and deployment**, pilih **Deploy from a branch**.
5. Pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
6. Tunggu proses deploy. GitHub akan memberikan alamat website Pages repository-mu.

## Kontrol

- **W / A / S / D** atau tombol panah: bergerak
- **Mouse**: melihat ke sekeliling
- **Shift**: berlari
- **E**: mengambil item / menggunakan gerbang
- **Klik layar**: mengaktifkan kontrol mouse
- **ESC**: melepas pointer lock

Kontrol sentuh dasar tersedia untuk ponsel.

## Catatan

- Game mengambil Three.js dari CDN jsDelivr, jadi pemain membutuhkan koneksi internet.
- Ini adalah prototype awal: peta, penjaga, item, dan kondisi menang/kalah sudah berjalan, tetapi belum memakai model 3D eksternal atau sistem suara.
- Kamu bebas mengembangkan model kos, puzzle, animasi, dan efek suara lebih lanjut.
