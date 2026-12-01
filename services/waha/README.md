# WAHA Wujud Rumah (VPS)

Gateway ini mengadopsi pola kerja Petugas Sholat: Baileys tanpa browser, sesi tersimpan di disk, QR pairing, dan reconnect otomatis. Ia sengaja memakai volume serta rahasia **baru**, sehingga tidak dapat memakai atau mengganggu nomor/sesi Petugas Sholat.

## Jalankan di VPS

1. Salin folder ini ke `/opt/wujudrumah/waha` pada VPS Google Cloud.
2. Salin `.env.example` menjadi `.env`, lalu isi dua secret unik (minimal 32 karakter).
3. Jalankan `docker compose up -d --build`.
4. Pasang konfigurasi Nginx contoh dan aktifkan TLS untuk `waha.wujudrumah.com`.
5. Buka `https://waha.wujudrumah.com/api/qr?token=<WAHA_QR_ACCESS_TOKEN>` lalu scan dengan nomor WhatsApp khusus Wujud Rumah.

## Hubungkan ke admin Cloud Run

- Admin → Pengaturan → Connector OTP.
- Aktifkan WAHA, URL `https://waha.wujudrumah.com`, session `wujudrumah`.
- Simpan `WAHA_API_KEY` yang sama di Google Secret Manager lalu pasang pada service `hunibangun-admin` sebagai environment variable rahasia.
- Gunakan **Tes koneksi WAHA**. Tes ini hanya memeriksa session; tidak mengirim pesan.

Jangan membuka port `3010` di firewall. Hanya Nginx HTTPS yang dipublikasikan. QR memakai token terpisah dan tidak tersedia tanpa token/API key.
