# Ringkasan Materi Presentasi (PPT) & Naskah Presenter — ObeSense

Panduan isi **13 slide** siap salin ke PowerPoint/Canva, dilengkapi **Naskah Penjelasan Presenter** di setiap slide supaya mudah dibagi ke anggota tim.

### Saran Pembagian Presentasi (Jika 4 Orang)
- **Presenter 1 (Pendahuluan):** Slide 1 – Slide 3
- **Presenter 2 (Arsitektur & *Database*):** Slide 4 – Slide 5
- **Presenter 3 (Sistem Cerdas / ML):** Slide 6 – Slide 10
- **Presenter 4 (Mobile, Web & Penutup):** Slide 11 – Slide 13

*(Estimasi durasi total: ±9–11 menit, sekitar 40–50 detik per slide.)*

---

## Slide 1 — Judul
- **Judul:** Pengembangan Sistem Pemantauan Risiko Obesitas Berdasarkan Pola Konsumsi dan Aktivitas Fisik Menggunakan Algoritma *Random Forest*
- **Nama Aplikasi:** **ObeSense** (*Obesity Sensing & Clinical Decision Support System*)
- **Identitas:** Nama Anggota Kelompok / NIM / Program Studi / Universitas *(isi sesuai data)*
- **Saran Visual:** Logo ObeSense + *mockup* singkat layar Web Admin dan Aplikasi Mobile berdampingan.

**Naskah Penjelasan Presenter:**
> "Selamat pagi/siang Bapak/Ibu dosen dan teman-teman sekalian. Pada kesempatan ini, kami dari kelompok ObeSense akan mempresentasikan proyek kami yang berjudul *Pengembangan Sistem Pemantauan Risiko Obesitas Berdasarkan Pola Konsumsi dan Aktivitas Fisik Menggunakan Algoritma Random Forest*. Di sini kami akan menjelaskan mulai dari latar belakang masalah, arsitektur sistem, pemodelan *machine learning*, hingga implementasi pada aplikasi *mobile* dan *web admin*."

---

## Slide 2 — Latar Belakang & Masalah
- **Masalah Kesehatan:** Obesitas meningkatkan risiko diabetes melitus tipe 2 dan penyakit kardiovaskular; dipicu pola makan tinggi kalori, minim aktivitas fisik, dan *screen time* tinggi.
- **Keterbatasan BMI:** Hanya membandingkan berat & tinggi badan tanpa membaca kebiasaan makan maupun olahraga harian.
- **Kendala Pencatatan Manual:** Pengguna tidak konsisten mencatat kebiasaan dan sulit melihat dampaknya ke risiko berat badan.
- **Solusi:** Sistem pemantauan terpadu (Mobile + Web + Microservices + *Random Forest* + SHAP) berbasis siklus **14 hari**.
- **Saran Visual:** 3 ikon sejajar (*Masalah* → *Keterbatasan BMI* → *Solusi ObeSense*).

**Naskah Penjelasan Presenter:**
> "Proyek ini berangkat dari meningkatnya kasus obesitas yang erat kaitannya dengan penyakit kronis seperti diabetes tipe 2 dan gangguan jantung. Selama ini, masyarakat umumnya hanya mengecek berat badan lewat rumus BMI. Padahal, BMI hanya menghitung tinggi dan berat badan tanpa melihat kebiasaan makan tinggi kalori, kurang olahraga, atau durasi *screen time*. Di sisi lain, mencatat kebiasaan harian secara manual juga sering tidak konsisten. Karena itu, kami membangun ObeSense yang mencatat pola hidup pengguna selama siklus 14 hari, lalu menganalisis risikonya memakai *Random Forest* dan SHAP."

---

## Slide 3 — Rumusan Masalah & Tujuan
- **1. Pemodelan Cerdas:** Mengklasifikasikan risiko obesitas ke **7 kategori** dengan *Random Forest* (Skenario Penuh & *Lifestyle-Only*) serta menjelaskan faktor kebiasaan lewat **SHAP**.
- **2. Arsitektur Terintegrasi:** Membangun aplikasi *mobile*, *backend microservices* melalui API *Gateway*, layanan Python ML, dan *web admin* untuk agregasi siklus **14 hari**.
- **3. Penyajian & Evaluasi:** Menampilkan hasil prediksi, BMI, SHAP, rekomendasi *rule-based*, dan **evaluasi klinis manual** dari web langsung ke aplikasi *mobile*.
- **Saran Visual:** 3 kotak bernomor sejajar secara horizontal.

**Naskah Penjelasan Presenter:**
> "Dari latar belakang tersebut, ada tiga fokus utama yang kami kerjakan. Pertama, menerapkan model *Random Forest* untuk mengklasifikasikan risiko ke tujuh kategori obesitas, baik memakai data fisik lengkap maupun murni dari gaya hidup saja, ditambah penjelasan SHAP. Kedua, membangun sistem terpadu yang menghubungkan aplikasi *mobile*, *backend microservices*, layanan Python ML, dan *web admin* untuk mengolah catatan harian 14 hari. Ketiga, menyajikan hasil prediksi, rekomendasi gaya hidup, sekaligus evaluasi klinis manual dari tenaga kesehatan agar bisa langsung dibaca oleh pengguna di ponselnya."

---

## Slide 4 — Arsitektur Sistem (*Polyglot Microservices*)
- **Klien:** Web Admin (**React 19**) & Aplikasi Mobile (**React Native 0.87 + TypeScript**).
- **Satu Pintu Masuk:** **API *Gateway*** (Express.js, port `4000`) + autentikasi **JWT Bearer**, *CORS Whitelist*, *Security Headers*, dan *Rate Limiter* (`429`).
- **5 Layanan Node.js (Express.js):**
  - `auth-service` (`:4001`) — Login, register, OTP reset sandi, kelola admin
  - `user-service` (`:4002`) — Profil fisik & demografi pasien
  - `assessment-service` (`:4003`) — Siklus 14 hari, log harian, agregasi & asesmen
  - `admin-service` (`:4005`) — Evaluasi klinis (*append-only*) & konfigurasi WHO
  - `audit-service` (`:4006`) — Pencatatan jejak aktivitas admin
- **1 Layanan ML Python (Flask):** `prediction-service` (`:5001`) — *Random Forest* + SHAP (*stateless*).
- **Saran Visual:** Diagram arsitektur panah dari Klien → API Gateway → 6 Service.

**Naskah Penjelasan Presenter:**
> "Masuk ke sisi teknis, ObeSense tidak kami bangun sebagai satu aplikasi monolith, melainkan memakai arsitektur *polyglot microservices*. Baik *web admin* React maupun aplikasi *mobile* React Native mengakses seluruh layanan lewat satu pintu masuk, yaitu API *Gateway* di port 4000 dengan autentikasi token JWT. Di belakang *gateway* ada lima layanan Express.js yang berdiri sendiri—mulai dari autentikasi, profil pasien, siklus dan asesmen, evaluasi admin, sampai *audit log*—serta satu layanan khusus *machine learning* berbasis Python Flask di port 5001. Dengan pemisahan ini, jika satu layanan diperbaiki atau di-restart, layanan lain tetap bisa berjalan normal."

---

## Slide 5 — Perancangan *Database* (*Database-per-Service*)
- **5 *Database* MySQL Terpisah (Total 11 Tabel):**
  - `auth_db` (4 tabel): `users`, `admins`, `login_attempts`, `password_reset_otps`
  - `user_db` (1 tabel): `users` (`AUTO_INCREMENT` mulai `100000` untuk input admin)
  - `assessment_db` (3 tabel): `assessment_cycles`, `daily_logs`, `assessments`
  - `admin_db` (2 tabel): `admin_evaluations`, `system_configurations`
  - `audit_db` (1 tabel): `audit_logs`
- **Aturan Relasi:**
  - *Foreign Key* fisik (`ON DELETE CASCADE`) hanya di dalam `assessment_db`.
  - Lintas *database* tanpa *Foreign Key* — diselaraskan lewat ID & HTTP antar-layanan.
- **Saran Visual:** Diagram ERD ringkas (Gambar 2.3) yang menyorot 5 kotak *database*.

**Naskah Penjelasan Presenter:**
> "Untuk penyimpanan data, kami menerapkan konsep *database-per-service* pada MySQL. Jadi lima layanan Node.js masing-masing punya *database* sendiri dengan total sebelas tabel, sementara layanan Python ML tidak memakai *database*. Relasi *foreign key* fisik hanya kami pasang di dalam satu *database* yang sama, yaitu di `assessment_db` dari tabel siklus ke log harian dan hasil asesmen. Untuk acuan lintas *database* seperti `user_id` atau `admin_id`, tidak memakai *foreign key* melainkan dicocokkan lewat panggilan HTTP antar-layanan. Nomor ID pengguna *mobile* disamakan antara `auth_db` dan `user_db`, sedangkan pasien yang ditambahkan admin lewat web memakai ID otomatis mulai 100.000 supaya tidak bentrok."

---

## Slide 6 — Dataset & Prapemrosesan Data
- **Dataset:** *Obesity* UCI (Palechor & de la Hoz Manotas, 2019).
- **Pembersihan:** `2.111` baris mentah → hapus `24` duplikat → **`2.087` baris bersih**.
- **Pembagian Data:** *Stratified split* **80% latih (1.669)** dan **20% uji (418)** untuk **7 kelas** `NObeyesdad`.
- **Pipeline Prapemrosesan (`ColumnTransformer`):**
  - Numerik → *Median Imputer* + `StandardScaler`
  - Nominal (`Gender`, `FAVC`, `SMOKE`, `SCC`, `MTRANS`, riwayat keluarga) → `OneHotEncoder`
  - Ordinal (`CAEC`, `CALC`) → `OrdinalEncoder` (`no` → `Always`)
- **Saran Visual:** Alur 4 kotak kiri-ke-kanan (`2.111 Raw` → `2.087 Clean` → `Split 80:20` → `Pipeline .joblib`).

**Naskah Penjelasan Presenter:**
> "Sekarang kita masuk ke bagian sistem cerdas. Dataset yang kami gunakan adalah dataset *Obesity* dari UCI yang memiliki 16 fitur masukan dan 7 kelas target `NObeyesdad`, mulai dari *Insufficient Weight* hingga *Obesity Type III*. Dari 2.111 baris data mentah, kami hapus 24 baris duplikat sehingga tersisa 2.087 data bersih, lalu dibagi 80% data latih dan 20% data uji secara terstratifikasi agar sebaran tujuh kelasnya tetap seimbang. Sebelum masuk ke model, fitur numerik dinormalisasi dengan *StandardScaler*, fitur kategori biasa diubah dengan *one-hot encoding*, dan fitur bertingkat seperti kebiasaan ngemil serta alkohol diubah dengan *ordinal encoding*. Semua tahap ini dibungkus dalam satu *pipeline* `.joblib`."

---

## Slide 7 — Penjelasan 16 Fitur Masukan Dataset (UCI)
- **Antropometri (2):** `Height` (Tinggi badan), `Weight` (Berat badan) — *hanya dipakai di Skenario A*.
- **Demografi (3):** `Gender` (Jenis kelamin), `Age` (Usia), `family_history_with_overweight` (Riwayat obesitas keluarga).
- **Pola Makan (7):**
  - `FAVC` — Sering makan makanan tinggi kalori / *fast food* (`yes/no`)
  - `FCVC` — Frekuensi konsumsi sayur (`1–3`)
  - `NCP` — Jumlah makan utama per hari (`1–4`)
  - `CAEC` — Kebiasaan ngemil di sela waktu makan (`no` s.d. `Always`)
  - `CH2O` — Konsumsi air putih harian (`1–3` / liter)
  - `SCC` — Kebiasaan memantau kalori (`yes/no`)
  - `CALC` — Frekuensi konsumsi alkohol (`no` s.d. `Always`)
- **Gaya Hidup & Aktivitas (4):**
  - `FAF` — Frekuensi olahraga / aktivitas fisik per minggu (`0–3`)
  - `TUE` — Durasi pemakaian perangkat layar / *screen time* (`0–2`)
  - `SMOKE` — Kebiasaan merokok (`yes/no`)
  - `MTRANS` — Transportasi utama (`Walking`, `Bike`, `Public_Transportation`, `Motorbike`, `Automobile`)
- **Label Target:** `NObeyesdad` (*Nivel de Obesidad*) → 7 kelas tingkat obesitas.
- **Saran Visual:** 4 kotak warna berbeda (Antropometri, Demografi, Pola Makan, Gaya Hidup) agar audiens langsung paham arti tiap singkatan.

**Naskah Penjelasan Presenter:**
> "Supaya kode-kode fitur pada slide berikutnya mudah diikuti, di slide ini kami rangkum 16 fitur masukan dari dataset UCI yang dibagi menjadi empat kelompok. Pertama, antropometri yaitu tinggi dan berat badan. Kedua, demografi meliputi jenis kelamin, usia, dan riwayat keluarga. Ketiga, pola makan yang terdiri dari FAVC untuk makanan tinggi kalori, FCVC untuk konsumsi sayur, NCP jumlah makan utama, CAEC kebiasaan ngemil, CH2O asupan air putih, SCC pemantauan kalori, dan CALC konsumsi alkohol. Keempat, gaya hidup meliputi FAF untuk frekuensi olahraga, TUE untuk durasi *screen time*, SMOKE untuk merokok, serta MTRANS untuk moda transportasi utama. Seluruh fitur ini memprediksi label target `NObeyesdad` yang berisi tujuh kelas tingkat obesitas."

---

## Slide 8 — Pemodelan *Random Forest* (*Dual-Scenario*)
- **Mengapa 2 Skenario?**
  - **Skenario A (*Full* — 16 Fitur):** Menyertakan *Height* & *Weight* → mengukur status obesitas klinis aktual + BMI.
  - **Skenario B (*Lifestyle-Only* — 14 Fitur):** Tanpa *Height* & *Weight* → membaca proyeksi risiko murni dari pola makan & aktivitas fisik (tetap berjalan jika data fisik belum diisi).
- **Pengaturan *Random Forest Tuned*:**
  - Skenario A: `n_estimators=100`, `max_depth=30`, `min_samples_leaf=2`, `max_features=None`
  - Skenario B: `n_estimators=100`, `max_depth=25`, `min_samples_split=3`, `max_features=log2`
- **Saran Visual:** Perbandingan 2 kolom berdampingan (Skenario A vs Skenario B).

**Naskah Penjelasan Presenter:**
> "Salah satu keunggulan pemodelan di ObeSense adalah kami melatih dua skenario model *Random Forest*. Skenario A memakai seluruh 16 fitur termasuk tinggi dan berat badan untuk mengukur status obesitas pasien saat ini beserta nilai BMI-nya. Sedangkan Skenario B sengaja mengeluarkan tinggi dan berat badan sehingga hanya memakai 14 fitur demografi, pola makan, dan aktivitas fisik. Tujuannya ada dua: pertama, pengguna yang belum tahu berat atau tinggi badan terbarunya tetap bisa diprediksi; kedua, kita bisa melihat apakah pola hidup pengguna saat ini berisiko membawanya ke tingkat obesitas yang lebih tinggi di masa depan."

---

## Slide 9 — Hasil Evaluasi Model & *Feature Importance*

| Model | Skenario | Akurasi Uji | F1 (*Weighted*) | Salah Tebak (dari 418) |
|---|---|---:|---:|---:|
| Logistic Regression (*Baseline*) | A (*Full*) | 88,76% | 0,8852 | 47 |
| Logistic Regression (*Baseline*) | B (*Lifestyle*) | 58,61% | 0,5590 | 173 |
| *Random Forest* (*Baseline*) | A (*Full*) | 94,02% | 0,9408 | 25 |
| *Random Forest* (*Baseline*) | B (*Lifestyle*) | 86,84% | 0,8680 | 55 |
| ***Random Forest* (*Tuned*)** | **A (*Full*)** | **96,41%** | **0,9641** | **15** |
| ***Random Forest* (*Tuned*)** | **B (*Lifestyle*)** | **84,69%** | **0,8478** | **64** |

- **Temuan Kunci:** Di Skenario B, Logistic Regression turun drastis ke **58,61%**, sedangkan *Random Forest Tuned* bertahan stabil di **84,69%** (CV 5-Fold `0,8445`).
- **Bobot Fitur:** Skenario A didominasi *Weight* (46,3%) & *Height* (23,9%); Skenario B menonjolkan **Usia/Age (15,0%)**, **Sayur/FCVC (12,7%)**, **Makan Utama/NCP (9,6%)**, **Olahraga/FAF (9,5%)**, **Layar/TUE (8,9%)**, dan **Air/CH2O (8,7%)**.
- **Saran Visual:** Tabel hasil di atas + *screenshot* grafik *Feature Importance* dari halaman Analitik Web.

**Naskah Penjelasan Presenter:**
> "Ini adalah hasil pengujian enam percobaan model pada 418 data uji. Pada Skenario A, *Random Forest Tuned* mencapai akurasi tertinggi 96,41% dengan hanya 15 salah tebak, mengungguli versi *baseline* 94,02% dan Logistic Regression 88,76%. Perbedaan paling jelas terlihat di Skenario B saat tinggi dan berat badan dilepas: akurasi Logistic Regression anjlok ke 58,61% dengan 173 kesalahan karena pola kebiasaan sifatnya tidak linear, sementara *Random Forest Tuned* tetap stabil di 84,69% sejalan dengan validasi silang 0,8445. Dari bobot fiturnya juga terbukti, di Skenario A sekitar 70% keputusan didominasi berat dan tinggi badan, sedangkan di Skenario B bobot tersebar merata ke konsumsi sayur, jumlah makan, aktivitas fisik, waktu layar, dan air minum."

---

## Slide 10 — *Explainable AI* (SHAP) & Rekomendasi *Rule-Based*
- **SHAP (`TreeExplainer` pada Skenario B):**
  - Menampilkan **5 faktor kebiasaan teratas** per individu (panah merah = pendorong risiko `risk_up`, panah hijau = pelindung `protective`).
  - Dihitung di Skenario B agar faktor kebiasaan tidak tertutup oleh berat & tinggi badan.
- **8 Aturan Rekomendasi Gaya Hidup (Non-Medis):**
  - Aktivitas fisik rendah (`FAF < 1,5`), kurang sayur (`FCVC < 2,5`), *screen time* tinggi (`TUE >= 1,5`), makanan tinggi kalori (`FAVC = yes`), kurang air putih (`CH2O < 2,0`), sering ngemil (`CAEC`), merokok (`SMOKE = yes`), serta anjuran konsultasi dokter untuk risiko *High/Critical*.
- **Saran Visual:** *Screenshot* kartu Faktor Pendorong SHAP + Rekomendasi Personal di aplikasi *mobile*.

**Naskah Penjelasan Presenter:**
> "Supaya pengguna tidak sekadar melihat hasil kelas obesitas tanpa paham alasannya, kami menambahkan penjelasan lokal menggunakan SHAP *TreeExplainer*. Perhitungan SHAP sengaja dijalankan pada model Skenario B supaya lima faktor teratas yang tampil benar-benar menunjukkan kebiasaan makan dan aktivitas yang bisa diperbaiki pengguna—panah merah menandakan kebiasaan pemicu risiko, dan panah hijau menandakan faktor pelindung. Selain SHAP, layanan Python juga menyusun saran gaya hidup praktis melalui delapan aturan *rule-based* non-medis, misalnya anjuran menambah olahraga jika aktivitas fisik di bawah 1,5, mengurangi makanan tinggi kalori, atau konsultasi dokter jika risikonya tinggi hingga kritis."

---

## Slide 11 — Implementasi Aplikasi *Mobile* (React Native)
- **8 Layar Utama:** *Login*, Registrasi, Lupa Sandi (3 tahap OTP), Beranda (*Home*), Cek Kondisi (*Health Check* 3 langkah), Pemantauan (*Monitoring*), Hasil Asesmen, dan Profil.
- **Alur Utama Pengguna:**
  1. Isi *Health Check* 3 langkah → simpan profil fisik (`PUT /users/me`) → buka/cek siklus 14 hari → simpan log harian (`POST /cycles/daily-logs`).
  2. Otomatis memicu prediksi ML (`POST /assessments/predict`) → tampilkan **Skenario A & B, 5 faktor SHAP, rekomendasi, dan Evaluasi Tenaga Kesehatan**.
- **Saran Visual:** 3–4 *screenshot* HP berjejer (*Home*, *Health Check*, *Hasil Asesmen + SHAP*, *Monitoring*).

**Naskah Penjelasan Presenter:**
> "Berikut adalah implementasi di sisi aplikasi *mobile* Android yang dibangun memakai React Native dan TypeScript. Terdapat delapan layar utama, termasuk fitur lupa kata sandi dengan tiga tahap verifikasi OTP. Pada layar Beranda, pengguna langsung melihat berat badan, BMI, progres siklus 14 hari, grafik tren BMI, dan ringkasan indikator gaya hidup. Saat pengguna mengisi formulir Cek Kondisi tiga langkah, aplikasi otomatis memperbarui profil fisik, memastikan siklus 14 hari aktif, mencatat log harian, lalu langsung memicu prediksi ML. Hasil Skenario A dan B, lima faktor SHAP, rekomendasi personal, serta catatan evaluasi dari tenaga kesehatan tampil lengkap di layar Hasil Asesmen."

---

## Slide 12 — Implementasi *Web Admin* (React)
- **8 Modul Utama (Role *Admin* & *Super Admin*):**
  1. *Dashboard* (KPI, grafik 7 kelas, peringatan kasus kritis)
  2. Manajemen Pengguna (CRUD, *Quick Test* 3 langkah, *soft-delete*, *restore* & hapus permanen)
  3. Manajemen Data (log harian, siklus 14 hari, jalankan prediksi ML, ekspor CSV)
  4. Laporan & Analitik (perbandingan A/B, *Feature Importance*, *Correlation Heatmap*, cetak PDF)
  5. **Evaluasi Klinis Admin** (*append-only* → langsung tampil di *mobile* pasien)
  6. Konfigurasi Sistem (ambang batas BMI WHO)
  7. *Audit Logs* (jejak aktivitas + detail JSON)
  8. Manajemen Admin (khusus *Super Admin*)
- **Saran Visual:** 2–3 *screenshot* web (*Dashboard*, *Laporan & Analitik*, *Evaluasi Klinis*).

**Naskah Penjelasan Presenter:**
> "Untuk sisi pengelola dan tenaga kesehatan, kami membangun *web admin* menggunakan React dan Tailwind CSS yang terbagi menjadi delapan modul utama dengan dua tingkatan peran, yaitu *admin* dan *super admin*. Pengelola dapat memantau statistik populasi di *Dashboard*, mengelola data pasien lengkap dengan fitur *soft-delete* dan pemulihan, menjalankan prediksi ML serta ekspor CSV di Manajemen Data, hingga melihat perbandingan evaluasi model dan peta korelasi di halaman Analitik. Selain itu, tenaga kesehatan dapat menuliskan evaluasi klinis manual secara *append-only* pada menu Evaluasi Klinis yang langsung muncul di aplikasi *mobile* pasien, sementara seluruh aksi pentingnya otomatis tercatat di *Audit Logs*."

---

## Slide 13 — Kesimpulan & Saran
- **Kesimpulan:**
  1. *Random Forest Tuned* mencapai akurasi **96,41%** (Skenario A) dan **84,69%** (Skenario B) dengan penjelasan lokal **SHAP**.
  2. Arsitektur **Polyglot Microservices** (API *Gateway* + 5 Express.js + 1 Python Flask + 5 MySQL DB) berjalan terpadu melayani Web Admin dan Aplikasi Mobile.
  3. Siklus 14 hari, prediksi *dual-scenario*, rekomendasi *rule-based*, dan **evaluasi klinis Web → Mobile** tersinkronisasi penuh.
- **Saran Pengembangan:**
  - Dataset lokal Indonesia + uji algoritma XGBoost/LightGBM.
  - Notifikasi pengingat harian & integrasi sensor *wearable*.
  - Email SMTP produksi untuk OTP, containerisasi Docker/*cloud*, dan uji klinis bersama ahli gizi/dokter.
- **Penutup:** Terima Kasih — Sesi Demo & Tanya Jawab.

**Naskah Penjelasan Presenter:**
> "Sebagai penutup, dapat disimpulkan bahwa model *Random Forest Tuned* yang kami kembangkan mampu mencapai akurasi 96,41% untuk skenario penuh dan 84,69% untuk skenario gaya hidup saja, dilengkapi penjelasan SHAP dan rekomendasi *rule-based*. Seluruh layanan telah terhubung secara utuh dalam arsitektur *polyglot microservices* yang melayani aplikasi *mobile* pasien dan *web admin* secara bersamaan. Untuk pengembangan ke depan, sistem dapat diperkuat dengan dataset masyarakat Indonesia, notifikasi pengingat harian, integrasi sensor *wearable*, serta pemasangan ke *server cloud*. Sekian presentasi dari kelompok kami, terima kasih atas perhatiannya, selanjutnya kami siap melanjutkan ke sesi demo dan tanya jawab."


---

## Lampiran — Contekan Arti Singkatan Fitur Dataset UCI (Untuk Presenter & Sesi Tanya Jawab)

Tabel ini bisa dibagikan ke seluruh anggota tim agar tidak bingung saat menyebutkan atau ditanya dosen mengenai kode fitur pada Slide 6, 8, dan 9:

| Kode | Kepanjangan Asli (UCI Dataset) | Arti Singkat (Bahasa Indonesia) | Contoh / Skala Nilai |
|---|---|---|---|
| **FAVC** | *Frequent consumption of high caloric food* | Sering makan makanan tinggi kalori (gorengan, *fast food*, makanan berlemak/manis) | `yes` / `no` |
| **FCVC** | *Frequency of consumption of vegetables* | Frekuensi makan sayur pada waktu makan | Skala `1` (jarang), `2` (kadang), `3` (selalu) |
| **NCP** | *Number of main meals* | Jumlah makan utama dalam sehari | `1` sampai `4` kali/hari |
| **CAEC** | *Consumption of food between meals* | Kebiasaan ngemil di antara waktu makan utama | `no`, `Sometimes`, `Frequently`, `Always` |
| **CH2O** | *Consumption of water daily* | Jumlah konsumsi air putih harian (rumus kimia air: H₂O) | Skala `1` (<1 L), `2` (1–2 L), `3` (>2 L) |
| **SCC** | *Calories consumption monitoring* | Kebiasaan memantau/menghitung asupan kalori harian | `yes` / `no` |
| **FAF** | *Physical activity frequency* | Frekuensi aktivitas fisik / olahraga per minggu | `0` (tidak pernah), `1` (1–2 hari), `2` (2–4 hari), `3` (4–5 hari+) |
| **TUE** | *Time using technology devices* | Lama waktu memakai perangkat elektronik / *screen time* per hari | `0` (0–2 jam), `1` (3–5 jam), `2` (>5 jam) |
| **CALC** | *Consumption of alcohol* | Frekuensi konsumsi minuman beralkohol | `no`, `Sometimes`, `Frequently`, `Always` |
| **MTRANS** | *Transportation used* | Moda transportasi utama yang paling sering dipakai | `Automobile`, `Motorbike`, `Bike`, `Public_Transportation`, `Walking` |
| **SMOKE** | *Smoking habit* | Kebiasaan merokok | `yes` / `no` |
| **family_history_with_overweight** | *Family history with overweight* | Riwayat keluarga yang memiliki kelebihan berat badan/obesitas | `yes` / `no` |
| **Gender** | *Gender* | Jenis kelamin | `Male` / `Female` |
| **Age** | *Age* | Usia responden (tahun) | `14` – `61` tahun |
| **Height** | *Height* | Tinggi badan (meter di dataset, otomatis dikonversi dari cm di sistem) | `1,45` – `1,98` m |
| **Weight** | *Weight* | Berat badan (kilogram) | `39` – `173` kg |
| **NObeyesdad** | *Nivel de Obesidad* (Bahasa Spanyol dari penulis dataset asal Kolombia) | Kolom label/target 7 kelas tingkat obesitas | *Insufficient Weight* s.d. *Obesity Type III* |

### Istilah Tambahan yang Sering Ditanyakan Dosen
- **BMI (*Body Mass Index*):** Indeks Massa Tubuh, dihitung dari $\text{Berat (kg)} / \text{Tinggi (m)}^2$.
- **SHAP (*Shapley Additive Explanations*):** Metode *Explainable AI* untuk menghitung seberapa besar kontribusi tiap kebiasaan (misalnya `FAF` atau `FAVC`) dalam menaikkan atau menurunkan risiko obesitas pada satu individu.
- **FFQ (*Food Frequency Questionnaire*):** Kuesioner frekuensi konsumsi makanan yang diisi pengguna secara berkala selama siklus 14 hari.
- **Append-Only:** Pola penyimpanan data yang hanya boleh menambah catatan baru tanpa mengubah/menghapus riwayat lama (dipakai di `admin_evaluations` dan `audit_logs` untuk menjaga keaslian rekam medis dan audit).
