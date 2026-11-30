# Petualangan Si Kiko

**Petualangan Si Kiko — Adventure World** adalah game platformer 2D berbasis browser yang dibuat dengan Phaser 3 dan Vite. Pemain mengendalikan Kiko bersama Rubi, rubah pendampingnya, untuk melewati rintangan, mengumpulkan koin dan bintang, serta mencapai portal keluar di setiap level.

## Isi permainan

- **50 level dalam 5 dunia:** Hutan Ceria (1–10), Pegunungan Ajaib (11–20), Negeri Es (21–30), Gurun Misterius (31–40), dan Gunung Berapi (41–50).
- **Pertarungan boss** di level 10, 20, 30, 40, dan 50.
- **Tantangan platformer** seperti duri, jurang, platform bergerak, lantai rapuh atau menghilang, jembatan tali, pasir hisap, es licin, arus, batu atau bola salju bergulir, dan jebakan.
- **Koin, peti, checkpoint, ruang rahasia,** serta power-up seperti perisai, lompatan super, magnet koin, peningkat kecepatan, hati tambahan, dan Star Power.
- **Toko** untuk membeli kostum, aksesori Rubi, tambahan hati, magnet koin, dan perisai awal level menggunakan koin dalam permainan.
- **Koleksi** untuk melihat hadiah harian, pencapaian, dan ensiklopedia monster.
- Progres level, koin, item, dan pengaturan disimpan di **penyimpanan lokal browser** (`localStorage`), sehingga data tersimpan pada browser/perangkat yang digunakan.

## Pembaruan versi

- Tampilan dan area permainan menyesuaikan ukuran layar, termasuk saat perangkat diputar, jendela browser diubah ukurannya, atau mode layar penuh diaktifkan.
- Game dapat dimainkan dalam orientasi portrait maupun landscape. Kontrol sentuh dapat diatur ke mode otomatis, selalu tampil, atau disembunyikan.
- Menu Pengaturan menyediakan kontrol volume musik dan efek suara, tombol layar penuh (jika didukung browser), serta opsi reset progres pemain.

Mainkan versi web di [game-kiko.vercel.app](https://game-kiko.vercel.app).

Tujuan utama setiap level adalah mencapai portal keluar sambil menghindari bahaya dan musuh. Selesaikan misi level dan kumpulkan koin serta bintang untuk membuka progres dan hadiah.

## Kontrol

| Aksi | Komputer | Layar sentuh |
|---|---|---|
| Bergerak | Panah kiri/kanan atau `A` / `D` | Tombol kiri/kanan di layar |
| Lompat dan double jump | `Spasi`, panah atas, atau `W` | Tombol lompat di layar |
| Jeda / lanjutkan | `Esc` atau `P` | Tombol jeda pada HUD |

Double jump dilakukan dengan menekan tombol lompat lagi saat Kiko masih di udara. Di perangkat layar sentuh, kontrol dapat mengikuti deteksi perangkat secara otomatis atau diubah melalui menu Pengaturan. Tampilan menyesuaikan orientasi layar; landscape memberi ruang bermain yang lebih lebar.

## Menjalankan secara lokal

Persyaratan: Node.js dan npm.

```bash
npm install
npm run dev
```

Vite akan menampilkan alamat lokal untuk dibuka di browser. Untuk membuat build produksi:

```bash
npm run build
npm run preview
```

## Teknologi

- [Phaser 3](https://phaser.io/) — game dan fisika 2D
- [Vite](https://vite.dev/) — server pengembangan dan build
