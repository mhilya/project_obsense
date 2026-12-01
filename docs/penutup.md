
# BAB V

# PENUTUP

## 5.1 Kesimpulan

Berdasarkan hasil perancangan, implementasi, dan pengujian pada sistem pemantauan risiko obesitas ObeSense, dapat diambil tiga kesimpulan utama yang menjawab rumusan masalah pada Bab I:

1. Model klasifikasi *Random Forest* yang telah melalui penyetelan parameter berhasil diterapkan pada 2.087 baris data bersih dataset *Obesity* UCI untuk mengelompokkan tujuh kategori obesitas (NObeyesdad). Pada pengujian terhadap 418 data uji, model Skenario A (*Full*, 16 fitur) mencatat akurasi 96,41% dengan *weighted F1-score* 0,9641 (15 kesalahan tebak), sedangkan Skenario B (*Lifestyle-Only*, 14 fitur tanpa tinggi dan berat badan) mencatat akurasi 84,69% dengan *weighted F1-score* 0,8478 (64 kesalahan tebak). Hasil ini lebih tinggi dibandingkan pembanding Logistic Regression yang hanya mencapai 88,76% pada Skenario A dan 58,61% pada Skenario B. Penerapan SHAP TreeExplainer pada Skenario B mampu memunculkan lima faktor kebiasaan harian paling berpengaruh pada tiap prediksi tanpa tertutup dominasi berat dan tinggi badan.
2. Sistem lintas platform berhasil dibangun dengan arsitektur *microservices* yang menghubungkan aplikasi *mobile* (React Native), *web admin* (React), lima layanan *backend* Express.js (auth-service, user-service, assessment-service, admin-service, dan audit-service) dengan lima *database* MySQL terpisah (total 11 tabel), serta satu layanan *machine learning* berbasis Python Flask di port 5001 melalui satu API *Gateway* pada port 4000. Alur pencatatan kebiasaan harian selama siklus 14 hari pada aplikasi *mobile* dapat diagregasi oleh *backend* menggunakan nilai rata-rata dan modus sebelum dikirim ke layanan prediksi.
3. Hasil prediksi Skenario A dan Skenario B, probabilitas tujuh kelas, nilai BMI, lima faktor pendorong SHAP, delapan aturan rekomendasi gaya hidup non-medis, serta evaluasi klinis manual yang dicatat secara *append-only* oleh admin di website berhasil ditampilkan langsung pada aplikasi *mobile* pengguna. Di sisi pengelola, *web admin* menyediakan pemantauan sebaran kelas, grafik evaluasi model, pengelolaan pengguna dan admin berdasarkan peran (*admin* dan *super admin*), pengaturan ambang batas BMI, serta pencatatan *audit log*.

---

## 5.2 Saran

Untuk pengembangan sistem pada tahap berikutnya, terdapat beberapa hal yang dapat disempurnakan sesuai batasan yang masih ada saat ini:

1. **Pengayaan Dataset Lokal dan Perbandingan Algoritma:** Model dapat dilatih ulang menggunakan data pola makan dan aktivitas masyarakat Indonesia agar karakteristik kebiasaan lokal lebih terwakili, serta dibandingkan dengan algoritma lain seperti XGBoost atau LightGBM untuk melihat peluang peningkatan akurasi pada Skenario B (*Lifestyle-Only*).
2. **Pengingat Harian dan Integrasi Sensor:** Aplikasi *mobile* dapat dilengkapi notifikasi pengingat otomatis setiap hari agar pengguna lebih rutin mengisi siklus 14 hari, serta dihubungkan dengan penghitung langkah bawaan ponsel atau perangkat *wearable* untuk mengurangi ketergantungan pada pencatatan manual (*self-reported*).
3. **Kesiapan Lingkungan Produksi:** Fitur pengaturan ulang kata sandi berbasis OTP sebaiknya dihubungkan dengan layanan pengiriman email SMTP yang sesungguhnya, disertai penerapan containerisasi Docker dan pemasangan di *server cloud* agar aplikasi dapat diakses di luar jaringan lokal pada perangkat fisik Android maupun iOS.
4. **Uji Lapangan bersama Tenaga Kesehatan:** Pengujian lanjutan bersama ahli gizi atau dokter perlu dilakukan untuk meninjau ketepatan teks rekomendasi berbasis aturan serta menyempurnakan formulir evaluasi klinis agar semakin sesuai dengan alur konsultasi di fasilitas kesehatan.
