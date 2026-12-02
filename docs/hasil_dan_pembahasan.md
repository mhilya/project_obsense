# BAB II

# HASIL DAN PEMBAHASAN WEBSITE

## 2.1 Gambaran Umum Website

Website ObeSense merupakan aplikasi *web admin* yang digunakan oleh administrator dan tenaga kesehatan untuk mengelola data pengguna, memantau hasil asesmen risiko obesitas, serta memberikan evaluasi klinis secara terpusat. Seluruh permintaan data dari website diarahkan melalui API *Gateway* pada port 4000, sehingga antarmuka web tetap terpisah dari masing-masing layanan dan *database* di sisi *backend*.

Akses pengguna pada website dibagi menjadi halaman publik (*login* dan *register*) serta halaman terproteksi yang hanya bisa dibuka setelah berhasil masuk. Pengelola sistem dibedakan ke dalam dua peran, yaitu *admin* dan *super admin*. Akun *admin* dapat mengakses seluruh menu pemantauan pasien, analitik model, evaluasi klinis, konfigurasi sistem, dan *audit log*, sedangkan menu Manajemen Admin hanya dibuka untuk *super admin*.

Website ObeSense menyediakan delapan menu utama pada *sidebar* navigasi dengan pembagian fungsi seperti pada Tabel 2.1.

**Tabel 2.1 Ringkasan Modul Utama pada *Web Admin* ObeSense**

| No | Nama Modul            | Rute             | Hak Akses              | Fungsi Utama                                                                                                                                                               |
| -- | --------------------- | ---------------- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1  | *Dashboard*         | /dashboard       | Admin, *Super Admin* | Menampilkan ringkasan jumlah pengguna, total asesmen, sebaran kelas obesitas, dan tingkat risiko.                                                                          |
| 2  | Manajemen Pengguna    | /users           | Admin, *Super Admin* | Mengelola data pasien (tambah, ubah, cari, *soft-delete*, dan *restore*) serta melihat detail profil antropometri dan hasil prediksi.                                  |
| 3  | Manajemen Data        | /data-management | Admin, *Super Admin* | Menampilkan daftar asesmen pasien, menjalankan prediksi *Random Forest* langsung (Skenario A, Skenario B, dan SHAP), serta ekspor data ke CSV.                           |
| 4  | Laporan dan Analitik  | /analytics       | Admin, *Super Admin* | Menampilkan perbandingan evaluasi model (eksperimen A/B), grafik *feature importance* untuk skenario penuh maupun *lifestyle-only*, serta *correlation heatmap*.     |
| 5  | Evaluasi Klinis Admin | /evaluations     | Admin, *Super Admin* | Menyimpan evaluasi klinis manual secara *append-only* (catatan, rekomendasi klinis, dan penyesuaian tingkat risiko) agar langsung terbaca di aplikasi *mobile* pasien. |
| 6  | Konfigurasi Sistem    | /configurations  | Admin, *Super Admin* | Mengatur parameter sistem, termasuk ambang batas kategori BMI mengacu pada WHO.                                                                                            |
| 7  | *Audit Logs*        | /audit-logs      | Admin, *Super Admin* | Mencatat riwayat aksi penting administrator, seperti pembuatan evaluasi klinis dan perubahan konfigurasi.                                                                  |
| 8  | Manajemen Admin       | /admins          | *Super Admin*        | Mengelola akun pengelola sistem, mulai dari tambah admin, ubah status aktif, hingga reset kata sandi.                                                                      |

---

## 2.2 Arsitektur Website

### 2.2.1 *Client* Website Menggunakan React

Bagian *client* website dibangun dengan React versi 19. Tampilan diatur menggunakan Tailwind CSS, sedangkan ikon memakai pustaka Lucide React. Kode program disimpan di folder src dan dibagi ke beberapa folder sesuai kegunaannya, seperti terlihat pada Tabel 2.2.

**Tabel 2.2 Struktur Folder *Client* Website**

| Folder     | Kegunaan                                                                                                                          |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------- |
| pages      | Halaman untuk setiap menu, misalnya *Dashboard*, Manajemen Pengguna, dan Evaluasi Klinis.                                       |
| components | Komponen tampilan yang dipakai berulang, seperti grafik *feature importance*, *correlation heatmap*, dan modal detail pasien. |
| layouts    | Kerangka halaman, yaitu AuthLayout untuk halaman *login* dan MainLayout untuk halaman yang memiliki *sidebar* dan *navbar*. |
| routes     | Pengaturan alamat halaman dan pembatasan akses.                                                                                   |
| context    | Penyimpanan data yang dipakai bersama oleh banyak halaman.                                                                        |
| services   | Kumpulan fungsi untuk memanggil API.                                                                                              |
| utils      | Fungsi bantu, contohnya fungsi ekspor data ke CSV.                                                                                |

Perpindahan halaman diatur dengan React Router versi 7. Halaman yang membutuhkan *login* dibungkus komponen ProtectedRoute, sehingga pengguna yang belum masuk akan diarahkan ke halaman *login*. Halaman Manajemen Admin diberi pembatasan tambahan melalui komponen SuperAdminRoute karena hanya boleh dibuka oleh *super admin*.

Data yang perlu diakses dari banyak halaman disimpan menggunakan React Context. AuthContext menyimpan status *login* dan data admin yang sedang masuk. ThemeContext dipakai untuk mengganti tema terang dan gelap, dan NotificationContext dipakai untuk memunculkan notifikasi singkat setelah data berhasil disimpan atau terjadi kesalahan.

Permintaan data ke *server* dilakukan menggunakan Axios. Pengaturannya dibuat di satu berkas, yaitu api.js, dengan alamat tujuan API *Gateway* di http://localhost:4000/api. Setiap kali website mengirim permintaan, token JWT yang tersimpan di *browser* akan ditambahkan ke *header* Authorization secara otomatis. Jika *server* membalas dengan status 401 karena token sudah tidak berlaku, data sesi akan dihapus dan pengguna dikembalikan ke halaman *login*.

Fungsi pemanggilan API tidak ditulis langsung di halaman, tetapi dipisah ke dalam beberapa berkas di folder services berdasarkan jenis datanya, misalnya authService untuk autentikasi, userService untuk data pengguna, assessmentService untuk data asesmen, dan evaluationService untuk evaluasi klinis. Dengan cara ini, jika alamat *endpoint* berubah, perbaikan cukup dilakukan di satu tempat.

---

### 2.2.2 *Backend Microservices* Menggunakan Express.js

Bagian *server* ObeSense dibagi menjadi beberapa layanan kecil (*microservices*) yang masing-masing berjalan di port sendiri. Setiap layanan dibangun dengan Node.js dan *framework* Express.js, dan hanya mengurus satu jenis data, misalnya autentikasi atau asesmen. Jika salah satu layanan perlu diperbaiki, layanan yang lain tetap bisa berjalan.

Website dan aplikasi *mobile* tidak memanggil layanan tersebut satu per satu. Semua permintaan dikirim ke API *Gateway* di port 4000, kemudian *gateway* meneruskannya ke layanan yang sesuai berdasarkan awalan alamatnya. Proses penerusan ini memakai pustaka http-proxy-middleware. API *Gateway* juga dilengkapi pembatasan asal permintaan (CORS *whitelist*), *security headers* (seperti X-Frame-Options dan Referrer-Policy), serta *rate limiter* yang menolak permintaan berlebih dengan kode 429. Jika layanan tujuan sedang mati, *gateway* akan membalas dengan status 502 dan pesan bahwa layanan tidak tersedia. Pembagian alamat pada *gateway* dapat dilihat pada Tabel 2.3.

**Tabel 2.3 Pembagian *Service* pada *Backend* ObeSense**

| *Service*        | Port | Awalan Alamat                            | Tugas                                                                                                                                      |
| ------------------ | ---- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| API *Gateway*    | 4000 | –                                       | Pintu masuk tunggal yang meneruskan permintaan ke *service* tujuan.                                                                      |
| auth-service       | 4001 | /api/auth                                | Registrasi, *login* pengguna dan admin, pembuatan token JWT, ubah kata sandi, reset kata sandi dengan OTP, serta pengelolaan akun admin. |
| user-service       | 4002 | /api/users                               | Data profil pengguna, seperti tinggi badan, berat badan, usia, jenis kelamin, riwayat keluarga, dan kebiasaan merokok.                     |
| assessment-service | 4003 | /api/cycles dan /api/assessments         | Siklus pemantauan 14 hari, catatan harian, agregasi data kebiasaan, serta penyimpanan hasil prediksi.                                      |
| admin-service      | 4005 | /api/evaluations dan /api/configurations | Evaluasi klinis manual dari admin dan pengaturan sistem, seperti ambang batas BMI.                                                         |
| audit-service      | 4006 | /api/audit                               | Pencatatan riwayat aksi penting yang dilakukan admin.                                                                                      |

Pengguna dan admin yang berhasil *login* akan menerima token JWT dari auth-service. Pada proses ini, kata sandi dicocokkan dengan *hash* yang disimpan menggunakan bcryptjs. Token tersebut kemudian dikirim oleh *client* di setiap permintaan berikutnya. Setiap layanan memeriksa token secara mandiri menggunakan pustaka jsonwebtoken dengan kunci rahasia yang sama. Isi token juga dipakai untuk membedakan pengguna *mobile* dan admin. Contohnya, saat pengguna *mobile* membuka daftar evaluasi klinis, admin-service hanya mengembalikan evaluasi milik pengguna tersebut.

Sebagian besar layanan terhubung ke MySQL menggunakan pustaka mysql2 dengan *query* SQL langsung. Admin-service berbeda sendiri karena memakai Sequelize sebagai ORM.

Beberapa layanan juga saling memanggil melalui HTTP. Saat pengguna meminta prediksi, assessment-service mengambil data profil dari user-service, lalu mengirimkannya bersama hasil agregasi kebiasaan ke layanan *machine learning*. Admin-service mengirim catatan ke audit-service setiap kali admin menyimpan evaluasi klinis atau mengubah konfigurasi. Pengiriman catatan ini dibuat tanpa menunggu balasan dari audit-service.

---

### 2.2.3 Integrasi Layanan *Machine Learning* Berbasis Python

Model *Random Forest* tidak dijalankan di dalam layanan Express.js. Model ditempatkan pada layanan terpisah bernama prediction-service yang dibuat dengan Python dan *framework* Flask, berjalan di port 5001. Layanan ini tidak memiliki *database* sendiri. Tugasnya hanya menerima data, menjalankan prediksi, lalu mengirim hasilnya kembali. Pustaka yang digunakan antara lain scikit-learn untuk model, pandas dan NumPy untuk pengolahan data, SHAP untuk penjelasan hasil prediksi, serta joblib untuk menyimpan dan memuat model.

Pelatihan model dilakukan melalui berkas train.py menggunakan dataset *Obesity* dari UCI sebanyak 2.111 baris. Setelah 24 baris duplikat dihapus, data yang tersisa berjumlah 2.087 baris. Data ini dibagi menjadi 80% data latih (1.669 baris) dan 20% data uji (418 baris) dengan pembagian terstratifikasi agar proporsi tiap kelas tetap seimbang. Sebelum masuk ke model, fitur numerik dinormalisasi dengan StandardScaler, fitur kategori biasa diubah dengan *one-hot encoding*, sedangkan fitur CAEC dan CALC yang memiliki urutan tingkat (*no*, *Sometimes*, *Frequently*, *Always*) diubah dengan *ordinal encoding*. Tahap praproses dan model disimpan bersama dalam satu *pipeline* berformat .joblib. Jika berkas model belum ada saat layanan dijalankan, proses pelatihan akan berjalan otomatis terlebih dahulu.

Layanan ini memuat dua model *Random Forest* dengan parameter hasil penyetelan (*hyperparameter tuning*). Perbedaan keduanya terletak pada fitur yang dipakai. Skenario A memakai seluruh 16 fitur termasuk tinggi dan berat badan, sedangkan Skenario B hanya memakai 14 fitur gaya hidup dan demografi tanpa tinggi dan berat badan. Rincian kedua model ditunjukkan pada Tabel 2.4.

**Tabel 2.4 Konfigurasi dan Performa Model *Random Forest***

| Keterangan                          | Skenario A (*Full*) | Skenario B (*Lifestyle-Only*) |
| ----------------------------------- | --------------------- | ------------------------------- |
| Jumlah fitur                        | 16                    | 14                              |
| n_estimators                        | 100                   | 100                             |
| max_depth                           | 30                    | 25                              |
| min_samples_split                   | 2                     | 3                               |
| min_samples_leaf                    | 2                     | 1                               |
| max_features                        | None                  | log2                            |
| class_weight                        | balanced              | balanced_subsample              |
| Akurasi data uji                    | 96,41%                | 84,69%                          |
| F1-score (*weighted*) data uji    | 0,9641                | 0,8478                          |
| F1-score validasi silang 5-*fold* | 0,9434                | 0,8445                          |

Prediction-service menyediakan tiga *endpoint*, yaitu GET /health untuk mengecek status layanan, GET /api/predict/metadata untuk mengambil informasi dataset, hasil eksperimen, *feature importance*, dan korelasi fitur, serta POST /api/predict untuk menjalankan prediksi. *Endpoint* metadata dipakai oleh halaman Laporan dan Analitik di *web admin* untuk menampilkan grafik performa model.

Prediksi tidak dipanggil langsung oleh aplikasi *mobile*. Ketika pengguna meminta analisis risiko, permintaan masuk ke assessment-service terlebih dahulu. Assessment-service mengambil data profil pengguna dari user-service, lalu menggabungkannya dengan hasil agregasi catatan harian selama siklus 14 hari. Untuk fitur angka seperti aktivitas fisik (FAF), waktu layar (TUE), jumlah makan utama (NCP), dan konsumsi air (CH2O) digunakan nilai rata-rata. Untuk fitur pilihan seperti frekuensi sayur (FCVC), kebiasaan ngemil (CAEC), konsumsi alkohol (CALC), pemantauan kalori (SCC), dan transportasi (MTRANS) digunakan nilai yang paling sering muncul (modus). Data gabungan ini dikirim ke POST /api/predict dalam format JSON.

Di sisi Python, data yang diterima dirapikan terlebih dahulu. Tinggi badan dalam satuan sentimeter otomatis diubah ke meter, nilai di luar rentang dataset dibatasi ke nilai minimum atau maksimumnya, dan isian berbahasa Indonesia seperti "kadang" atau "sering" diubah ke kategori aslinya. Skenario B selalu dijalankan. Skenario A hanya dijalankan jika tinggi dan berat badan tersedia, dan pada kondisi ini nilai BMI juga dihitung.

Hasil yang dikirim kembali berisi kelas obesitas, tingkat risiko, dan probabilitas untuk setiap kelas dari kedua skenario. Tingkat risiko ditentukan dari kelas hasil prediksi: *Insufficient Weight* dan *Normal Weight* masuk risiko rendah (*Low*), *Overweight Level* I dan II masuk risiko sedang (*Moderate*), *Obesity Type* I dan II masuk risiko tinggi (*High*), dan *Obesity Type* III masuk risiko kritis (*Critical*). Selain itu, layanan menghitung lima faktor paling berpengaruh dengan SHAP TreeExplainer pada model Skenario B. Skenario B dipilih agar faktor kebiasaan tidak tertutup oleh pengaruh berat dan tinggi badan yang sangat dominan pada Skenario A. Respons juga memuat daftar rekomendasi gaya hidup yang dibuat berdasarkan aturan sederhana, misalnya anjuran menambah aktivitas fisik jika nilai FAF di bawah 1,5.

Setelah menerima respons, assessment-service menyimpan hasil prediksi, faktor SHAP, dan rekomendasi ke tabel assessments, kemudian meneruskannya ke *client*. Jika prediction-service tidak dapat dihubungi, assessment-service membalas dengan status 502 beserta pesan bahwa layanan *machine learning* belum berjalan.

---

### 2.2.4 Penyimpanan Data Menggunakan MySQL

Penyimpanan data ObeSense menggunakan MySQL di port 3306 dengan mesin penyimpanan InnoDB dan pengodean karakter utf8mb4. Sesuai pembagian layanan pada *backend*, satu server MySQL menampung lima *database* terpisah (auth_db, user_db, assessment_db, admin_db, dan audit_db). Setiap layanan hanya terhubung ke *database* miliknya sendiri melalui *connection pool* menggunakan pustaka mysql2, kecuali admin-service yang memakai ORM Sequelize. Layanan prediction-service tidak terhubung ke MySQL karena hanya bertugas menjalankan perhitungan model.

Saat pertama kali dinyalakan, masing-masing layanan memeriksa keberadaan *database* dan tabelnya, lalu membuat skemanya jika belum ada. Auth-service juga otomatis menambahkan satu akun *super admin* awal apabila tabel admins masih kosong, sedangkan admin-service mengisi nilai awal pengaturan ambang batas BMI. Diagram entitas, struktur kolom, dan relasi tabel dibahas pada subbab 2.5.

---

## 2.3 *Flowchart* Alur *Server* dan *Client*

Komunikasi antara *client* website (React) dan *server* menggunakan pertukaran data JSON melalui protokol HTTP. Saat pengguna menjalankan aksi di halaman web, Axios menyiapkan permintaan dan menambahkan token JWT pada *header* Authorization jika sesi *login* tersedia, lalu mengirimkannya ke API *Gateway* di port 4000.

API *Gateway* membaca awalan alamat permintaan dan meneruskannya ke layanan yang sesuai. Jika layanan tujuan sedang mati, *gateway* membalas ke *client* dengan kode 502. Jika layanan aktif dan *endpoint* yang diakses membutuhkan *login*, layanan memeriksa token JWT lebih dulu. Token yang tidak sah atau sudah kedaluwarsa ditolak dengan kode 401. Di sisi *client*, kode 401 ini membuat Axios menghapus sesi lokal dan mengarahkan pengguna kembali ke halaman *login*.

Untuk permintaan dengan token yang sah, layanan menjalankan *query* ke *database* MySQL miliknya sendiri. Pada beberapa fitur, layanan juga memanggil layanan lain lewat HTTP, misalnya assessment-service yang mengambil profil pasien dari user-service dan meminta hasil prediksi ke prediction-service Python di port 5001, atau admin-service yang mengirim catatan ke audit-service. Respons JSON kemudian dikembalikan ke *client* melalui *gateway* untuk ditampilkan pada halaman React, seperti terlihat pada Gambar 2.1.

```mermaid
flowchart TD
    A(["Mulai"]) --> B["Client React Menyiapkan Permintaan HTTP (Axios)"]
    B --> C{"Sesi Token JWT Tersedia?"}
    C -- "Ya" --> D["Sisipkan Header Authorization Bearer Token"]
    C -- "Tidak" --> E["Kirim Permintaan Tanpa Header Token"]
    D --> F["Kirim Permintaan ke API Gateway (:4000)"]
    E --> F
    F --> G{"Layanan Tujuan Aktif?"}
    G -- "Tidak" --> H["Gateway Mengembalikan Respons 502 ke Client"]
    H --> I["Client Menampilkan Notifikasi Layanan Tidak Tersedia"]
    I --> Z(["Selesai"])
    G -- "Ya" --> J["Gateway Meneruskan Permintaan ke Layanan Terkait"]
    J --> K{"Endpoint Membutuhkan Login?"}
    K -- "Ya" --> L{"Token JWT Valid?"}
    L -- "Tidak" --> M["Layanan Mengembalikan Respons 401 ke Client"]
    M --> N["Client Menghapus Sesi dan Arahkan ke Halaman Login"]
    N --> Z
    L -- "Ya" --> O["Proses Query pada Database MySQL Milik Layanan"]
    K -- "Tidak" --> O
    O --> P{"Butuh Data atau Proses Layanan Lain?"}
    P -- "Ya" --> Q["Panggil Layanan Lain via HTTP (user-service / prediction-service Python / audit-service)"]
    Q --> R["Gabungkan Hasil dan Simpan Perubahan bila Perlu"]
    P -- "Tidak" --> R
    R --> S["Kembalikan Respons JSON ke Client melalui Gateway"]
    S --> T["Client Memperbarui State React dan Tampilan Halaman"]
    T --> Z
```

**Gambar 2.1 *Flowchart* Alur Komunikasi *Server* dan *Client***

---

## 2.4 *Flowchart* Sistem Website

Alur penggunaan sistem pada website ObeSense dimulai saat pengelola membuka halaman web di *browser*. Komponen ProtectedRoute memeriksa ketersediaan sesi *login*. Jika pengelola belum masuk, layar menampilkan halaman *login* untuk pengisian email dan kata sandi. Masukan tersebut diperiksa oleh auth-service berdasarkan kecocokan sandi dan status keaktifan akun admin. Jika gagal, pesan kesalahan ditampilkan dan pengguna tetap berada di halaman *login*. Jika berhasil, pengguna diarahkan masuk ke halaman *Dashboard*.

Dari halaman *Dashboard*, pengelola dapat berpindah ke seluruh menu pada *sidebar* seperti yang telah dirangkum pada Tabel 2.1. Tujuh menu utama, mulai dari *Dashboard*, pengelolaan pasien, eksekusi prediksi *Random Forest* beserta ekspor CSV, grafik analitik model, pencatatan evaluasi klinis, pengaturan ambang batas BMI, hingga *audit log*, dapat langsung dibuka oleh akun *admin* maupun *super admin*. Percabangan khusus terdapat pada menu Manajemen Admin yang melewati komponen SuperAdminRoute. Jika yang mengakses hanya berstatus *admin* biasa, akses ditolak dan tampilan dikembalikan ke *Dashboard*, sedangkan *super admin* dapat masuk untuk menambah admin, mengubah status aktif, atau mereset kata sandi.

Saat pengelola selesai menggunakan aplikasi dan menekan tombol keluar (*logout*), token sesi dihapus dari *browser* dan alur berakhir. Gambaran alur sistem website secara menyeluruh disajikan pada Gambar 2.2.

```mermaid
flowchart TD
    A(["Mulai"]) --> B["Buka Website ObeSense"]
    B --> C{"Sudah Login?"}
    C -- "Tidak" --> D["Tampilkan Halaman Login"]
    D --> E["Input Email dan Kata Sandi Admin"]
    E --> F{"Autentikasi Berhasil dan Akun Aktif?"}
    F -- "Tidak" --> G["Tampilkan Pesan Kesalahan Login"]
    G --> D
    F -- "Ya" --> H["Simpan Sesi dan Masuk ke Dashboard"]
    C -- "Ya" --> H

    H --> I["Pilih Menu pada Sidebar"]
    I --> J{"Menu yang Dipilih?"}

    J -- "Dashboard" --> K["Lihat Statistik Pasien dan Sebaran Risiko"]
    J -- "Manajemen Pengguna" --> L["Kelola Data Pasien (Tambah, Ubah, Cari, Soft-Delete, Detail)"]
    J -- "Manajemen Data" --> M["Lihat Asesmen, Jalankan Prediksi RF + SHAP, atau Ekspor CSV"]
    J -- "Laporan dan Analitik" --> N["Lihat Perbandingan Model A/B, Feature Importance, dan Korelasi"]
    J -- "Evaluasi Klinis" --> O["Pilih Pasien dan Simpan Catatan Evaluasi Klinis (Append-Only)"]
    J -- "Konfigurasi Sistem" --> P["Lihat atau Ubah Parameter Ambang Batas BMI"]
    J -- "Audit Logs" --> Q["Lihat Riwayat Jejak Aktivitas Admin"]
    J -- "Manajemen Admin" --> R{"Peran Akun adalah super_admin?"}

    R -- "Tidak" --> S["Tolak Akses dan Kembalikan ke Dashboard"]
    S --> I
    R -- "Ya" --> T["Kelola Akun Admin (Tambah, Status Aktif, Reset Sandi)"]

    K --> U{"Keluar (Logout)?"}
    L --> U
    M --> U
    N --> U
    O --> U
    P --> U
    Q --> U
    T --> U

    U -- "Tidak" --> I
    U -- "Ya" --> V["Hapus Sesi Token dari Browser"]
    V --> W(["Selesai"])
```

**Gambar 2.2 *Flowchart* Sistem Website ObeSense**

---

## 2.5 Perancangan *Database*

Perancangan basis data ObeSense menerapkan pola satu *database* untuk setiap layanan (*database-per-service*). Seluruhnya terdapat lima *database* dengan total sebelas tabel pada MySQL, seperti diringkas pada Tabel 2.5.

**Tabel 2.5 Pembagian *Database* dan Tabel pada Sistem ObeSense**

| Nama *Database* | Layanan Pemilik    | Daftar Tabel                                       | Keterangan Isi                                                                         |
| ----------------- | ------------------ | -------------------------------------------------- | -------------------------------------------------------------------------------------- |
| auth_db           | auth-service       | users, admins, login_attempts, password_reset_otps | Akun masuk pengguna dan admin, riwayat percobaan *login*, serta kode OTP enam digit. |
| user_db           | user-service       | users                                              | Profil demografi dan antropometri pasien.                                              |
| assessment_db     | assessment-service | assessment_cycles, daily_logs, assessments         | Siklus pemantauan 14 hari, catatan kebiasaan harian, dan hasil prediksi model.         |
| admin_db          | admin-service      | admin_evaluations, system_configurations           | Evaluasi klinis manual dari admin dan pengaturan sistem.                               |
| audit_db          | audit-service      | audit_logs                                         | Catatan jejak aktivitas pengelola.                                                     |

### 2.5.1 *Entity Relationship Diagram* (ERD)

Karena tabel tersebar di lima *database* yang berdiri sendiri, diagram ERD pada sistem ini membedakan dua jenis garis penghubung. Garis utuh menunjukkan relasi fisik menggunakan *foreign key* di dalam *database* yang sama, sedangkan garis putus-putus menunjukkan acuan ID secara logis antar-*database* tanpa *foreign key*. Penamaan entitas pada Gambar 2.3 diawali nama *database* masing-masing untuk memperjelas batas kepemilikan tabel.

```mermaid
erDiagram
    auth_db_users {
        int id PK
        varchar name
        varchar email UK
        varchar password
        enum role
        timestamp created_at
        timestamp updated_at
    }

    auth_db_admins {
        int id PK
        varchar name
        varchar email UK
        varchar password
        enum role
        boolean is_active
        datetime last_login_at
        timestamp created_at
        timestamp updated_at
    }

    auth_db_login_attempts {
        int id PK
        varchar email
        enum account_type
        enum status
        varchar ip_address
        varchar user_agent
        timestamp created_at
    }

    auth_db_password_reset_otps {
        int id PK
        varchar email
        enum account_type
        varchar otp_code
        datetime expires_at
        boolean is_used
        timestamp created_at
    }

    user_db_users {
        int id PK
        varchar name
        varchar email UK
        varchar phone
        enum gender
        date birth_date
        int age
        decimal height
        decimal weight
        text address
        boolean family_history_with_overweight
        boolean smoke
        enum status
        datetime deleted_at
        timestamp created_at
        timestamp updated_at
    }

    assessment_db_assessment_cycles {
        int id PK
        int user_id
        int cycle_number
        date start_date
        date end_date
        enum status
        decimal completion_rate
        json aggregated_features
        timestamp created_at
        timestamp updated_at
    }

    assessment_db_daily_logs {
        int id PK
        int cycle_id FK
        int user_id
        date log_date
        int day_number
        int faf
        int tue
        int fcvc
        int ncp
        boolean favc
        decimal ch2o
        enum caec
        boolean scc
        enum calc
        enum mtrans
        text notes
        datetime deleted_at
        timestamp created_at
        timestamp updated_at
    }

    assessment_db_assessments {
        int id PK
        int cycle_id FK
        int user_id
        decimal bmi
        enum obesity_class
        json probability_scores
        enum risk_level
        json recommendations
        json lifestyle_prediction
        json shap_factors
        varchar model_version
        date assessment_date
        datetime deleted_at
        timestamp created_at
        timestamp updated_at
    }

    admin_db_admin_evaluations {
        int id PK
        varchar assessment_id
        varchar user_id
        varchar admin_id
        varchar admin_name
        text evaluation_notes
        text clinical_recommendation
        varchar adjusted_risk_level
        datetime created_at
        datetime updated_at
    }

    admin_db_system_configurations {
        int id PK
        varchar config_key UK
        json config_value
        text description
        varchar last_modified_by
        datetime updated_at
    }

    audit_db_audit_logs {
        int id PK
        int admin_id
        varchar admin_name
        varchar admin_email
        varchar action
        varchar entity_type
        varchar entity_id
        json details
        varchar ip_address
        varchar user_agent
        timestamp created_at
    }

    assessment_db_assessment_cycles ||--o{ assessment_db_daily_logs : "cycle_id (FK)"
    assessment_db_assessment_cycles ||--o{ assessment_db_assessments : "cycle_id (FK)"

    auth_db_users ||..o| user_db_users : "id selaras (logis)"
    auth_db_users ||..o{ auth_db_password_reset_otps : "email (logis)"
    auth_db_admins ||..o{ auth_db_password_reset_otps : "email (logis)"
    user_db_users ||..o{ assessment_db_assessment_cycles : "user_id (logis)"
    user_db_users ||..o{ assessment_db_assessments : "user_id (logis)"
    user_db_users ||..o{ admin_db_admin_evaluations : "user_id (logis)"
    assessment_db_assessments |o..o{ admin_db_admin_evaluations : "assessment_id (logis)"
    auth_db_admins ||..o{ admin_db_admin_evaluations : "admin_id (logis)"
    auth_db_admins ||..o{ audit_db_audit_logs : "admin_id (logis)"
```

**Gambar 2.3 *Entity Relationship Diagram* (ERD) Sistem ObeSense**

---

### 2.5.2 Struktur Tabel *Database*

Kolom, tipe data, dan aturan pada sebelas tabel diuraikan berikut ini sesuai pembagian *database* masing-masing.

#### A. *Database* auth_db

Empat tabel pada auth_db menangani akun pengguna, akun admin, riwayat percobaan *login*, serta kode OTP reset kata sandi (Tabel 2.6 sampai Tabel 2.9).

**Tabel 2.6 Struktur Tabel users pada auth_db**

| Nama Kolom | Tipe Data              | Kunci / Aturan              | Keterangan                                 |
| ---------- | ---------------------- | --------------------------- | ------------------------------------------ |
| id         | INT                    | PK, AUTO_INCREMENT          | Nomor identitas akun pengguna *mobile*.  |
| name       | VARCHAR(100)           | NOT NULL                    | Nama lengkap pengguna.                     |
| email      | VARCHAR(150)           | UNIQUE, NOT NULL            | Alamat email untuk *login*.              |
| password   | VARCHAR(255)           | NOT NULL                    | Kata sandi dalam bentuk *hash* bcryptjs. |
| role       | ENUM('user', 'viewer') | DEFAULT 'user'              | Peran akses akun pengguna.                 |
| created_at | TIMESTAMP              | DEFAULT CURRENT_TIMESTAMP   | Waktu pembuatan akun.                      |
| updated_at | TIMESTAMP              | ON UPDATE CURRENT_TIMESTAMP | Waktu pembaruan terakhir akun.             |

**Tabel 2.7 Struktur Tabel admins pada auth_db**

| Nama Kolom    | Tipe Data                    | Kunci / Aturan              | Keterangan                                       |
| ------------- | ---------------------------- | --------------------------- | ------------------------------------------------ |
| id            | INT                          | PK, AUTO_INCREMENT          | Nomor identitas akun pengelola website.          |
| name          | VARCHAR(100)                 | NOT NULL                    | Nama lengkap admin.                              |
| email         | VARCHAR(150)                 | UNIQUE, NOT NULL            | Alamat email admin untuk *login*.              |
| password      | VARCHAR(255)                 | NOT NULL                    | Kata sandi admin dalam bentuk *hash* bcryptjs. |
| role          | ENUM('super_admin', 'admin') | DEFAULT 'admin'             | Tingkatan hak akses pengelola.                   |
| is_active     | BOOLEAN                      | DEFAULT TRUE                | Status keaktifan akun admin.                     |
| last_login_at | DATETIME                     | NULL                        | Waktu terakhir admin berhasil masuk.             |
| created_at    | TIMESTAMP                    | DEFAULT CURRENT_TIMESTAMP   | Waktu pembuatan akun admin.                      |
| updated_at    | TIMESTAMP                    | ON UPDATE CURRENT_TIMESTAMP | Waktu pembaruan terakhir data admin.             |

**Tabel 2.8 Struktur Tabel login_attempts pada auth_db**

| Nama Kolom   | Tipe Data                 | Kunci / Aturan            | Keterangan                             |
| ------------ | ------------------------- | ------------------------- | -------------------------------------- |
| id           | INT                       | PK, AUTO_INCREMENT        | Nomor urut catatan percobaan masuk.    |
| email        | VARCHAR(150)              | INDEX, NOT NULL           | Email yang dipakai saat mencoba masuk. |
| account_type | ENUM('user', 'admin')     | NOT NULL                  | Jenis akun yang diakses.               |
| status       | ENUM('SUCCESS', 'FAILED') | NOT NULL                  | Hasil percobaan masuk.                 |
| ip_address   | VARCHAR(45)               | NULL                      | Alamat IP pengirim permintaan.         |
| user_agent   | VARCHAR(255)              | NULL                      | Informasi *browser* atau perangkat.  |
| created_at   | TIMESTAMP                 | DEFAULT CURRENT_TIMESTAMP | Waktu terjadinya percobaan masuk.      |

**Tabel 2.9 Struktur Tabel password_reset_otps pada auth_db**

| Nama Kolom   | Tipe Data             | Kunci / Aturan            | Keterangan                                |
| ------------ | --------------------- | ------------------------- | ----------------------------------------- |
| id           | INT                   | PK, AUTO_INCREMENT        | Nomor urut permintaan OTP.                |
| email        | VARCHAR(150)          | INDEX, NOT NULL           | Email akun yang meminta reset kata sandi. |
| account_type | ENUM('user', 'admin') | DEFAULT 'user'            | Jenis akun pemohon OTP.                   |
| otp_code     | VARCHAR(6)            | INDEX, NOT NULL           | Kode verifikasi enam digit angka.         |
| expires_at   | DATETIME              | NOT NULL                  | Batas waktu berlaku kode OTP (10 menit).  |
| is_used      | BOOLEAN               | DEFAULT FALSE             | Penanda apakah kode sudah dipakai.        |
| created_at   | TIMESTAMP             | DEFAULT CURRENT_TIMESTAMP | Waktu pembuatan kode OTP.                 |

#### B. *Database* user_db

Tabel users pada user_db menyimpan data fisik dan demografi pasien. Nilai AUTO_INCREMENT pada tabel ini dimulai dari 100000 khusus untuk pasien yang diinput dari website (Tabel 2.10).

**Tabel 2.10 Struktur Tabel users pada user_db**

| Nama Kolom                     | Tipe Data                  | Kunci / Aturan              | Keterangan                                                             |
| ------------------------------ | -------------------------- | --------------------------- | ---------------------------------------------------------------------- |
| id                             | INT                        | PK, AUTO_INCREMENT (100000) | Nomor identitas pasien (selaras dengan auth_db untuk akun *mobile*). |
| name                           | VARCHAR(150)               | NOT NULL                    | Nama lengkap pasien.                                                   |
| email                          | VARCHAR(150)               | UNIQUE, NOT NULL            | Alamat email pasien.                                                   |
| phone                          | VARCHAR(30)                | NULL                        | Nomor telepon pasien.                                                  |
| gender                         | ENUM('Male', 'Female')     | INDEX, NULL                 | Jenis kelamin pasien.                                                  |
| birth_date                     | DATE                       | NULL                        | Tanggal lahir pasien.                                                  |
| age                            | INT                        | NULL                        | Usia pasien dalam tahun.                                               |
| height                         | DECIMAL(5,2)               | NULL                        | Tinggi badan dalam sentimeter (cm).                                    |
| weight                         | DECIMAL(5,2)               | NULL                        | Berat badan dalam kilogram (kg).                                       |
| address                        | TEXT                       | NULL                        | Alamat tempat tinggal.                                                 |
| family_history_with_overweight | BOOLEAN                    | DEFAULT FALSE               | Riwayat kelebihan berat badan pada keluarga.                           |
| smoke                          | BOOLEAN                    | DEFAULT FALSE               | Kebiasaan merokok pasien.                                              |
| status                         | ENUM('active', 'inactive') | INDEX, DEFAULT 'active'     | Status aktif data pasien.                                              |
| deleted_at                     | DATETIME                   | INDEX, NULL                 | Waktu penghapusan sementara (*soft-delete*).                         |
| created_at                     | TIMESTAMP                  | DEFAULT CURRENT_TIMESTAMP   | Waktu pembuatan profil.                                                |
| updated_at                     | TIMESTAMP                  | ON UPDATE CURRENT_TIMESTAMP | Waktu pembaruan profil terakhir.                                       |

#### C. *Database* assessment_db

Tiga tabel di dalam assessment_db dipakai untuk menyimpan siklus 14 hari, catatan harian pengguna, dan hasil prediksi model (Tabel 2.11 sampai Tabel 2.13).

**Tabel 2.11 Struktur Tabel assessment_cycles pada assessment_db**

| Nama Kolom          | Tipe Data                                   | Kunci / Aturan                 | Keterangan                                               |
| ------------------- | ------------------------------------------- | ------------------------------ | -------------------------------------------------------- |
| id                  | INT                                         | PK, AUTO_INCREMENT             | Nomor identitas siklus pemantauan.                       |
| user_id             | INT                                         | INDEX, NOT NULL                | Acuan logis ke ID pasien pada user_db.                   |
| cycle_number        | INT                                         | UNIQUE (user_id, cycle_number) | Nomor urut siklus milik pasien (1, 2, dst.).             |
| start_date          | DATE                                        | NOT NULL                       | Tanggal mulai siklus 14 hari.                            |
| end_date            | DATE                                        | NOT NULL                       | Tanggal berakhir siklus 14 hari.                         |
| status              | ENUM('in_progress', 'completed', 'expired') | DEFAULT 'in_progress'          | Status berjalannya siklus.                               |
| completion_rate     | DECIMAL(5,2)                                | DEFAULT 0.00                   | Persentase keterisian catatan harian dari 14 hari.       |
| aggregated_features | JSON                                        | NULL                           | Hasil rata-rata dan modus fitur kebiasaan selama siklus. |
| created_at          | TIMESTAMP                                   | DEFAULT CURRENT_TIMESTAMP      | Waktu pembuatan siklus.                                  |
| updated_at          | TIMESTAMP                                   | ON UPDATE CURRENT_TIMESTAMP    | Waktu pembaruan siklus terakhir.                         |

**Tabel 2.12 Struktur Tabel daily_logs pada assessment_db**

| Nama Kolom | Tipe Data                                                                   | Kunci / Aturan                       | Keterangan                                     |
| ---------- | --------------------------------------------------------------------------- | ------------------------------------ | ---------------------------------------------- |
| id         | INT                                                                         | PK, AUTO_INCREMENT                   | Nomor identitas catatan harian.                |
| cycle_id   | INT                                                                         | FK (assessment_cycles.id)            | Relasi ke siklus tempat catatan berada.        |
| user_id    | INT                                                                         | NOT NULL                             | Acuan logis ID pasien pemilik catatan.         |
| log_date   | DATE                                                                        | UNIQUE (user_id, cycle_id, log_date) | Tanggal pencatatan harian.                     |
| day_number | INT                                                                         | NOT NULL                             | Urutan hari ke-1 sampai ke-14 dalam siklus.    |
| faf        | INT                                                                         | DEFAULT 0                            | Skala frekuensi aktivitas fisik (0 sampai 3).  |
| tue        | INT                                                                         | DEFAULT 0                            | Skala durasi pemakaian layar (0 sampai 2).     |
| fcvc       | INT                                                                         | DEFAULT 1                            | Skala frekuensi konsumsi sayur (1 sampai 3).   |
| ncp        | INT                                                                         | DEFAULT 3                            | Jumlah makan utama per hari (1 sampai 4).      |
| favc       | BOOLEAN                                                                     | DEFAULT FALSE                        | Kebiasaan mengonsumsi makanan tinggi kalori.   |
| ch2o       | DECIMAL(3,1)                                                                | DEFAULT 1.5                          | Jumlah konsumsi air minum harian dalam liter.  |
| caec       | ENUM('no', 'Sometimes', 'Frequently', 'Always')                             | DEFAULT 'Sometimes'                  | Kebiasaan makan camilan di sela waktu makan.   |
| scc        | BOOLEAN                                                                     | DEFAULT FALSE                        | Kebiasaan memantau asupan kalori harian.       |
| calc       | ENUM('no', 'Sometimes', 'Frequently', 'Always')                             | DEFAULT 'no'                         | Frekuensi konsumsi minuman beralkohol.         |
| mtrans     | ENUM('Automobile', 'Motorbike', 'Bike', 'Public_Transportation', 'Walking') | DEFAULT 'Public_Transportation'      | Moda transportasi utama harian.                |
| notes      | TEXT                                                                        | NULL                                 | Catatan tambahan pengguna.                     |
| deleted_at | DATETIME                                                                    | NULL                                 | Waktu penghapusan sementara (*soft-delete*). |
| created_at | TIMESTAMP                                                                   | DEFAULT CURRENT_TIMESTAMP            | Waktu pencatatan dibuat.                       |
| updated_at | TIMESTAMP                                                                   | ON UPDATE CURRENT_TIMESTAMP          | Waktu pencatatan diperbarui.                   |

**Tabel 2.13 Struktur Tabel assessments pada assessment_db**

| Nama Kolom           | Tipe Data                                   | Kunci / Aturan              | Keterangan                                                       |
| -------------------- | ------------------------------------------- | --------------------------- | ---------------------------------------------------------------- |
| id                   | INT                                         | PK, AUTO_INCREMENT          | Nomor identitas hasil asesmen.                                   |
| cycle_id             | INT                                         | FK (assessment_cycles.id)   | Relasi ke siklus pemantauan yang dianalisis.                     |
| user_id              | INT                                         | INDEX, NOT NULL             | Acuan logis ID pasien pada user_db.                              |
| bmi                  | DECIMAL(5,2)                                | NULL                        | Nilai *Body Mass Index* (kosong jika mode *lifestyle-only*). |
| obesity_class        | ENUM (7 kelas NObeyesdad)                   | INDEX, NOT NULL             | Kelas obesitas utama hasil klasifikasi.                          |
| probability_scores   | JSON                                        | NOT NULL                    | Skor peluang untuk masing-masing dari tujuh kelas.               |
| risk_level           | ENUM('Low', 'Moderate', 'High', 'Critical') | INDEX, DEFAULT 'Low'        | Tingkat risiko hasil pemetaan kelas obesitas.                    |
| recommendations      | JSON                                        | NULL                        | Daftar rekomendasi gaya hidup berbasis aturan.                   |
| lifestyle_prediction | JSON                                        | NULL                        | Hasil prediksi khusus model Skenario B (*lifestyle-only*).     |
| shap_factors         | JSON                                        | NULL                        | Lima faktor kebiasaan paling berpengaruh dari SHAP.              |
| model_version        | VARCHAR(50)                                 | DEFAULT 'manual'            | Penanda versi model *Random Forest* yang digunakan.            |
| assessment_date      | DATE                                        | INDEX, NOT NULL             | Tanggal pelaksanaan asesmen.                                     |
| deleted_at           | DATETIME                                    | NULL                        | Waktu penghapusan sementara (*soft-delete*).                   |
| created_at           | TIMESTAMP                                   | DEFAULT CURRENT_TIMESTAMP   | Waktu penyimpanan asesmen.                                       |
| updated_at           | TIMESTAMP                                   | ON UPDATE CURRENT_TIMESTAMP | Waktu pembaruan asesmen.                                         |

#### D. *Database* admin_db

Dua tabel pada admin_db digunakan oleh admin-service untuk menyimpan catatan evaluasi klinis dan pengaturan sistem (Tabel 2.14 dan Tabel 2.15).

**Tabel 2.14 Struktur Tabel admin_evaluations pada admin_db**

| Nama Kolom              | Tipe Data    | Kunci / Aturan     | Keterangan                                                       |
| ----------------------- | ------------ | ------------------ | ---------------------------------------------------------------- |
| id                      | INT          | PK, AUTO_INCREMENT | Nomor identitas evaluasi klinis.                                 |
| assessment_id           | VARCHAR(255) | NOT NULL           | Acuan logis ID asesmen pasien (bernilai '0' bila evaluasi umum). |
| user_id                 | VARCHAR(255) | NOT NULL           | Acuan logis ID pasien yang dievaluasi.                           |
| admin_id                | VARCHAR(255) | NOT NULL           | Acuan logis ID admin pemberi evaluasi.                           |
| admin_name              | VARCHAR(255) | NOT NULL           | Nama admin atau tenaga kesehatan yang mengevaluasi.              |
| evaluation_notes        | TEXT         | NULL               | Catatan pengamatan klinis terhadap kondisi pasien.               |
| clinical_recommendation | TEXT         | NULL               | Saran tindak lanjut klinis untuk pasien.                         |
| adjusted_risk_level     | VARCHAR(255) | NULL               | Tingkat risiko hasil penyesuaian klinis oleh admin.              |
| created_at              | DATETIME     | NOT NULL           | Waktu evaluasi disimpan (*append-only*).                       |
| updated_at              | DATETIME     | NOT NULL           | Waktu pencatatan baris oleh Sequelize.                           |

**Tabel 2.15 Struktur Tabel system_configurations pada admin_db**

| Nama Kolom       | Tipe Data    | Kunci / Aturan     | Keterangan                                              |
| ---------------- | ------------ | ------------------ | ------------------------------------------------------- |
| id               | INT          | PK, AUTO_INCREMENT | Nomor identitas baris konfigurasi.                      |
| config_key       | VARCHAR(255) | UNIQUE, NOT NULL   | Nama kunci pengaturan, misalnya ambang batas BMI.       |
| config_value     | JSON         | NOT NULL           | Nilai pengaturan dalam bentuk objek JSON.               |
| description      | TEXT         | NULL               | Penjelasan fungsi pengaturan.                           |
| last_modified_by | VARCHAR(255) | NOT NULL           | Nama atau identitas admin terakhir yang mengubah nilai. |
| updated_at       | DATETIME     | NOT NULL           | Waktu perubahan terakhir konfigurasi.                   |

#### E. *Database* audit_db

*Database* audit_db hanya memiliki satu tabel, yaitu audit_logs, yang menampung catatan aktivitas penting admin di website (Tabel 2.16).

**Tabel 2.16 Struktur Tabel audit_logs pada audit_db**

| Nama Kolom  | Tipe Data    | Kunci / Aturan                   | Keterangan                                                 |
| ----------- | ------------ | -------------------------------- | ---------------------------------------------------------- |
| id          | INT          | PK, AUTO_INCREMENT               | Nomor urut catatan audit.                                  |
| admin_id    | INT          | NULL                             | Acuan logis ID admin pelaku aksi.                          |
| admin_name  | VARCHAR(150) | NULL                             | Nama admin yang tercatat pada saat aksi dilakukan.         |
| admin_email | VARCHAR(150) | NULL                             | Alamat email admin pelaku aksi.                            |
| action      | VARCHAR(100) | INDEX, NOT NULL                  | Kode jenis tindakan, misalnya EVALUATE atau UPDATE_CONFIG. |
| entity_type | VARCHAR(50)  | INDEX, NOT NULL                  | Jenis objek yang dikenai tindakan, misalnya Assessment.    |
| entity_id   | VARCHAR(100) | INDEX, NULL                      | ID dari data yang dikenai tindakan.                        |
| details     | JSON         | NULL                             | Rincian tambahan perubahan dalam bentuk JSON.              |
| ip_address  | VARCHAR(45)  | NULL                             | Alamat IP pengirim permintaan.                             |
| user_agent  | VARCHAR(255) | NULL                             | Informasi *browser* pengelola.                           |
| created_at  | TIMESTAMP    | INDEX, DEFAULT CURRENT_TIMESTAMP | Waktu terekamnya aktivitas.                                |

---

### 2.5.3 Relasi Antar Tabel

Hubungan antartabel pada ObeSense terbagi ke dalam dua kelompok, yaitu relasi fisik di dalam satu *database* dan acuan logis lintas *database*. Daftar lengkap hubungan tersebut dirangkum pada Tabel 2.17.

**Tabel 2.17 Ringkasan Relasi Fisik dan Acuan Logis Antar Tabel**

| Tabel Asal                      | Kolom Kunci         | Tabel Tujuan                    | Kardinalitas | Jenis Hubungan                                                                    |
| ------------------------------- | ------------------- | ------------------------------- | ------------ | --------------------------------------------------------------------------------- |
| assessment_db.assessment_cycles | id → cycle_id      | assessment_db.daily_logs        | 1 : N        | Relasi fisik (*Foreign Key*, ON DELETE CASCADE)                                 |
| assessment_db.assessment_cycles | id → cycle_id      | assessment_db.assessments       | 1 : N        | Relasi fisik (*Foreign Key*, ON DELETE CASCADE)                                 |
| auth_db.users                   | id = id             | user_db.users                   | 1 : 1        | Acuan logis lintas *database* (penyelarasan ID akun *mobile*)                 |
| user_db.users                   | id → user_id       | assessment_db.assessment_cycles | 1 : N        | Acuan logis lintas *database* (tanpa *Foreign Key*)                           |
| user_db.users                   | id → user_id       | assessment_db.assessments       | 1 : N        | Acuan logis lintas *database* (tanpa *Foreign Key*)                           |
| user_db.users                   | id → user_id       | admin_db.admin_evaluations      | 1 : N        | Acuan logis lintas *database* (tanpa *Foreign Key*)                           |
| assessment_db.assessments       | id → assessment_id | admin_db.admin_evaluations      | 1 : N        | Acuan logis lintas *database* (opsional, bernilai '0' jika umum)                |
| auth_db.admins                  | id → admin_id      | admin_db.admin_evaluations      | 1 : N        | Acuan logis lintas *database* (disertai denormalisasi admin_name)               |
| auth_db.admins                  | id → admin_id      | audit_db.audit_logs             | 1 : N        | Acuan logis lintas *database* (disertai denormalisasi admin_name & admin_email) |

Relasi fisik memakai *foreign key* hanya terdapat di dalam assessment_db. Satu baris siklus pada tabel assessment_cycles dapat memiliki banyak catatan harian di tabel daily_logs (dibatasi satu catatan per tanggal lewat aturan unik user_id, cycle_id, dan log_date) serta beberapa hasil prediksi di tabel assessments. Keduanya diberi aturan ON DELETE CASCADE pada kolom cycle_id.

Hubungan data antar-*database* diatur langsung dari kode layanan tanpa *foreign key* di MySQL. Saat pengguna *mobile* menyimpan profil lewat PUT /api/users/me, user-service mengambil nomor id dari token JWT milik auth_db.users dan memakainya sebagai id pada user_db.users. Untuk pasien yang ditambahkan admin lewat website, penomoran id otomatis dimulai dari 100000 supaya tidak bertabrakan dengan akun *mobile*. Ketika suatu proses membutuhkan data dari *database* lain, layanan mengambilnya lewat pemanggilan HTTP, contohnya saat assessment-service meminta data tinggi dan berat badan ke user-service berdasarkan user_id. Khusus pada tabel admin_evaluations dan audit_logs, kolom admin_name (dan admin_email pada audit_logs) ikut disimpan bersama admin_id supaya nama penilai bisa langsung ditampilkan dari *database* lokal masing-masing.

---

## 2.6 Perancangan dan Daftar API

Seluruh antarmuka pemrograman aplikasi (API) pada ObeSense dirancang mengikuti gaya REST dengan format pertukaran data JSON. Baik website maupun aplikasi *mobile* mengakses seluruh *endpoint* melalui alamat tunggal API *Gateway* di port 4000. *Endpoint* yang bersifat tertutup mewajibkan pengiriman token JWT pada *header* Authorization dengan format Bearer token.

### 2.6.1 Daftar *Endpoint* API

Rincian seluruh *endpoint* yang tersedia pada sistem, beserta metode HTTP, layanan tujuan di balik *gateway*, batasan hak akses, dan fungsinya disajikan pada Tabel 2.18.

**Tabel 2.18 Daftar *Endpoint* API pada Sistem ObeSense**

| Metode | Alamat *Endpoint*                      | Layanan Tujuan     | Hak Akses        | Kegunaan                                                                      |
| ------ | ---------------------------------------- | ------------------ | ---------------- | ----------------------------------------------------------------------------- |
| GET    | /health                                  | gateway            | Publik           | Mengecek status aktif API *Gateway* dan daftar rute.                        |
| POST   | /api/auth/register                       | auth-service       | Publik           | Mendaftarkan akun pengguna *mobile* baru.                                   |
| POST   | /api/auth/login                          | auth-service       | Publik           | Masuk akun pengguna *mobile* dan memperoleh token JWT.                      |
| POST   | /api/auth/admin/login                    | auth-service       | Publik           | Masuk akun pengelola website dan memperoleh token JWT.                        |
| POST   | /api/auth/forgot-password/request-otp    | auth-service       | Publik           | Meminta kode OTP enam digit untuk reset kata sandi.                           |
| POST   | /api/auth/forgot-password/verify-otp     | auth-service       | Publik           | Memeriksa kecocokan dan masa berlaku kode OTP.                                |
| POST   | /api/auth/forgot-password/reset-password | auth-service       | Publik           | Mengganti kata sandi baru menggunakan kode OTP valid.                         |
| GET    | /api/auth/me                             | auth-service       | User, Admin      | Mengambil data akun yang sedang masuk.                                        |
| PUT    | /api/auth/profile                        | auth-service       | User, Admin      | Memperbarui nama dan email akun yang sedang masuk.                            |
| PUT    | /api/auth/change-password                | auth-service       | User, Admin      | Mengubah kata sandi akun menggunakan sandi lama.                              |
| GET    | /api/auth/admins                         | auth-service       | *Super Admin*  | Menampilkan daftar seluruh akun pengelola website.                            |
| POST   | /api/auth/admins                         | auth-service       | *Super Admin*  | Menambahkan akun admin baru.                                                  |
| PUT    | /api/auth/admins/:id                     | auth-service       | *Super Admin*  | Mengubah data atau status aktif akun admin.                                   |
| POST   | /api/auth/admins/:id/reset-password      | auth-service       | *Super Admin*  | Mengatur ulang kata sandi akun admin tertentu.                                |
| GET    | /api/users/me                            | user-service       | User             | Mengambil profil fisik pengguna *mobile* yang sedang masuk.                 |
| PUT    | /api/users/me                            | user-service       | User             | Membuat atau memperbarui profil fisik pengguna *mobile*.                    |
| GET    | /api/users                               | user-service       | Admin            | Menampilkan daftar seluruh pasien beserta pencarian/filter.                   |
| GET    | /api/users/:id                           | user-service       | Admin            | Mengambil rincian profil fisik satu pasien berdasarkan ID.                    |
| POST   | /api/users                               | user-service       | Admin            | Menambahkan data pasien baru dari website.                                    |
| PUT    | /api/users/:id                           | user-service       | Admin            | Memperbarui data profil pasien tertentu.                                      |
| DELETE | /api/users/:id                           | user-service       | Admin            | Menonaktifkan sementara data pasien (*soft-delete*).                        |
| POST   | /api/users/:id/restore                   | user-service       | Admin            | Memulihkan kembali data pasien yang terhapus sementara.                       |
| DELETE | /api/users/:id/permanent                 | user-service       | Admin            | Menghapus data pasien secara permanen dari user_db.                           |
| GET    | /api/cycles                              | assessment-service | User, Admin      | Menampilkan daftar siklus pemantauan 14 hari.                                 |
| POST   | /api/cycles                              | assessment-service | User, Admin      | Membuka siklus pemantauan 14 hari baru.                                       |
| GET    | /api/cycles/current                      | assessment-service | User, Admin      | Mengambil siklus pemantauan yang sedang berjalan.                             |
| DELETE | /api/cycles/purge-user/:userId           | assessment-service | Admin            | Menghapus seluruh data siklus, log harian, dan asesmen milik pasien tertentu. |
| GET    | /api/cycles/daily-logs                   | assessment-service | User, Admin      | Menampilkan daftar catatan kebiasaan harian pada siklus.                      |
| POST   | /api/cycles/daily-logs                   | assessment-service | User, Admin      | Menyimpan catatan kebiasaan harian dan memperbarui agregasi siklus.           |
| PUT    | /api/cycles/daily-logs/:id               | assessment-service | User, Admin      | Mengubah isi catatan kebiasaan harian tertentu.                               |
| DELETE | /api/cycles/daily-logs/:id               | assessment-service | User, Admin      | Menghapus sementara satu catatan harian (*soft-delete*).                    |
| GET    | /api/assessments                         | assessment-service | User, Admin      | Menampilkan daftar riwayat hasil asesmen risiko obesitas.                     |
| GET    | /api/assessments/:id                     | assessment-service | User, Admin      | Mengambil rincian satu hasil asesmen berdasarkan ID.                          |
| POST   | /api/assessments                         | assessment-service | User, Admin      | Menyimpan hasil asesmen secara manual.                                        |
| POST   | /api/assessments/predict                 | assessment-service | User, Admin      | Menjalankan prediksi model *Random Forest* dari data siklus dan profil.     |
| GET    | /api/evaluations                         | admin-service      | User, Admin      | Menampilkan daftar riwayat evaluasi klinis.                                   |
| POST   | /api/evaluations                         | admin-service      | Admin            | Menyimpan catatan evaluasi klinis baru (*append-only*).                     |
| GET    | /api/configurations                      | admin-service      | User, Admin      | Mengambil daftar parameter pengaturan sistem.                                 |
| PUT    | /api/configurations/:config_key          | admin-service      | *Super Admin*  | Memperbarui nilai pengaturan sistem berdasarkan kuncinya.                     |
| GET    | /api/audit                               | audit-service      | Admin            | Menampilkan riwayat jejak aktivitas admin.                                    |
| POST   | /api/audit                               | audit-service      | Admin            | Mencatat aktivitas baru ke tabel audit_logs.                                  |
| GET    | /api/predict/metadata                    | prediction-service | Publik / Admin   | Mengambil metrik eksperimen model, *feature importance*, dan korelasi.      |
| POST   | /api/predict                             | prediction-service | Internal / Admin | Menjalankan inferensi langsung pada layanan Python Flask.                     |

---

### 2.6.2 API Autentikasi dan Pengelolaan Data

Kelompok API ini menangani proses masuk pengelola serta seluruh perubahan data yang dilakukan melalui website maupun aplikasi *mobile*, meliputi metode POST, PUT, dan DELETE.

Proses autentikasi pengelola website menggunakan *endpoint* POST /api/auth/admin/login dengan mengirim email dan kata sandi pada badan permintaan JSON. Jika cocok dan akun berstatus aktif, auth-service mengembalikan kode 200 beserta token JWT dan informasi akun admin. Contoh isi permintaan dan balasan pada *endpoint* ini adalah sebagai berikut:

```json
// Request: POST /api/auth/admin/login
{
  "email": "superadmin@obsense.com",
  "password": "admin123"
}

// Response 200 OK
{
  "message": "Login admin berhasil!",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "admin": {
    "id": 1,
    "name": "Super Administrator",
    "email": "superadmin@obsense.com",
    "role": "super_admin"
  }
}
```

Pengelolaan data pasien di website dijalankan melalui *endpoint* POST /api/users untuk tambah pasien, PUT /api/users/:id untuk pembaruan profil antropometri, DELETE /api/users/:id untuk penghapusan sementara, serta POST /api/users/:id/restore untuk pemulihan data. Saat data disimpan atau diubah, user-service memeriksa batas kewajaran angka masukan lebih dulu, yaitu tinggi badan antara 50 sampai 250 cm, berat badan antara 10 sampai 400 kg, dan usia antara 1 sampai 120 tahun. Jika lolos validasi, layanan langsung menghitung nilai BMI awal beserta kelasnya sebelum mengembalikan respons.

Untuk pencatatan evaluasi klinis pada menu Evaluasi Klinis Admin, website memanggil POST /api/evaluations dengan menyertakan ID pasien, catatan pengamatan, saran klinis, dan penyesuaian tingkat risiko. Data disimpan sebagai baris baru di tabel admin_evaluations dan secara otomatis memicu pengiriman log aksi EVALUATE menuju POST /api/audit milik audit-service. Contoh format pengiriman evaluasi klinis ditunjukkan di bawah ini:

```json
// Request: POST /api/evaluations
{
  "assessment_id": "12",
  "user_id": "100001",
  "evaluation_notes": "Pasien mengalami kenaikan berat badan dalam dua minggu terakhir dengan aktivitas fisik rendah.",
  "clinical_recommendation": "Kurangi makanan cepat saji dan jadwalkan jalan cepat minimal 30 menit sebanyak 5 kali seminggu.",
  "adjusted_risk_level": "High"
}
```

Pengubahan pengaturan sistem seperti ambang batas BMI dilakukan melalui PUT /api/configurations/:config_key yang dibatasi khusus bagi peran *super admin*, sementara pengelolaan akun admin memakai POST /api/auth/admins dan PUT /api/auth/admins/:id.

---

### 2.6.3 API Pengambilan Data

Kelompok API pengambilan data memakai metode GET untuk menyuplai isi tabel, kartu ringkasan, dan grafik pada halaman website maupun layar aplikasi *mobile*.

Pada halaman *Dashboard*, Manajemen Pengguna, dan Manajemen Data, website mengambil daftar pasien dari GET /api/users serta daftar riwayat asesmen dari GET /api/assessments. *Endpoint* GET /api/assessments juga menerima parameter penyaringan pada alamat *query* seperti user_id, obesity_class, dan risk_level untuk membatasi baris yang dikembalikan. Respons yang dikirim membungkus daftar data di dalam properti data disertai jumlah baris pada properti count:

```json
// Response: GET /api/assessments?risk_level=High
{
  "success": true,
  "count": 1,
  "data": [
    {
      "id": 12,
      "cycle_id": 4,
      "user_id": 100001,
      "bmi": 31.2,
      "obesity_class": "Obesity_Type_I",
      "risk_level": "High",
      "assessment_date": "2026-11-28"
    }
  ]
}
```

Kebutuhan grafik pada halaman Laporan dan Analitik dilayani oleh *endpoint* GET /api/predict/metadata dari prediction-service. *Endpoint* ini mengirimkan ringkasan jumlah baris dataset, hasil pengujian enam percobaan model (Logistic Regression *Baseline*, *Random Forest Baseline*, dan *Random Forest Tuned* masing-masing pada Skenario A dan Skenario B), daftar bobot *feature importance* untuk kedua skenario, serta nilai korelasi fitur terhadap kelas obesitas.

Untuk riwayat evaluasi klinis dan jejak aktivitas, data diambil melalui GET /api/evaluations dan GET /api/audit. Pada GET /api/evaluations, apabila pemanggil berasal dari akun *mobile* (peran user), admin-service membatasi hasil pencarian agar hanya mengembalikan evaluasi milik user_id tersebut. Apabila yang memanggil adalah admin dari website, seluruh riwayat evaluasi pasien yang dipilih dapat ditampilkan.

---

### 2.6.4 API Prediksi Risiko Obesitas

Proses klasifikasi risiko obesitas dijalankan melalui dua *endpoint* yang saling terhubung, yaitu POST /api/assessments/predict pada assessment-service sebagai pengatur alur data, serta POST /api/predict pada prediction-service sebagai pelaksana perhitungan model *Random Forest* dan SHAP.

Ketika website (atau aplikasi *mobile*) memanggil POST /api/assessments/predict, *client* cukup mengirimkan cycle_id atau user_id pasien (dan dapat menyertakan nilai fitur tambahan bila ingin menimpa data profil). Assessment-service mengumpulkan profil fisik pasien dari user-service dan hasil rata-rata serta modus kebiasaan dari siklus 14 hari, kemudian menyusun muatan JSON berisi 16 parameter fitur untuk dikirimkan ke POST /api/predict pada layanan Python:

```json
// Payload menuju POST /api/predict (prediction-service :5001)
{
  "gender": "Male",
  "age": 24,
  "height": 170,
  "weight": 90,
  "family_history_with_overweight": true,
  "smoke": false,
  "faf": 0.5,
  "tue": 2.0,
  "fcvc": 2,
  "ncp": 3,
  "favc": true,
  "ch2o": 1.5,
  "caec": "Frequently",
  "scc": false,
  "calc": "Sometimes",
  "mtrans": "Motorbike"
}
```

Prediction-service memproses masukan tersebut pada model Skenario B (14 fitur gaya hidup) dan Skenario A (16 fitur penuh bila tinggi dan berat badan terisi), menghitung lima faktor kebiasaan paling berpengaruh dengan SHAP TreeExplainer pada Skenario B, lalu menyusun daftar rekomendasi berbasis aturan. Assessment-service menyimpan hasilnya ke tabel assessments dan mengembalikan kode 201 ke *client* dengan struktur respons berikut:

```json
// Response 201 Created dari POST /api/assessments/predict
{
  "success": true,
  "message": "Prediksi ML berhasil dijalankan dan disimpan.",
  "data": {
    "id": 15,
    "cycle_id": 4,
    "user_id": 100001,
    "bmi": 31.1,
    "obesity_class": "Obesity_Type_I",
    "risk_level": "High",
    "model_version": "obsense-rf-tuned-full-v2",
    "assessment_date": "2026-11-28"
  },
  "prediction": {
    "bmi": 31.1,
    "scenario_a_full": {
      "available": true,
      "obesity_class": "Obesity_Type_I",
      "risk_level": "High",
      "model_version": "obsense-rf-tuned-full-v2",
      "probability_scores": {
        "Insufficient_Weight": 0.0,
        "Normal_Weight": 0.01,
        "Overweight_Level_I": 0.03,
        "Overweight_Level_II": 0.08,
        "Obesity_Type_I": 0.84,
        "Obesity_Type_II": 0.04,
        "Obesity_Type_III": 0.0
      }
    },
    "scenario_b_lifestyle": {
      "obesity_class": "Overweight_Level_II",
      "risk_level": "Moderate",
      "model_version": "obsense-rf-tuned-lifestyle-v2"
    },
    "top_shap_factors": [
      {
        "feature": "FAF",
        "label": "Aktivitas Fisik",
        "category": "Gaya Hidup",
        "shap_value": 0.0912,
        "impact": "risk_up"
      }
    ],
    "recommendations": [
      "Tingkatkan aktivitas fisik (FAF) menjadi minimal 150 menit olahraga sedang per minggu.",
      "Kurangi waktu layar/screen time (TUE) dan selingi dengan peregangan setiap 1 jam.",
      "Batasi konsumsi makanan tinggi kalori, gorengan, dan makanan cepat saji (FAVC).",
      "Tingkatkan konsumsi air putih harian menjadi minimal 2 liter per hari (CH2O).",
      "Kurangi frekuensi ngemil di antara waktu makan utama (CAEC) atau ganti dengan buah/kacang.",
      "Disarankan konsultasi langsung dengan dokter atau ahli gizi untuk evaluasi klinis terukur."
    ]
  }
}
```

---

## 2.7 Implementasi Antarmuka Website

Bagian ini menampilkan hasil implementasi sembilan halaman pada *web admin* ObeSense. Seluruh halaman memakai kerangka navigasi yang seragam dan mendukung tampilan terang maupun gelap.

### 2.7.1 Halaman *Login*

Tampilan awal saat pengelola membuka website sebelum memiliki sesi aktif adalah halaman *login*. Kartu formulir ditempatkan di tengah layar dengan identitas ObeSense di bagian atas, tombol pengubah tema terang atau gelap di sudut kanan atas, serta kolom masukan email dan kata sandi. Untuk mempermudah pengujian selama pengembangan, disediakan pula tombol pengisian cepat bagi akun *Super Admin* dan *Admin*. Jika kredensial valid, pengguna langsung diarahkan menuju *Dashboard*.

> *[ Tempel Screenshot Halaman Login (/login) di sini ]*

**Gambar 2.4 Tampilan Halaman *Login* Website ObeSense**

---

### 2.7.2 Halaman *Dashboard*

Begitu berhasil masuk, pengelola diarahkan ke halaman *Dashboard*. Bagian atas memuat sapaan sesuai waktu, keterangan tanggal hari ini, indikator status layanan *Random Forest*, serta kotak peringatan apabila ditemukan pasien dengan tingkat risiko kritis. Di bawahnya terdapat empat kartu ringkasan utama, yaitu Total Pasien Terdaftar, Rata-rata BMI Populasi, Kasus Risiko Tinggi, dan persentase Siklus 14 Hari Selesai. Bagian tengah menampilkan grafik cincin (*donut chart*) sebaran tujuh kelas obesitas dan grafik garis tren risiko, diikuti tombol pintasan ke modul lain serta empat catatan aktivitas terbaru dari *audit log*.

> *[ Tempel Screenshot Halaman Dashboard (/dashboard) di sini ]*

**Gambar 2.5 Tampilan Halaman *Dashboard* Website ObeSense**

---

### 2.7.3 Halaman Manajemen Pengguna

Daftar seluruh pasien dikelola melalui halaman Manajemen Pengguna. Tabel utama memuat nama dan email pasien, jenis kelamin beserta usia, tinggi dan berat badan, nilai BMI, lencana kategori obesitas, serta status keaktifan akun. Pengelola dapat mencari pasien melalui kotak pencarian, menambah pasien baru, menjalankan simulasi uji cepat (*Quick Test* tiga langkah seperti *Health Check* pada *mobile*), mengubah data antropometri lewat jendela modal, mengunduh daftar pasien ke berkas CSV, atau menghapus data sementara (*soft-delete*) maupun permanen. Tersedia juga tombol penyaring untuk memunculkan akun yang terhapus sementara sehingga datanya dapat dipulihkan kembali. Ketika tombol detail pada baris pasien ditekan, muncul modal rincian yang menampilkan hasil prediksi model beserta tombol untuk memicu analisis *Random Forest* secara langsung.

> *[ Tempel Screenshot Halaman Manajemen Pengguna (/users) di sini ]*

**Gambar 2.6 Tampilan Halaman Manajemen Pengguna**

---

### 2.7.4 Halaman Manajemen Data

Catatan kebiasaan harian pengguna selama siklus pemantauan dikelola pada halaman Manajemen Data. Halaman ini terbagi ke dalam dua tab, yakni tab catatan harian (*daily logs*) dan tab daftar siklus 14 hari (*cycles*). Pada tab catatan harian, admin dapat menyaring data per nomor siklus dan melihat nilai aktivitas fisik (FAF), durasi layar (TUE), konsumsi sayur (FCVC), makanan tinggi kalori (FAVC), asupan air (CH2O), serta catatan tambahan pengguna, lengkap dengan fitur ubah, hapus, dan ekspor CSV. Pada tab siklus, setiap baris siklus memiliki tombol eksekusi prediksi untuk menjalankan model Skenario A dan Skenario B terhadap ringkasan kebiasaan pasien tersebut.

> *[ Tempel Screenshot Halaman Manajemen Data (/data-management) di sini ]*

**Gambar 2.7 Tampilan Halaman Manajemen Data**

---

### 2.7.5 Halaman Laporan dan Analitik

Bagian analitik menyajikan evaluasi performa model *machine learning* dan statistik populasi pasien dalam satu layar. Empat kartu indikator di bagian atas merangkum jumlah sampel pasien, rata-rata BMI, perbandingan akurasi model *Random Forest Tuned* (96,41% pada Skenario A dan 84,69% pada Skenario B), serta fitur dengan korelasi tertinggi. Di bagian grafik, selain sebaran tujuh kelas obesitas dan tren risiko, terdapat grafik batang *feature importance* yang dilengkapi tombol pemilih antara Skenario A (*Full*) dan Skenario B (*Lifestyle-Only*), peta korelasi fitur (*correlation heatmap*), serta tabel perbandingan enam percobaan model. Pengelola juga dapat mencetak halaman ke PDF atau mengunduh ringkasan laporan dalam bentuk CSV.

> *[ Tempel Screenshot Halaman Laporan dan Analitik (/analytics) di sini ]*

**Gambar 2.8 Tampilan Halaman Laporan dan Analitik**

---

### 2.7.6 Halaman Evaluasi Klinis Admin

Pemberian penilaian manual oleh admin atau tenaga kesehatan dilakukan di halaman Evaluasi Klinis Admin. Pengelola memilih nama pasien terlebih dahulu dari daftar pencarian untuk melihat profil singkat dan status risikonya saat ini. Pada kolom formulir, admin menuliskan catatan pengamatan klinis, mengisi rekomendasi tindak lanjut, serta memilih satu dari empat tombol penyesuaian tingkat risiko, yaitu Rendah (*Low*), Sedang (*Moderate*), Tinggi (*High*), atau Kritis (*Critical*). Setelah tombol simpan ditekan, data terekam secara *append-only* ke dalam daftar riwayat evaluasi di sisi kanan layar dan otomatis muncul pada halaman Hasil Asesmen di aplikasi *mobile* milik pasien tersebut.

> *[ Tempel Screenshot Halaman Evaluasi Klinis Admin (/evaluations) di sini ]*

**Gambar 2.9 Tampilan Halaman Evaluasi Klinis Admin**

---

### 2.7.7 Halaman Konfigurasi Sistem

Nilai acuan yang dipakai dalam perhitungan sistem diatur pada halaman Konfigurasi Sistem. Bagian atas halaman menampilkan nama pengelola yang terakhir kali memperbarui konfigurasi beserta catatan waktunya dan tombol pengembalian ke nilai awal standar WHO. Pengaturan di dalamnya dibagi menjadi tiga tab, meliputi tab Ambang Batas BMI Klasifikasi WHO (batas angka dari *Insufficient Weight* sampai *Obesity Type* III), tab Pemetaan Variabel Diskret kuesioner (FAF, TUE, dan FCVC), serta tab Pengaturan Jendela Siklus 14 Hari. Setiap perubahan yang disimpan akan meminta konfirmasi terlebih dahulu dan dicatat ke dalam *audit log*.

> *[ Tempel Screenshot Halaman Konfigurasi Sistem (/configurations) di sini ]*

**Gambar 2.10 Tampilan Halaman Konfigurasi Sistem**

---

### 2.7.8 Halaman *Audit Logs*

Seluruh jejak tindakan penting pengelola ditampilkan pada halaman *Audit Logs*. Tabel riwayat memuat waktu kejadian, nama admin pelaksana, lencana kode aksi (seperti LOGIN, UPDATE_USER, SOFT_DELETE_USER, EVALUATE, UPDATE_CONFIG, dan EXPORT_DATA), jenis entitas beserta ID targetnya, serta alamat IP. Pengelola dapat mencari kata kunci tertentu, menyaring baris berdasarkan jenis aksi, atau mengekspor daftar riwayat ke berkas CSV. Pada sisi kanan tiap baris tersedia tombol untuk membuka modal rincian data JSON yang tersimpan pada aksi tersebut.

> *[ Tempel Screenshot Halaman Audit Logs (/audit-logs) di sini ]*

**Gambar 2.11 Tampilan Halaman *Audit Logs***

---

### 2.7.9 Halaman Manajemen Admin

Menu terakhir pada *sidebar* hanya dapat dibuka oleh akun dengan peran *super admin*. Halaman Manajemen Admin menampilkan tabel daftar pengelola website beserta nama, alamat email, lencana tingkatan peran (*Super Administrator* atau *Admin Klinis*), dan status akun. Melalui halaman ini, *super admin* dapat menambahkan akun admin baru lewat modal formulir, mengubah profil dan peran admin, menonaktifkan atau mengaktifkan kembali akses masuk admin lain (dengan pengaman agar pengguna tidak bisa menonaktifkan akunnya sendiri), serta membuat kata sandi sementara baru melalui tombol reset kata sandi.

> *[ Tempel Screenshot Halaman Manajemen Admin (/admins) di sini ]*

**Gambar 2.12 Tampilan Halaman Manajemen Admin**
