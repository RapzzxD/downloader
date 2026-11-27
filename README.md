# IG & TikTok Media Downloader

Aplikasi web modern berbasis **Next.js** dan **Tailwind CSS** untuk mengunduh konten publik dari **Instagram** dan **TikTok**—meliputi Video, Reels, Story, Foto tunggal, maupun Carousel/Slide.

## ✨ Fitur Utama

- **Instagram Support:** Unduh Foto, Video, Reels, Story publik, dan Carousel/Album (unduh per item atau sekaligus).
- **TikTok Support:** Unduh Video (tanpa watermark), Photo Mode/Slideshow, dan ekstrak Audio (MP3).
- **Smart Clipboard & Preview:** Tombol *Paste* otomatis, *loading state*, serta *result card* dengan *thumbnail*, info kreator, dan pilihan format/kualitas.
- **Responsive & Modern UI:** Mendukung *Dark Mode* & *Light Mode*, tata letak *mobile-first*, serta *error handling* yang informatif.
- **API & Rate Limiting:** Endpoint `/api/download` dengan validasi URL, *header* unduhan langsung (`Content-Disposition: attachment`), dan pembatasan *request*.

## 🛠️ Tech Stack

- **Frontend:** Next.js (App Router), React, Tailwind CSS, Lucide Icons
- **Backend / Extractor:** Next.js API Routes / Node.js, `yt-dlp` atau layanan API ekstraktor media

## 🚀 Cara Menjalankan di Lokal

1. **Clone repositori**
   ```bash
   git clone [https://github.com/username-kamu/ig-tiktok-downloader.git](https://github.com/username-kamu/ig-tiktok-downloader.git)
   cd ig-tiktok-downloader
