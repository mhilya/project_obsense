# BAB I

# PENDAHULUAN

## 1.1 Latar Belakang

Obesitas merupakan kondisi penumpukan lemak tubuh berlebih yang meningkatkan risiko penyakit kronis, seperti diabetes melitus tipe 2 dan gangguan kardiovaskular [sitasi: definisi/dampak obesitas dari WHO atau Kemenkes]. Prevalensi kasus ini terus menunjukkan tren peningkatan di masyarakat [sitasi: data angka prevalensi obesitas terbaru, misal dari SKI Kemenkes atau WHO]. Faktor fisik dan genetik memang berperan, namun pola konsumsi makanan tinggi kalori, kurangnya aktivitas fisik, serta lamanya waktu duduk di depan perangkat elektronik juga menjadi pemicu utama.

Selama ini, pemantauan berat badan umumnya masih bergantung pada perhitungan *Body Mass Index* (BMI). Cara ini memang praktis sebagai indikator awal, tetapi hanya membandingkan berat dan tinggi badan tanpa melihat pola makan maupun aktivitas fisik harian [sitasi: jurnal mengenai keterbatasan BMI]. Di sisi lain, pencatatan kebiasaan harian secara manual sering kali tidak konsisten, sehingga pengguna kesulitan melihat hubungannya dengan risiko kenaikan berat badan.

Pendekatan *machine learning* dapat dimanfaatkan untuk membaca hubungan antara kebiasaan hidup dan risiko obesitas secara lebih objektif. Pada proyek ini, algoritma *Random Forest* digunakan untuk mengklasifikasikan kondisi berat badan ke dalam tujuh kategori berdasarkan dataset *Obesity* dari UCI dengan target `NObeyesdad` [sitasi: Palechor & de la Hoz Manotas, 2019]. Karena menggabungkan hasil dari banyak pohon keputusan, *Random Forest* cukup stabil dalam mengolah campuran data antropometri, demografis, dan perilaku harian [sitasi: jurnal yang membuktikan performa Random Forest pada klasifikasi obesitas/data tabular]. Model yang dibangun mendukung dua skenario prediksi, yaitu skenario penuh yang menyertakan data antropometri dan skenario gaya hidup saja (*lifestyle-only*). Analisis SHAP juga disertakan untuk menunjukkan kebiasaan mana yang paling berpengaruh terhadap hasil prediksi.

Secara arsitektur, sistem ini menghubungkan aplikasi *mobile*, *backend* berbasis *microservices* melalui API *Gateway*, layanan *machine learning* berbasis Python, dan *web admin*. Pengguna mencatat kebiasaan hariannya selama 14 hari di aplikasi *mobile*, lalu data tersebut diagregasi oleh *backend* sebelum dikirim ke model *Random Forest* untuk diklasifikasikan. Hasil yang ditampilkan mencakup kategori risiko, probabilitas kelas, nilai BMI, faktor pendorong SHAP, serta rekomendasi gaya hidup berbasis aturan (*rule-based*) sebagai informasi pendukung non-medis. Di sisi lain, *web admin* membantu administrator atau tenaga kesehatan memantau riwayat asesmen, melihat sebaran kategori pengguna, sekaligus memberikan evaluasi klinis manual yang bisa langsung dibaca pengguna di aplikasi *mobile*.

Berdasarkan permasalahan tersebut, proyek ini mengangkat judul **“Pengembangan Sistem Pemantauan Risiko Obesitas Berdasarkan Pola Konsumsi dan Aktivitas Fisik Menggunakan Algoritma Random Forest”**. Sistem ini diharapkan dapat membantu pengguna memantau kebiasaan hidupnya secara lebih terukur dan mengenali risiko obesitas lebih dini, sekaligus mempermudah administrator dalam mengelola data dan evaluasi hasil asesmen.

---

## 1.2 Rumusan Masalah

Berdasarkan latar belakang di atas, rumusan masalah dalam proyek ini adalah sebagai berikut:

1. Bagaimana menerapkan algoritma *Random Forest* untuk mengklasifikasikan risiko obesitas ke dalam tujuh kategori berdasarkan pola konsumsi, aktivitas fisik, dan data antropometri (baik pada skenario penuh maupun *lifestyle-only*), serta menampilkan faktor kebiasaan paling berpengaruh menggunakan analisis SHAP?
2. Bagaimana merancang dan membangun sistem pemantauan risiko obesitas yang mengintegrasikan aplikasi *mobile*, *backend* berbasis *microservices* melalui API *Gateway*, layanan *machine learning* berbasis Python, dan *web admin* untuk pencatatan serta agregasi kebiasaan harian pengguna selama 14 hari?
3. Bagaimana menyajikan hasil prediksi risiko, probabilitas kelas, nilai BMI, rekomendasi gaya hidup berbasis aturan (*rule-based*), serta evaluasi klinis manual dari *web admin* agar dapat dipantau secara terpusat oleh administrator dan dibaca langsung oleh pengguna melalui aplikasi *mobile*?

---

## 1.3 Batasan Masalah

Agar pembahasan dan pengembangan sistem tetap terarah, batasan masalah dalam proyek ini ditetapkan sebagai berikut:

1. Dataset pelatihan model menggunakan dataset publik *Obesity* dari UCI yang memiliki tujuh kelas target (`NObeyesdad`) dengan algoritma utama *Random Forest* untuk skenario penuh (16 fitur) dan *lifestyle-only* (14 fitur).
2. Hasil klasifikasi risiko, analisis faktor SHAP, dan rekomendasi gaya hidup berbasis aturan (*rule-based*) berfungsi sebagai informasi pendukung non-medis, bukan pengganti diagnosis klinis dokter.
3. Pencatatan pola konsumsi dan aktivitas fisik dilakukan secara mandiri (*self-reported*) oleh pengguna melalui aplikasi *mobile* berbasis Android dalam siklus pemantauan 14 hari, tanpa integrasi perangkat *wearable* atau sensor medis eksternal.
4. Pengujian dan implementasi sistem difokuskan pada lingkungan lokal menggunakan arsitektur *microservices* (Node.js, Python Flask, dan MySQL dengan pola *database-per-service*), termasuk fitur reset kata sandi OTP yang masih berjalan pada mode pengembangan tanpa integrasi server email produksi.
5. Pembagian hak akses sistem dibatasi pada pengguna (pasien) pada aplikasi *mobile* serta admin dan *super admin* pada aplikasi *web admin*.

---

## 1.4 Tujuan

Tujuan yang ingin dicapai dalam proyek ini adalah sebagai berikut:

1. Menerapkan model klasifikasi *Random Forest* untuk mengelompokkan risiko obesitas ke dalam tujuh kategori, baik pada skenario penuh maupun *lifestyle-only*, serta menyajikan penjelasan faktor kebiasaan paling berpengaruh menggunakan analisis SHAP.
2. Merancang dan membangun sistem pemantauan risiko obesitas yang menghubungkan aplikasi *mobile*, *backend* berbasis *microservices* melalui API *Gateway*, layanan *machine learning* berbasis Python, dan *web admin* untuk mendukung pencatatan serta agregasi kebiasaan harian selama 14 hari.
3. Menyajikan hasil prediksi risiko, probabilitas kelas, nilai BMI, rekomendasi gaya hidup berbasis aturan (*rule-based*), serta evaluasi klinis manual dari *web admin* agar mudah dipantau secara terpusat oleh administrator dan dapat diakses langsung oleh pengguna melalui aplikasi *mobile*.

---

## 1.5 Manfaat

Manfaat yang diharapkan dari pengembangan sistem ini adalah sebagai berikut:

1. **Bagi Pengguna:** Membantu mencatat pola konsumsi dan aktivitas fisik secara lebih konsisten selama siklus 14 hari, mengenali risiko obesitas lebih dini beserta faktor kebiasaan yang paling berpengaruh (SHAP), serta menerima rekomendasi gaya hidup dan hasil evaluasi klinis langsung di aplikasi *mobile*.
2. **Bagi Administrator dan Tenaga Kesehatan:** Mempermudah pengelolaan data pengguna, pemantauan riwayat asesmen dan sebaran kategori risiko, serta penyampaian evaluasi klinis manual secara terpusat melalui *web admin* yang dilengkapi pencatatan *audit log*.
3. **Bagi Pengembangan Ilmu dan Penelitian Selanjutnya:** Menjadi referensi implementasi algoritma *Random Forest* (skenario penuh dan *lifestyle-only*) dengan analisis SHAP yang terintegrasi dalam arsitektur *microservices* lintas platform (*mobile*, web, dan layanan *machine learning* berbasis Python).
