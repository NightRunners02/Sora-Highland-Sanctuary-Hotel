<div align="center">

# SORA HIGHLAND SANCTUARY

### *Hakone Highlands · Kanagawa, Japan — Est. 1926*

**Website boutique ryokan & alpine onsen sanctuary berarsitektur editorial dengan pengalaman penceritaan horizontal (*day-to-starlight*), pemetaan kawasan interaktif, simulasi reservasi 5 tahap, ekspor itinerary PDF, mode pagi/malam berikon, serta terjemahan instan 5 bahasa.**

<br />

![React](https://img.shields.io/badge/React-19.3.1-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-8.4.2-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-7.18.7-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white)
![pdf-lib](https://img.shields.io/badge/pdf--lib-1.17.1-C83728?style=for-the-badge&logo=adobeacrobatreader&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ESM-F7DF1E?style=for-the-badge&logo=javascript&logoColor=111614)

![Languages](https://img.shields.io/badge/Languages-5_(EN_·_ID_·_JA_·_FR_·_ZH)-273D36?style=flat-square)
![Theme](https://img.shields.io/badge/Theme-Morning_%2F_Night_Mode-111614?style=flat-square)
![Motion](https://img.shields.io/badge/Motion-GPU_Composited_%26_Reduced_Motion_Ready-535D3D?style=flat-square)
![Export](https://img.shields.io/badge/Export-Standalone_PDF_%26_Print_CSS-123947?style=flat-square)
![Responsive](https://img.shields.io/badge/Design-Responsive_Desktop_%26_Mobile-98A87E?style=flat-square)
![Status](https://img.shields.io/badge/Status-Production_Ready-2E7D32?style=flat-square)
![Version](https://img.shields.io/badge/Version-2.0.0-C83728?style=flat-square)

<br />

[Gambaran Umum](#-gambaran-umum) · [Fitur Utama](#-fitur-utama) · [Arsitektur Folder](#-arsitektur-folder) · [Teknologi](#-teknologi-yang-digunakan) · [Instalasi](#-instalasi--menjalankan-proyek) · [Daftar Rute](#-daftar-rute-aplikasi) · [Daftar Pustaka](#-daftar-pustaka)

</div>

---

## 📖 Gambaran Umum

**SORA HIGHLAND SANCTUARY** adalah aplikasi web *single-page* (SPA) bergaya majalah editorial (*editorial monograph*) untuk sebuah resor mata air panas (*onsen*) fiktif di dataran tinggi Hakone, Kanagawa, Jepang. Aplikasi ini menggabungkan narasi visual dari fajar hingga malam berbintang (*Mist to Starlight*) dengan fungsionalitas perencanaan perjalanan yang lengkap—semuanya berjalan cepat di sisi klien (*client-side*) tanpa ketergantungan backend.

---

## ✨ Fitur Utama

### 1. Pengalaman Horizontal *Day-to-Starlight* & *Interactive Dial*
- Halaman utama menggunakan mesin gulir horizontal halus (`src/utils/scroll.js`) yang memandu pengunjung melewati 8 babak waktu: **07:00 Daybreak** hingga **23:00 Starlight**.
- **Dial Orbit Interaktif** (`src/components/Day.jsx`) memungkinkan pengguna melompat langsung ke babak hari mana pun dengan klik atau geser (*pointer drag*).
- Dilengkapi layar pembuka (*loader*) interaktif beranimasi daun jendela (*shoji shutter reveal*) dengan interaksi hembusan angin saat diketuk.

### 2. Sistem Terjemahan Instan 5 Bahasa (`src/i18n/` & `src/context/LangContext.jsx`)
- Pemilih bahasa berbentuk *dropdown* elegan di bilah navigasi dengan indikator centang aktif dan penutupan otomatis via `Esc` atau klik di luar area.
- Mendukung **5 bahasa lengkap** yang langsung menerjemahkan **seluruh isi situs** secara *real-time* (header, menu, footer, halaman utama, seluruh 8 kamar/suite, 5 pengalaman, 3 penawaran, 4 panduan Hakone, 10 catatan jurnal, galeri, peta, reservasi, kalender, hingga itinerary PDF):

| Kode | Bahasa | Nama Lokal | Format Tanggal (*Locale*) |
| :--- | :--- | :--- | :--- |
| `en` | Inggris | English | `en-US` |
| `id` | Indonesia | Bahasa Indonesia | `id-ID` |
| `ja` | Jepang | 日本語 | `ja-JP` |
| `fr` | Prancis | Français | `fr-FR` |
| `zh` | Mandarin | 中文 | `zh-CN` |

- Pilihan bahasa tersimpan otomatis di `localStorage` (`sora_lang`) serta menyinkronkan atribut `<html lang="...">` dan judul dokumen (`document.title`).

### 3. Mode Pagi & Malam Berikon (*Icon-Only Theme Toggle*)
- Tombol pengubah tema **khusus ikon** (bulan/matahari) tanpa label teks untuk tampilan navigasi yang bersih dan minimalis (`src/components/ThemeToggle.jsx`).
- Transisi halus berbasis *cross-fade* warna latar, tipografi, garis batas, dan filter gambar melalui `ThemeContext`.
- Palet malam dikurasi khusus (*dark cedar* `#111614`, *warm paper ink* `#f1ece0`, *lantern gold*, *sage olive* `#9fb286`, dan *vermilion* `#e46350`) dengan kontras yang nyaman dibaca serta sinkronisasi `<meta name="theme-color">`.

### 4. Sistem Animasi Profesional (*GPU-Composited Motion System*)
- Seluruh animasi dipusatkan pada `src/styles/animations.css` menggunakan properti ramah GPU (`transform`, `opacity`, `filter`):
  - **Ken Burns Motion** lembut pada gambar sampul utama.
  - **Transisi Lintas Bahasa & Tema** yang halus tanpa kedipan kasar.
  - **Staggered Reveal** untuk elemen editorial, baris direktori, dan menu navigasi layar penuh.
  - **Icon Morphing** berotasi pada tombol matahari/bulan serta animasi *pop-in* pada menu dropdown bahasa dan centang aktif.
  - **Photo Hover Depth**, tombol magnetik halus (`src/components/Effects.jsx`), garis bawah tautan animasi (*sweep underline*), dan *backdrop* dialog yang lembut.
  - Sepenuhnya mematuhi preferensi aksesibilitas `prefers-reduced-motion: reduce`.

### 5. Direktori Suite, Denah Interaktif & Simulasi Reservasi 5 Tahap
- **8 Suite & Kamar**: *Hinoki, Kaze, Asahi, Take, Sakura, Fuji, Sora,* dan *Sanctuary*, lengkap dengan filter kategori (*All, Rooms, Suites, For four*), pratinjau hover, galeri *lightbox*, serta **denah ruang interaktif** (`ExplorePlan`).
- **Alur Reservasi 5 Tahap** (`src/pages/Booking.jsx`):
  1. Pemilihan tanggal dengan kalender kustom (*multi-locale*) & jumlah tamu.
  2. Penyaringan kamar yang tersedia secara dinamis.
  3. Penambahan pengalaman/aktivitas (*optional outings*).
  4. Ringkasan biaya terperinci per malam beserta potongan promo.
  5. Form konfirmasi pratinjau & tanda terima kode reservasi siap cetak.

### 6. Perencana Itinerary & Ekspor PDF / Cetak Browser
- Pengunjung dapat menyimpan kamar, restoran, onsen, aktivitas, dan destinasi panduan menggunakan tombol pita (*ribbon save*).
- Tersedia **rencana retret 3 hari bawaan** sebagai contoh instan agar pengunjung dapat langsung mencoba fitur cetak/PDF.
- **Dua opsi ekspor PDF** (`src/pages/Itinerary.jsx` & `src/utils/postcard.js`):
  - **Unduh PDF Mandiri** menggunakan `pdf-lib` (multi-halaman lengkap dengan *fallback* kanvas agar tetap andal).
  - **Cetak / Simpan sebagai PDF** melalui dialog cetak browser dengan *stylesheet* `@media print` khusus dan spanduk merek cetak (*print-only banner*).

### 7. Peta Kawasan Interaktif (*Estate Atlas*)
- Peta ilustratif 6 titik lokasi dengan dukungan **mode siang/malam**, **zoom 100%–300%**, *pan/drag* dengan *pointer capture*, jalur animasi SVG, lentera berpendar, dan tautan langsung ke setiap ruangan.

---

## 🗂 Arsitektur Folder

Struktur direktori `src/` dirancang modular berdasarkan tanggung jawab (*separation of concerns*) agar mudah dikembangkan dan dipelihara:

```text
/
├── index.html                  # Dokumen HTML utama & metadata SEO
├── metadata.json               # Identitas aplikasi (Sora Highland Sanctuary)
├── package.json                # Konfigurasi skrip & dependensi
├── vite.config.js              # Konfigurasi bundler Vite
├── README.md                   # Dokumentasi proyek & daftar pustaka
├── public/
│   └── marvena.svg             # Ikon vektor situs
└── src/
    ├── main.jsx                # Entry point aplikasi, router, header & provider
    ├── context/                # State global aplikasi (React Context API)
    │   ├── LangContext.jsx     # Provider 5 bahasa & helper lokalisasi data
    │   └── ThemeContext.jsx    # Provider mode pagi/malam & persistensi tema
    ├── i18n/                   # Kamus terjemahan lengkap per bahasa
    │   ├── index.js            # Konfigurasi daftar bahasa, locale map & registry
    │   ├── en.js               # Bahasa Inggris (English)
    │   ├── id.js               # Bahasa Indonesia
    │   ├── ja.js               # Bahasa Jepang (日本語)
    │   ├── fr.js               # Bahasa Prancis (Français)
    │   └── zh.js               # Bahasa Mandarin (中文)
    ├── components/             # Komponen UI lintas halaman
    │   ├── Day.jsx             # Logika babak waktu & komponen Dial interaktif
    │   ├── Effects.jsx         # Observer tinta, efek magnetik & kursor kustom
    │   ├── LangToggle.jsx      # Dropdown pemilih 5 bahasa beranimasi
    │   ├── Loader.jsx          # Layar pemuat shoji shutter interaktif
    │   ├── ThemeToggle.jsx     # Tombol mode pagi/malam khusus ikon (SVG morph)
    │   └── ui.jsx              # Logo, Menu, Footer, Modal, Viewer, Controls, Photo
    ├── pages/                  # Modul halaman & alur fitur utama
    │   ├── Booking.jsx         # Alur simulasi reservasi 5 tahap & kalender
    │   ├── Estate.jsx          # Peta kawasan interaktif (zoom, pan, siang/malam)
    │   ├── Home.jsx            # Beranda penceritaan horizontal day-to-starlight
    │   ├── Itinerary.jsx       # Perencana perjalanan, Save ribbon & ekspor PDF
    │   ├── Pages.jsx           # Story, Dining, Wellness, Beach, Offers, Index, Gallery, Contact
    │   └── Rooms.jsx           # Direktori suite, filter & detail dengan denah SVG
    ├── data/
    │   └── data.js             # Data dasar kamar, aktivitas, promo, panduan, jurnal & format mata uang
    ├── utils/                  # Utilitas non-UI
    │   ├── postcard.js         # Generator dokumen PDF mandiri berbasis pdf-lib
    │   ├── scroll.js           # Mesin gulir horizontal untuk beranda
    │   └── stay.js             # Kalkulasi tanggal, ketersediaan, malam & tarif (Asia/Tokyo)
    └── styles/                 # Lembar gaya CSS modular
        ├── animations.css      # Sistem animasi GPU, dropdown, tombol tema & night mode
        ├── editorial.css       # Grid majalah editorial, direktori & tipografi display
        ├── horizontal.css      # Tata letak panggung horizontal beranda
        ├── illustrated.css     # Gaya ilustrasi, aksen vermilion & elemen visual
        ├── loader.css          # Animasi shoji shutter & layar pemuat awal
        ├── rivieraday.css      # Komponen itinerary, action bar PDF & @media print
        └── style.css           # Variabel dasar palet, tata letak global & responsif
```

---

## 🧰 Teknologi yang Digunakan

| Kategori | Pustaka / Alat | Versi | Fungsi Utama |
| :--- | :--- | :--- | :--- |
| **UI Framework** | `react` & `react-dom` | `^19.3.1` | Komponen fungsional, hooks & rendering SPA |
| **Routing** | `react-router-dom` | `^7.18.7` | Navigasi multi-halaman & parameter URL reservasi |
| **Build Tool** | `vite` | `^8.4.2` | Development server cepat & bundling produksi ESM |
| **PDF Engine** | `pdf-lib` | `^1.17.1` | Pembuatan file PDF itinerary langsung di browser |
| **Typography** | `@fontsource-variable/syne` | `^5.3.1` | Tipografi judul *display* bergaya editorial |
| **Typography** | `@fontsource-variable/dm-sans` | `^5.3.1` | Tipografi tubuh & antarmuka yang bersih |
| **Typography** | `@fontsource/allura` | `^5.3.1` | Aksen kaligrafi tanda tangan & ungkapan penutup |
| **Typography** | `@fontsource/cormorant-garamond` | `^5.3.1` | Aksen serif klasik pelengkap |
| **Styling** | CSS3 Custom Properties | — | Arsitektur tema siang/malam, animasi & cetak PDF |
| **Types** | `@types/node` | `^22.14.0` | Dukungan definisi tipe lingkungan Node.js |

---

## 🚀 Instalasi & Menjalankan Proyek

Pastikan **Node.js** (atau **Bun**) telah terpasang di perangkat Anda.

```bash
# 1. Masuk ke direktori proyek
cd <nama-folder-proyek>

# 2. Pasang seluruh dependensi
npm install
# atau menggunakan bun
bun install

# 3. Jalankan server pengembangan (port 3000)
npm run dev

# 4. Bangun untuk produksi
npm run build

# 5. Pratinjau hasil build produksi
npm run preview
```

Buka browser dan kunjungi **`http://localhost:3000`**.

---

## 🗺 Daftar Rute Aplikasi

| Rute URL | Deskripsi Halaman |
| :--- | :--- |
| `/` | Beranda penceritaan horizontal (*Day-to-Starlight*) |
| `/story` | Sejarah & filosofi SORA Highland Sanctuary sejak 1926 |
| `/rooms` | Direktori 8 kamar & suite dengan filter kategori |
| `/rooms/:slug` | Detail suite (`hinoki`, `kaze`, `asahi`, `take`, `sakura`, `fuji`, `sora`, `sanctuary`) |
| `/dining` | Kaiseki Pavilion, Tea Pavilion & Sora Tea Lounge |
| `/wellness` | Onsen batu vulkanik & daftar perawatan spa hinoki |
| `/beach` | Jalur hutan cedar, dek meditasi Zen & dermaga Danau Ashi |
| `/experiences` | Daftar ekskursi privat bersama pemandu lokal |
| `/offers` | Penawaran menginap musiman (*Stay longer, Lanterns for two, Lake Ashi*) |
| `/destination` | Indeks 4 panduan kawasan Hakone |
| `/destination/:slug` | Artikel panduan (`hakone-shrine`, `lake-ashi`, `open-air-museum`, `sengokuhara`) |
| `/map` | Peta kawasan interaktif 6 titik dengan mode siang/malam |
| `/journal` | Indeks 10 catatan jurnal musiman |
| `/journal/:slug` | Artikel jurnal individual bergaya esai editorial |
| `/gallery` | Arsip visual & *contact sheet* dengan penampil *lightbox* |
| `/contact` | Informasi kedatangan & pembuat draf pesan lokal (`.txt`) |
| `/reservations` | Simulasi reservasi 5 tahap lengkap dengan kalkulasi harga |
| `/itinerary` | Perencana hari perjalanan & ekspor **Unduh / Cetak PDF** |

---

## 🔑 Penyimpanan Lokal (*Client-Side Storage*)

Aplikasi tidak mengirim data pribadi ke server eksternal. Preferensi pengguna disimpan di `localStorage` browser:

| Kunci (`localStorage`) | Isi Data |
| :--- | :--- |
| `sora_theme` | Preferensi tema tampilan (`"light"` atau `"night"`) |
| `sora_lang` | Kode bahasa aktif (`"en"`, `"id"`, `"ja"`, `"fr"`, atau `"zh"`) |
| `sora.itinerary.v1` | Daftar suite, aktivitas, dan penjadwalan hari pilihan pengguna |

> **Catatan**: Fitur formulir kontak (`/contact`) dan konfirmasi reservasi (`/reservations`) bersifat simulasi pratinjau (*demo preview*) di sisi klien—tidak memproses pembayaran ataupun menyimpan data tamu ke server.

---

## ♿ Aksesibilitas & Performa

- **Reduced Motion**: Menghormati pengaturan sistem `prefers-reduced-motion: reduce` dengan mematikan animasi dekoratif dan transisi panjang secara otomatis.
- **Navigasi Keyboard**: Tautan *skip to main content*, fokus terkelola pada `<dialog>`, penutupan menu & *dropdown* bahasa dengan tombol `Escape`, serta atribut `aria-label`, `aria-pressed`, `aria-expanded`, dan `aria-live`.
- **Aset Tipografi Lokal**: Seluruh font dimuat melalui paket `@fontsource` agar konsisten dan bebas pergeseran tata letak (*layout shift*).
- **Kontras Mode Malam**: Variabel CSS dirancang ulang khusus pada tema gelap untuk menjaga keterbacaan teks, input formulir, tombol aksi, dan modal.

---

## 📚 Daftar Pustaka

Berikut adalah referensi dokumentasi resmi, spesifikasi standar web, pustaka perangkat lunak, serta rujukan desain dan tipografi yang digunakan dalam pengembangan **SORA HIGHLAND SANCTUARY**:

1. **Meta Platforms, Inc.** (2025). *React Documentation (v19)*. Diakses dari [https://react.dev](https://react.dev)
2. **Vite Core Team.** (2025). *Vite: Next Generation Frontend Tooling Documentation*. Diakses dari [https://vite.dev](https://vite.dev)
3. **Remix Software, Inc.** (2025). *React Router v7 Documentation*. Diakses dari [https://reactrouter.com](https://reactrouter.com)
4. **Hopding (Andrew Dillon).** (2024). *pdf-lib: Create and Modify PDF Documents in any JavaScript Environment*. Diakses dari [https://pdf-lib.js.org](https://pdf-lib.js.org)
5. **Fontsource Contributors.** (2025). *Fontsource: Self-host Open Source Fonts in Neatly Bundled NPM Packages (Syne Variable, DM Sans Variable, Allura, Cormorant Garamond)*. Diakses dari [https://fontsource.org](https://fontsource.org)
6. **Mozilla Developer Network (MDN).** (2025). *Web APIs, CSS Animations, CSS Custom Properties, `Intl.DateTimeFormat`, `IntersectionObserver`, `ResizeObserver`, dan `localStorage`*. Diakses dari [https://developer.mozilla.org](https://developer.mozilla.org)
7. **World Wide Web Consortium (W3C).** (2023). *Web Content Accessibility Guidelines (WCAG) 2.2*. Diakses dari [https://www.w3.org/TR/WCAG22/](https://www.w3.org/TR/WCAG22/)
8. **World Wide Web Consortium (W3C).** (2024). *CSS Media Queries Level 5 (`prefers-reduced-motion` & `prefers-color-scheme`)*. Diakses dari [https://www.w3.org/TR/mediaqueries-5/](https://www.w3.org/TR/mediaqueries-5/)
9. **World Wide Web Consortium (W3C).** (2024). *WAI-ARIA Authoring Practices Guide (APG): Dialog (Modal), Listbox & Navigation Patterns*. Diakses dari [https://www.w3.org/WAI/ARIA/apg/](https://www.w3.org/WAI/ARIA/apg/)
10. **Ecma International.** (2024). *ECMA-402: ECMAScript Internationalization API Specification*. Diakses dari [https://tc39.es/ecma402/](https://tc39.es/ecma402/)
11. **Shields.io.** (2025). *Concise, Consistent, and Legible Badges for Open Source Projects*. Diakses dari [https://shields.io](https://shields.io)
12. **Hakone DMO (Hakone Tourism Association).** (2025). *Hakone Official Travel Guide — Lake Ashi, Hakone Shrine, Sengokuhara & Open-Air Museum*. Diakses sebagai inspirasi latar geografis dan budaya dari [https://www.hakonenavi.jp/international/en/](https://www.hakonenavi.jp/international/en/)

---

<div align="center">

<sub>Dibangun untuk menghadirkan ketenangan pegunungan Hakone di setiap piksel · <strong>SORA HIGHLAND SANCTUARY</strong> © 2027</sub>

</div>
