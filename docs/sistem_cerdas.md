# BAB III
# HASIL DAN PEMBAHASAN SISTEM CERDAS

## 3.1 Deskripsi Dataset

Model klasifikasi pada ObeSense dilatih menggunakan dataset publik *Estimation of Obesity Levels Based On Eating Habits and Physical Condition* dari repositori UCI yang disusun oleh Palechor dan de la Hoz Manotas (2019). Berkas data mentah berformat CSV memiliki 2.111 baris dan 17 kolom, terdiri atas 16 kolom fitur masukan dan 1 kolom target bernama NObeyesdad.

Enam belas fitur masukan terbagi ke dalam empat kelompok, yaitu ukuran tubuh (antropometri), latar belakang pengguna (demografi), kebiasaan makan, serta kebiasaan aktivitas harian. Rincian setiap fitur beserta tipe dan rentang nilainya disajikan pada Tabel 3.1.

**Tabel 3.1 Daftar Fitur Masukan pada Dataset *Obesity* UCI**

| Kode Fitur | Arti Fitur | Kelompok | Tipe Data Asal | Rentang atau Pilihan Nilai |
|---|---|---|---|---|
| Gender | Jenis kelamin | Demografi | Kategori | Female, Male |
| Age | Usia (tahun) | Demografi | Numerik | 14 sampai 61 |
| Height | Tinggi badan (meter) | Antropometri | Numerik | 1,45 sampai 1,98 |
| Weight | Berat badan (kilogram) | Antropometri | Numerik | 39 sampai 173 |
| family_history_with_overweight | Riwayat kelebihan berat badan di keluarga | Demografi | Kategori | yes, no |
| FAVC | Sering mengonsumsi makanan tinggi kalori | Pola Makan | Kategori | yes, no |
| FCVC | Frekuensi makan sayur pada waktu makan | Pola Makan | Numerik (skala 1–3) | 1 (jarang), 2 (kadang), 3 (selalu) |
| NCP | Jumlah makan utama dalam sehari | Pola Makan | Numerik (skala 1–4) | 1 sampai 4 kali |
| CAEC | Kebiasaan makan camilan di sela waktu makan | Pola Makan | Kategori bertingkat | no, Sometimes, Frequently, Always |
| SMOKE | Kebiasaan merokok | Gaya Hidup | Kategori | yes, no |
| CH2O | Konsumsi air minum harian (liter) | Pola Makan | Numerik (skala 1–3) | Kurang dari 1 L (1), 1–2 L (2), lebih dari 2 L (3) |
| SCC | Kebiasaan memantau asupan kalori | Pola Makan | Kategori | yes, no |
| FAF | Frekuensi aktivitas fisik per minggu | Gaya Hidup | Numerik (skala 0–3) | 0 (tidak pernah) sampai 3 (4–5 hari atau lebih) |
| TUE | Waktu pemakaian perangkat layar per hari | Gaya Hidup | Numerik (skala 0–2) | 0 (0–2 jam), 1 (3–5 jam), 2 (lebih dari 5 jam) |
| CALC | Frekuensi konsumsi minuman beralkohol | Pola Makan | Kategori bertingkat | no, Sometimes, Frequently, Always |
| MTRANS | Transportasi utama yang biasa dipakai | Gaya Hidup | Kategori | Automobile, Motorbike, Bike, Public_Transportation, Walking |

Kolom target NObeyesdad mengelompokkan kondisi berat badan ke dalam tujuh kelas mengacu pada rentang BMI standar WHO. Di dalam layanan prediksi ObeSense, ketujuh kelas tersebut juga dipetakan ke empat tingkat risiko untuk mempermudah pembacaan status oleh pengguna *mobile* maupun admin. Jumlah baris setiap kelas setelah pembersihan data duplikat ditunjukkan pada Tabel 3.2.

**Tabel 3.2 Sebaran Tujuh Kelas Target NObeyesdad dan Pemetaan Tingkat Risiko**

| Urutan | Nama Kelas Target | Acuan BMI (kg/m²) | Tingkat Risiko Sistem | Jumlah Baris Bersih | Persentase |
|---|---|---|---|---|---|
| 1 | Insufficient_Weight | Kurang dari 18,5 | Rendah (*Low*) | 267 | 12,79% |
| 2 | Normal_Weight | 18,5 sampai 24,9 | Rendah (*Low*) | 282 | 13,51% |
| 3 | Overweight_Level_I | 25,0 sampai 27,4 | Sedang (*Moderate*) | 276 | 13,22% |
| 4 | Overweight_Level_II | 27,5 sampai 29,9 | Sedang (*Moderate*) | 290 | 13,90% |
| 5 | Obesity_Type_I | 30,0 sampai 34,9 | Tinggi (*High*) | 351 | 16,82% |
| 6 | Obesity_Type_II | 35,0 sampai 39,9 | Tinggi (*High*) | 297 | 14,23% |
| 7 | Obesity_Type_III | 40,0 atau lebih | Kritis (*Critical*) | 324 | 15,52% |
| **Total** | | | | **2.087** | **100,00%** |

![Distribusi 7 Kelas Target dan Sebaran BMI Aktual per Kelas](images/gambar_3_2_distribusi_kelas.png)

**Gambar 3.2 Distribusi 7 Kelas Target Bersih dan Sebaran BMI Aktual terhadap Acuan WHO**

---

## 3.2 Prapemrosesan Data (*Data Preprocessing*)

Tahap penyiapan data dikerjakan pada berkas train.py sebelum data dimasukkan ke algoritma *machine learning*. Dari 2.111 baris awal, ditemukan 24 baris yang isinya kembar persis. Baris kembar tersebut dihapus memakai fungsi drop_duplicates supaya sampel yang sama tidak ikut masuk ke data latih dan data uji sekaligus. Sisa data bersih berjumlah 2.087 baris.

Data bersih kemudian dipecah menjadi 80% data latih (1.669 baris) dan 20% data uji (418 baris) dengan nilai acak tetap (random_state bernilai 42). Pembagian memakai pengaturan stratify pada kolom target agar perbandingan jumlah sampel ketujuh kelas di data latih dan data uji tetap seimbang sesuai proporsi pada Tabel 3.2.

Karena keenam belas fitur memiliki jenis data yang berbeda, pengolahan kolom disatukan memakai ColumnTransformer dari scikit-learn dengan tiga jalur perlakuan:
1. Fitur numerik (Age, Height, Weight, FCVC, NCP, CH2O, FAF, dan TUE; atau tanpa Height dan Weight pada Skenario B) melewati pengisian nilai kosong dengan nilai tengah (*median*) lalu diseragamkan skalanya menggunakan StandardScaler.
2. Fitur kategori nominal yang tidak memiliki urutan tingkatan (Gender, family_history_with_overweight, FAVC, SMOKE, SCC, dan MTRANS) melewati pengisian nilai terbanyak (*most frequent*) lalu diubah menjadi kolom biner terpisah dengan OneHotEncoder. Pengaturan handle_unknown diberi nilai ignore agar model tidak gagal jika menerima kategori yang belum dikenal.
3. Fitur kategori bertingkat (CAEC dan CALC) diubah menjadi angka berurutan 0, 1, 2, dan 3 menggunakan OrdinalEncoder sesuai urutan tingkatannya, yaitu no, Sometimes, Frequently, dan Always.

Seluruh tahapan ColumnTransformer digabung langsung dengan objek model ke dalam satu kesatuan Pipeline, kemudian disimpan menjadi berkas .joblib. Ketika data baru dikirim oleh pengguna dari siklus pemantauan 14 hari, layanan Python juga melakukan penyesuaian satuan lebih dulu di berkas app.py. Nilai tinggi badan yang dikirim dalam sentimeter (di atas angka 3) otomatis dibagi 100 menjadi meter. Nilai rata-rata atau modus dari catatan harian dibatasi agar tidak keluar dari rentang skala dataset (contohnya FCVC dan CH2O dijaga antara 1 sampai 3, NCP antara 1 sampai 4, FAF antara 0 sampai 3, dan TUE antara 0 sampai 2). Urutan pengolahan data dari tahap pelatihan sampai prediksi ditunjukkan pada Gambar 3.1.

```mermaid
flowchart TD
    A(["Dataset Mentah UCI (2.111 Baris)"]) --> B["Hapus 24 Baris Duplikat (2.087 Baris Bersih)"]
    B --> C["Bagi Data Terstratifikasi 80:20 (1.669 Latih, 418 Uji)"]
    C --> D["Pisahkan Fitur Skenario A (16 Fitur) dan Skenario B (14 Fitur)"]
    D --> E["ColumnTransformer: StandardScaler, OneHotEncoder, OrdinalEncoder"]
    E --> F["Latih dan Uji Model (Logistic Regression, RF Baseline, RF Tuned)"]
    F --> G["Simpan Pipeline Terbaik (.joblib) dan Berkas metadata.json"]

    H(["Data Pasien + Agregasi Siklus 14 Hari"]) --> I["Normalisasi Satuan dan Batas Skala di app.py"]
    I --> J{"Height dan Weight Tersedia?"}
    J -- "Ya" --> K["Muat pipeline_full.joblib (Skenario A) dan pipeline_lifestyle.joblib (Skenario B)"]
    J -- "Tidak" --> L["Muat pipeline_lifestyle.joblib (Skenario B) Saja"]
    K --> M["Hitung 5 Faktor SHAP pada Skenario B dan Susun Rekomendasi Aturan"]
    L --> M
    M --> N(["Keluaran Kelas Obesitas, Peluang, SHAP, dan Rekomendasi"])
```

**Gambar 3.1 Alur Prapemrosesan, Pelatihan, dan Prediksi pada Layanan Sistem Cerdas**

---

## 3.3 Perancangan Model *Random Forest* dan Skenario Eksperimen

Pengujian model pada proyek ini dibagi ke dalam dua skenario masukan fitur:
1. Skenario A (*Full*, 16 fitur) menggunakan seluruh fitur pada Tabel 3.1 termasuk tinggi badan (Height) dan berat badan (Weight). Skenario ini dipakai untuk menentukan status obesitas aktual pasien saat data ukuran fisik tersedia.
2. Skenario B (*Lifestyle-Only*, 14 fitur) menghapus kolom Height dan Weight sehingga model murni membaca usia, jenis kelamin, riwayat keluarga, pola makan, dan aktivitas fisik. Skenario ini dibuat karena pada penggunaan sehari-hari tidak semua pengguna langsung mengisi berat dan tinggi badan terbaru, sekaligus untuk melihat kecenderungan risiko yang ditimbulkan oleh kebiasaan hidup semata tanpa tertutup rumus BMI.

Pada masing-masing skenario tersebut diuji tiga susunan model sehingga total terdapat enam percobaan. Model pertama adalah Logistic Regression sebagai pembanding linear dasar (*baseline*). Model kedua adalah *Random Forest* dengan pengaturan bawaan (*baseline*). Model ketiga adalah *Random Forest* dengan pengaturan parameter hasil penyetelan (*tuned*). Seluruh model diberi pengaturan pembobotan kelas (class_weight) untuk menjaga keadilan bobot antar-kelas. Rincian parameter keenam percobaan tercantum pada Tabel 3.3.

**Tabel 3.3 Pengaturan Parameter pada Enam Percobaan Model**

| Nomor | Nama Model | Skenario | Jumlah Fitur | Pengaturan Parameter Utama |
|---|---|---|---|---|
| 1 | Logistic Regression (*Baseline*) | A (*Full*) | 16 | max_iter = 1000, class_weight = balanced |
| 2 | Logistic Regression (*Baseline*) | B (*Lifestyle-Only*) | 14 | max_iter = 1000, class_weight = balanced |
| 3 | *Random Forest* (*Baseline*) | A (*Full*) | 16 | n_estimators = 100, max_depth = None, class_weight = balanced, random_state = 42 |
| 4 | *Random Forest* (*Baseline*) | B (*Lifestyle-Only*) | 14 | n_estimators = 100, max_depth = None, class_weight = balanced, random_state = 42 |
| 5 | *Random Forest* (*Tuned*) | A (*Full*) | 16 | n_estimators = 100, max_depth = 30, min_samples_split = 2, min_samples_leaf = 2, max_features = None, class_weight = balanced |
| 6 | *Random Forest* (*Tuned*) | B (*Lifestyle-Only*) | 14 | n_estimators = 100, max_depth = 25, min_samples_split = 3, min_samples_leaf = 1, max_features = log2, class_weight = balanced_subsample |

Pada Skenario A (*Tuned*), max_features disetel ke None agar setiap percabangan pohon dapat menimbang seluruh fitur termasuk pasangan berat dan tinggi badan secara bersamaan, sehingga batas rasio BMI antarkelas terpotong lebih rapi. Sebaliknya pada Skenario B (*Tuned*), max_features dibatasi memakai log2 dengan class_weight bernilai balanced_subsample supaya pohon-pohon di dalam *ensemble* lebih beragam dan tidak hanya bergantung pada satu fitur demografi seperti usia.

---

## 3.4 Hasil Evaluasi Performa Model dan Analisis Fitur

Keenam percobaan dinilai menggunakan data uji yang sama sebanyak 418 baris. Metrik yang dicatat meliputi akurasi data uji, *weighted F1-score* data uji, tingkat kesalahan (*error rate*), jumlah sampel yang salah ditebak, serta rata-rata *weighted F1-score* dari validasi silang 5-*fold* (*StratifiedKFold*) pada data latih untuk kedua model *Random Forest Tuned*. Hasil lengkap pengujian ditunjukkan pada Tabel 3.4.

**Tabel 3.4 Hasil Pengujian Enam Percobaan Model pada 418 Sampel Uji**

| Model | Skenario | Fitur | CV 5-*Fold* F1 | Akurasi Uji (%) | F1 Uji (*Weighted*) | *Error Rate* (%) | Jumlah Salah Tebak |
|---|---|---|---|---|---|---|---|
| Logistic Regression (*Baseline*) | A (*Full*) | 16 | – | 88,76% | 0,8852 | 11,24% | 47 dari 418 |
| Logistic Regression (*Baseline*) | B (*Lifestyle-Only*) | 14 | – | 58,61% | 0,5590 | 41,39% | 173 dari 418 |
| *Random Forest* (*Baseline*) | A (*Full*) | 16 | – | 94,02% | 0,9408 | 5,98% | 25 dari 418 |
| *Random Forest* (*Baseline*) | B (*Lifestyle-Only*) | 14 | – | 86,84% | 0,8680 | 13,16% | 55 dari 418 |
| *Random Forest* (*Tuned*) | A (*Full*) | 16 | 0,9434 | 96,41% | 0,9641 | 3,59% | 15 dari 418 |
| *Random Forest* (*Tuned*) | B (*Lifestyle-Only*) | 14 | 0,8445 | 84,69% | 0,8478 | 15,31% | 64 dari 418 |

Dari Tabel 3.4 terlihat beberapa temuan utama:
1. Pada Skenario A, *Random Forest Tuned* meraih akurasi tertinggi sebesar 96,41% (hanya meleset 15 baris dari 418 data uji), naik dari versi *baseline* yang mencatat 94,02% (25 salah tebak) dan jauh di atas Logistic Regression yang memperoleh 88,76% (47 salah tebak). Nilai validasi silang 5-*fold* sebesar 0,9434 juga berdekatan dengan F1 data uji sebesar 0,9641, menandakan model stabil dan tidak mengalami *overfitting*.
2. Perbedaan paling mencolok muncul ketika fitur tinggi dan berat badan dilepas pada Skenario B. Akurasi Logistic Regression anjlok ke 58,61% dengan 173 kesalahan tebak karena model linear kesulitan memisahkan tujuh kelas obesitas dari interaksi pola makan dan aktivitas fisik yang sifatnya tidak berbanding lurus. Pada kondisi yang sama, model berbasis pohon keputusan jauh lebih unggul: *Random Forest Baseline* mencapai 86,84% (55 salah tebak) dan *Random Forest Tuned* mencapai 84,69% (F1 0,8478, 64 salah tebak) dengan nilai validasi silang 5-*fold* yang sangat konsisten sebesar 0,8445 berkat pembatasan kedalaman pohon dan fitur (max_depth = 25, max_features = log2).

![Perbandingan Akurasi 6 Percobaan Model Skenario A vs B](images/gambar_3_3_perbandingan_model.png)

**Gambar 3.3 Perbandingan Akurasi Uji Enam Percobaan Model pada Skenario A dan Skenario B**

Untuk melihat sebaran kesalahan prediksi pada tiap kelas secara rinci, matriks kebingungan (*confusion matrix*) dari kedua model *Random Forest Tuned* pada 418 data uji ditampilkan pada Gambar 3.4. Mayoritas kesalahan prediksi hanya bergeser ke kelas yang berdekatan secara ordinal.

![Confusion Matrix 7 Kelas Skenario A dan Skenario B](images/gambar_3_4_confusion_matrix.png)

**Gambar 3.4 *Confusion Matrix* 7 Kelas pada 418 Sampel Uji (Skenario A dan Skenario B)**

Alasan perubahan akurasi antara Skenario A dan Skenario B dapat dilihat lebih jelas dari pembagian bobot pengaruh fitur (*feature importance*) kedua model *Random Forest Tuned*. Karena fitur nominal sempat dipecah menjadi beberapa kolom oleh OneHotEncoder, bobot tiap pecahan kolom dijumlahkan kembali ke nama fitur asalnya di berkas train.py agar perbandingannya setara. Perbandingan bobot fitur kedua skenario disajikan pada Tabel 3.5.

**Tabel 3.5 Perbandingan Bobot *Feature Importance* Skenario A dan Skenario B**

| Peringkat | Skenario A (*Full*, 16 Fitur) | Bobot A | Skenario B (*Lifestyle-Only*, 14 Fitur) | Bobot B |
|---|---|---|---|---|
| 1 | Weight (Berat Badan) | 0,4625 | Age (Usia) | 0,1496 |
| 2 | Height (Tinggi Badan) | 0,2394 | FCVC (Frekuensi Sayur) | 0,1274 |
| 3 | Gender (Jenis Kelamin) | 0,1567 | NCP (Jumlah Makan Utama) | 0,0956 |
| 4 | Age (Usia) | 0,0394 | FAF (Aktivitas Fisik) | 0,0952 |
| 5 | FAVC (Makanan Tinggi Kalori) | 0,0225 | TUE (Waktu Layar) | 0,0886 |
| 6 | FAF (Aktivitas Fisik) | 0,0142 | CH2O (Konsumsi Air) | 0,0868 |
| 7 | CAEC (Kebiasaan Ngemil) | 0,0138 | Gender (Jenis Kelamin) | 0,0763 |
| 8 | FCVC (Frekuensi Sayur) | 0,0129 | Riwayat Keluarga Obesitas | 0,0641 |
| 9 | CH2O (Konsumsi Air) | 0,0078 | MTRANS (Transportasi) | 0,0549 |
| 10 | TUE (Waktu Layar) | 0,0076 | CALC (Konsumsi Alkohol) | 0,0523 |
| 11 | NCP (Jumlah Makan Utama) | 0,0067 | CAEC (Kebiasaan Ngemil) | 0,0485 |
| 12 | CALC (Konsumsi Alkohol) | 0,0061 | FAVC (Makanan Tinggi Kalori) | 0,0355 |
| 13 | MTRANS (Transportasi) | 0,0041 | SCC (Pantau Kalori) | 0,0180 |
| 14 | Riwayat Keluarga Obesitas | 0,0036 | SMOKE (Merokok) | 0,0073 |
| 15 | SMOKE (Merokok) | 0,0018 | – | – |
| 16 | SCC (Pantau Kalori) | 0,0010 | – | – |

Pada Skenario A, sekitar 70% keputusan pohon ditentukan oleh gabungan Weight (46,25%) dan Height (23,94%), sedangkan seluruh fitur pola makan dan aktivitas fisik masing-masing hanya mendapat porsi di bawah 2,5%. Begitu kedua ukuran tubuh tersebut dikeluarkan pada Skenario B, beban keputusan terbagi merata ke fitur perilaku harian, terutama konsumsi sayur FCVC (12,74%), jumlah makan utama NCP (9,56%), aktivitas fisik FAF (9,52%), waktu layar TUE (8,86%), dan konsumsi air CH2O (8,68%) mendampingi usia Age (14,96%). Perbandingan visual sepuluh fitur teratas kedua skenario ditunjukkan pada Gambar 3.5.

![Perbandingan Feature Importance Skenario A dan Skenario B](images/gambar_3_5_feature_importance.png)

**Gambar 3.5 Perbandingan Bobot *Feature Importance* (Top 10 Fitur) Skenario A dan Skenario B**

Selain bobot fitur dari pohon keputusan, sistem juga menghitung korelasi Pearson antara delapan variabel utama terhadap urutan kelas obesitas (diberi kode urut 0 sampai 6) untuk ditampilkan pada halaman analitik web. Hasil perhitungan korelasi tersebut dirangkum pada Tabel 3.6.

**Tabel 3.6 Nilai Korelasi Pearson Fitur Utama terhadap Urutan Kelas Obesitas**

| Fitur | Koefisien Korelasi (r) | Kategori Dampak | Keterangan |
|---|---|---|---|
| Weight (Berat Badan) | +0,91 | Faktor Risiko Utama | Hubungan searah sangat kuat karena kelas target dibentuk dari rasio BMI. |
| Riwayat Keluarga Obesitas | +0,50 | Faktor Risiko Utama | Adanya riwayat keluarga berbanding lurus dengan kenaikan kelas obesitas. |
| Age (Usia) | +0,28 | Faktor Risiko | Kelas obesitas cenderung naik seiring bertambahnya usia sampel. |
| FAVC (Makanan Tinggi Kalori) | +0,25 | Faktor Risiko | Kebiasaan makan tinggi kalori berkorelasi positif terhadap kenaikan risiko. |
| FCVC (Konsumsi Sayur) | +0,23 | Faktor Risiko (Non-linear) | Memiliki pola non-linear antar-subkelas pada dataset. |
| CH2O (Konsumsi Air) | +0,13 | Korelasi Lemah | Kebutuhan minum harian cenderung ikut bertambah pada bobot tubuh besar. |
| TUE (Waktu Layar) | -0,12 | Korelasi Lemah | Berkaitan tidak langsung dengan kebiasaan duduk pasif dan usia muda. |
| FAF (Aktivitas Fisik) | -0,21 | Protektif | Semakin rutin berolahraga, semakin rendah kecenderungan kelas obesitas. |

![Korelasi Pearson Fitur Utama terhadap Urutan Kelas Obesitas](images/gambar_3_6_korelasi_pearson.png)

**Gambar 3.6 Koefisien Korelasi Pearson (r) Fitur Utama terhadap Urutan Kelas Obesitas**

---

## 3.5 Penjelasan Prediksi (SHAP) dan Aturan Rekomendasi

Layanan prediksi menyertakan perhitungan nilai SHAP (*Shapley Additive Explanations*) lokal pada setiap permintaan analisis risiko untuk menunjukkan faktor kebiasaan penyebabnya. Perhitungan dijalankan memakai TreeExplainer pada model Skenario B (*Lifestyle-Only*). Model Skenario B sengaja dipilih untuk perhitungan SHAP supaya daftar lima faktor teratas benar-benar menyoroti kebiasaan makan dan aktivitas pengguna. Jika SHAP dihitung dari Skenario A, urutan teratas akan selalu ditempati oleh berat dan tinggi badan yang tidak bisa diubah secara langsung dalam keseharian.

Untuk setiap satu baris data pasien, TreeExplainer menghasilkan nilai kontribusi tiap kolom terhadap peluang kelas yang terpilih. Kolom pecahan hasil *one-hot encoding* dijumlahkan kembali ke nama fitur induknya, kemudian diurutkan berdasarkan nilai mutlak terbesar dan diambil lima fitur teratas. Fitur dengan nilai SHAP bertanda positif (lebih besar atau sama dengan nol) diberi label pendorong risiko (risk_up) karena mendorong peluang ke kelas prediksi tersebut, sedangkan nilai bertanda negatif diberi label faktor pelindung (protective).

Di samping penjelasan SHAP, berkas app.py juga menyusun daftar saran praktis menggunakan delapan aturan bersyarat (*rule-based*) berdasarkan nilai masukan pasien dan tingkat risiko akhirnya. Rincian kedelapan aturan tersebut tercantum pada Tabel 3.7.

**Tabel 3.7 Aturan Pembentukan Rekomendasi Gaya Hidup (*Rule-Based*)**

| No | Syarat Pemeriksaan Nilai Fitur | Teks Rekomendasi yang Dihasilkan |
|---|---|---|
| 1 | FAF < 1,5 | Tingkatkan aktivitas fisik (FAF) menjadi minimal 150 menit olahraga sedang per minggu. |
| 2 | FCVC < 2,5 | Tambahkan porsi sayur dan buah pada setiap waktu makan utama (target FCVC skala 3). |
| 3 | TUE >= 1,5 | Kurangi waktu layar/screen time (TUE) dan selingi dengan peregangan setiap 1 jam. |
| 4 | FAVC = yes | Batasi konsumsi makanan tinggi kalori, gorengan, dan makanan cepat saji (FAVC). |
| 5 | CH2O < 2,0 | Tingkatkan konsumsi air putih harian menjadi minimal 2 liter per hari (CH2O). |
| 6 | CAEC bernilai Frequently atau Always | Kurangi frekuensi ngemil di antara waktu makan utama (CAEC) atau ganti dengan buah/kacang. |
| 7 | SMOKE = yes | Pertimbangkan program berhenti merokok untuk menurunkan risiko komorbiditas metabolik. |
| 8 | Tingkat risiko High atau Critical | Disarankan konsultasi langsung dengan dokter atau ahli gizi untuk evaluasi klinis terukur. |

Apabila seorang pengguna sudah memiliki kebiasaan yang baik sehingga tidak ada satu pun dari delapan syarat di atas yang terpenuhi, sistem akan memberikan satu pesan bawaan, yaitu anjuran untuk mempertahankan pola makan seimbang, kecukupan minum, dan aktivitas fisik rutin saat ini.

Sebagai gambaran alur kerja sistem cerdas dari awal hingga akhir, misalkan seorang pengguna laki-laki berusia 24 tahun dengan tinggi 170 cm (diubah otomatis menjadi 1,70 m) dan berat 90 kg memiliki riwayat keluarga obesitas, tidak merokok, serta hasil agregasi siklus 14 harinya menunjukkan rata-rata olahraga rendah (FAF = 0,5), waktu layar tinggi (TUE = 2,0), sayur sedang (FCVC = 2,0), makan utama 3 kali, sering makan tinggi kalori (FAVC = yes), minum air 1,5 liter, dan sering ngemil (CAEC = Frequently). Layanan menghitung nilai BMI sebesar 31,1 kg/m², menjalankan model Skenario A yang menghasilkan kelas Obesity_Type_I (risiko Tinggi), serta menjalankan model Skenario B untuk melihat proyeksi risiko dari pola hidupnya. Selanjutnya SHAP mengambil lima kebiasaan dengan dampak terbesar dari Skenario B sebagaimana divisualisasikan pada Gambar 3.7, dan fungsi aturan memeriksa Tabel 3.7 lalu mengeluarkan tujuh saran sekaligus (aturan nomor 1, 2, 3, 4, 5, 6, dan 8) untuk ditampilkan pada layar pengguna.

![Penjelasan Lokal SHAP Studi Kasus Subbab 3.5](images/gambar_3_7_shap_studi_kasus.png)

**Gambar 3.7 Visualisasi Kontribusi Nilai SHAP Lokal (5 Faktor Gaya Hidup Teratas) pada Studi Kasus**
