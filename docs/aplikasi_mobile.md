# BAB IV
# HASIL DAN PEMBAHASAN APLIKASI *MOBILE*

## 4.1 Gambaran Umum Aplikasi *Mobile*

Aplikasi *mobile* ObeSense dibuat untuk perangkat Android agar pengguna atau pasien dapat memantau berat badan dan kebiasaan harian secara mandiri. Aplikasi ini terhubung ke API *Gateway* yang sama dengan website pengelola di port 4000. Data profil fisik, catatan kebiasaan 14 hari, riwayat asesmen, dan evaluasi klinis dari admin tetap selaras di kedua perangkat.

Navigasi di dalam aplikasi disusun menjadi dua tingkatan. Tingkat pertama berupa tumpukan layar (*stack*) yang menangani halaman sebelum masuk akun (*Login*, Registrasi, dan Lupa Kata Sandi) serta layar rincian Hasil Asesmen. Tingkat kedua berupa bilah navigasi bawah (*bottom tab*) dengan empat menu utama setelah pengguna masuk, yaitu Beranda, Asesmen, Monitoring, dan Profil. Ringkasan kedelapan layar pada aplikasi *mobile* disajikan pada Tabel 4.1.

**Tabel 4.1 Ringkasan Layar pada Aplikasi *Mobile* ObeSense**

| No | Nama Layar | Jenis Navigasi | Fungsi Utama |
|---|---|---|---|
| 1 | *Login* (LoginScreen) | *Stack* | Masuk ke akun pengguna memakai alamat email dan kata sandi. |
| 2 | Registrasi (RegisterScreen) | *Stack* | Mendaftarkan akun pengguna baru ke auth-service. |
| 3 | Lupa Kata Sandi (ForgotPasswordScreen) | *Stack* | Mengatur ulang kata sandi melalui tiga tahap verifikasi kode OTP enam digit. |
| 4 | Beranda (HomeScreen) | *Bottom Tab* (Beranda) | Menampilkan berat badan, BMI, progres siklus 14 hari, grafik tren BMI, rekomendasi terbaru, dan ringkasan indikator gaya hidup. |
| 5 | Cek Kondisi (HealthCheckScreen) | *Bottom Tab* (Asesmen) | Mengisi data fisik, pola konsumsi, dan gaya hidup dalam tiga langkah untuk disimpan ke profil serta catatan harian siklus. |
| 6 | Pemantauan (MonitoringScreen) | *Bottom Tab* (Monitoring) | Menampilkan grafik perkembangan BMI berdasarkan pilihan rentang waktu (1 bulan sampai 1 tahun) beserta riwayat asesmen. |
| 7 | Hasil Asesmen (AssessmentResultScreen) | *Stack* | Menampilkan hasil prediksi Skenario A dan Skenario B, lima faktor SHAP, rekomendasi gaya hidup, riwayat asesmen, serta evaluasi tenaga kesehatan. |
| 8 | Profil (ProfileScreen) | *Bottom Tab* (Profil) | Menampilkan dan mengubah data akun serta ukuran tubuh pengguna, membuka modal ubah kata sandi, dan keluar dari akun (*logout*). |

---

## 4.2 Arsitektur *Client* Aplikasi *Mobile* Menggunakan React Native

Sisi *client* aplikasi *mobile* (obsense_mobile) dibangun menggunakan React Native versi 0.87 dan TypeScript. Pengaturan perpindahan layar memakai pustaka React Navigation (native-stack pada RootNavigator dan bottom-tabs pada BottomTabNavigator). Komponen grafik garis dibuat menggunakan pustaka react-native-svg, sedangkan ikon tampilan menggunakan MaterialIcons dari react-native-vector-icons.

Kode sumber aplikasi ditempatkan di dalam folder src dengan pembagian direktori seperti pada Tabel 4.2.

**Tabel 4.2 Struktur Folder pada Aplikasi *Mobile***

| Folder / Berkas | Kegunaan |
|---|---|
| screens | Berkas tampilan utama untuk kedelapan layar aplikasi. |
| components | Komponen antarmuka yang dipakai berulang, seperti LineChart, StatCard, CustomButton, CustomAlert, MenuCard, dan ChangePasswordModal. |
| navigation | Pengaturan alur perpindahan layar pada RootNavigator dan BottomTabNavigator. |
| styles | Kumpulan berkas StyleSheet terpisah untuk masing-masing layar. |
| types | Definisi tipe parameter navigasi TypeScript (navigation.ts). |
| utils | Fungsi pemanggilan HTTP (api.ts) serta pengelolaan token dan profil pengguna (authStorage.ts). |
| assets | Gambar dan aset tampilan aplikasi. |
| theme.ts | Pengaturan terpusat untuk warna, ukuran huruf, jarak tepi, dan bayangan kartu. |

Penyimpanan sesi di perangkat memakai pustaka AsyncStorage yang diatur di dalam berkas authStorage.ts. Saat pengguna berhasil *login*, token JWT dan *cache* data profil disimpan ke penyimpanan lokal ponsel supaya pengguna tetap memiliki data dasar ketika berpindah layar. Ketika pengguna menekan menu keluar (*logout*), token beserta *cache* profil dihapus dari AsyncStorage.

Seluruh permintaan HTTP dikirim melalui fungsi apiRequest dan authenticatedRequest pada berkas api.ts menggunakan Fetch API bawaan React Native. Pada lingkungan pengembangan dengan emulator Android Studio, alamat dasar API diarahkan ke http://10.0.2.2:4000/api (alamat khusus emulator Android untuk mengakses localhost milik komputer induk). Fungsi apiRequest mengembalikan status keberhasilan, isi data JSON, pesan kesalahan dari *server*, serta kode status HTTP (statusCode). Kode status ini dipakai oleh layar aplikasi untuk membedakan penanganan kondisi tertentu, misalnya kode 401 saat sesi berakhir, kode 404 saat profil atau siklus belum tersedia, dan kode 409 saat siklus pemantauan 14 hari sudah berjalan.

---

## 4.3 *Flowchart* Alur Aplikasi *Mobile*

Alur kerja utama pada aplikasi *mobile* terbagi menjadi proses autentikasi pengguna (termasuk pengaturan ulang kata sandi dengan OTP) serta proses pencatatan kebiasaan harian hingga keluarnya hasil prediksi risiko.

### 4.3.1 *Flowchart* Autentikasi dan Reset Kata Sandi OTP

Saat aplikasi dibuka, layar awal menampilkan halaman *Login*. Pengguna yang belum memiliki akun dapat berpindah ke halaman Registrasi untuk mendaftarkan nama, email, dan kata sandi minimal delapan karakter ke *endpoint* POST /api/auth/register, lalu kembali ke halaman *Login*. Pada halaman *Login*, masukan email dan kata sandi dikirim ke POST /api/auth/login. Jika berhasil, token JWT disimpan ke AsyncStorage dan layar berpindah ke navigasi utama (Beranda).

Apabila pengguna lupa kata sandi, tersedia tautan menuju halaman Lupa Kata Sandi yang berjalan dalam tiga langkah berurutan:
1. Langkah pertama meminta masukan alamat email dan memanggil POST /api/auth/forgot-password/request-otp. Jika email terdaftar, *server* membuat kode OTP enam digit yang berlaku selama 10 menit.
2. Langkah kedua meminta pengguna memasukkan kode enam digit tersebut untuk diperiksa melalui POST /api/auth/forgot-password/verify-otp.
3. Langkah ketiga meminta kata sandi baru minimal enam karakter beserta konfirmasinya, lalu mengirimkannya bersama kode OTP ke POST /api/auth/forgot-password/reset-password. Setelah berhasil diubah, pengguna diarahkan kembali ke halaman *Login*. Urutan alur ini ditunjukkan pada Gambar 4.1.

```mermaid
flowchart TD
    A(["Mulai"]) --> B["Buka Aplikasi Mobile (Halaman Login)"]
    B --> C{"Pilih Aksi?"}

    C -- "Daftar Baru" --> D["Buka Halaman Registrasi"]
    D --> E["Isi Nama, Email, Sandi (>= 8 Karakter), dan Setujui Ketentuan"]
    E --> F["Kirim ke POST /api/auth/register"]
    F --> G{"Registrasi Berhasil?"}
    G -- "Tidak" --> E
    G -- "Ya" --> B

    C -- "Lupa Kata Sandi" --> H["Tahap 1: Input Email (POST /forgot-password/request-otp)"]
    H --> I{"Email Terdaftar?"}
    I -- "Tidak" --> H
    I -- "Ya" --> J["Tahap 2: Input Kode OTP 6 Digit (POST /forgot-password/verify-otp)"]
    J --> K{"OTP Valid dan Belum Kedaluwarsa?"}
    K -- "Tidak" --> J
    K -- "Ya" --> L["Tahap 3: Input Sandi Baru (POST /forgot-password/reset-password)"]
    L --> B

    C -- "Masuk Akun" --> M["Input Email dan Kata Sandi (POST /api/auth/login)"]
    M --> N{"Kredensial Valid?"}
    N -- "Tidak" --> O["Tampilkan Dialog Pesan Gagal"]
    O --> B
    N -- "Ya" --> P["Simpan Token JWT dan Cache Profil di AsyncStorage"]
    P --> Q["Masuk ke Halaman Utama (Bottom Tab Beranda)"]
    Q --> R(["Selesai"])
```

**Gambar 4.1 *Flowchart* Alur Autentikasi dan Reset Kata Sandi pada Aplikasi *Mobile***

---

### 4.3.2 *Flowchart* Pencatatan *Health Check* dan Analisis Risiko

Pencatatan kebiasaan harian dimulai saat pengguna membuka tab Asesmen (HealthCheckScreen) atau menekan tombol Cek Kondisi Sekarang di Beranda. Saat layar dibuka, aplikasi memanggil GET /api/users/me untuk mengisi otomatis kolom ukuran fisik apabila pengguna sudah pernah menyimpannya sebelumnya. Pengisian kuesioner dibagi menjadi tiga tahap: data fisik dan riwayat keluarga pada tahap pertama, pola konsumsi harian pada tahap kedua, serta aktivitas fisik, tidur, merokok, dan tingkat stres pada tahap ketiga.

Ketika pengguna menekan tombol kirim di tahap ketiga, aplikasi menjalankan beberapa permintaan secara berurutan:
1. Memperbarui data fisik dan demografi pengguna melalui PUT /api/users/me pada user-service.
2. Memeriksa siklus 14 hari yang sedang aktif melalui GET /api/cycles/current pada assessment-service. Jika belum ada siklus berjalan, aplikasi membuka siklus baru melalui POST /api/cycles (dan tetap melanjutkan proses jika *server* membalas kode 409 yang menandakan siklus aktif sudah ada).
3. Mengubah pilihan jawaban kuesioner ke skala fitur UCI lalu menyimpannya sebagai catatan harian melalui POST /api/cycles/daily-logs, yang otomatis memperbarui nilai rata-rata dan modus pada siklus tersebut.
4. Membuka layar Hasil Asesmen dengan penanda pemicu prediksi. Layar tersebut kemudian memanggil POST /api/assessments/predict dan mengambil daftar evaluasi klinis dari GET /api/evaluations. Rangkaian alur ini digambarkan pada Gambar 4.2.

```mermaid
flowchart TD
    A(["Mulai"]) --> B["Buka Tab Asesmen (HealthCheckScreen)"]
    B --> C["Muat Data Awal Profil dari GET /api/users/me"]
    C --> D["Tahap 1: Isi Data Fisik dan Riwayat Keluarga"]
    D --> E["Tahap 2: Isi Kebiasaan Konsumsi Harian"]
    E --> F["Tahap 3: Isi Aktivitas Fisik, Durasi Tidur, dan Merokok"]
    F --> G["Simpan Profil Fisik ke PUT /api/users/me"]
    G --> H{"Simpan Profil Berhasil?"}
    H -- "Tidak" --> I["Tampilkan Pesan Kesalahan"]
    I --> F
    H -- "Ya" --> J["Cek Siklus Aktif pada GET /api/cycles/current"]
    J --> K{"Siklus Aktif Ditemukan?"}
    K -- "Tidak" --> L["Buat Siklus 14 Hari Baru ke POST /api/cycles"]
    L --> M["Simpan Catatan Harian ke POST /api/cycles/daily-logs"]
    K -- "Ya" --> M
    M --> N["Arahkan ke Layar Hasil Asesmen (triggerPrediction = true)"]
    N --> O["Panggil POST /api/assessments/predict dan GET /api/evaluations"]
    O --> P["Tampilkan Skenario A & B, Faktor SHAP, Rekomendasi, dan Evaluasi Tenaga Kesehatan"]
    P --> Q(["Selesai"])
```

**Gambar 4.2 *Flowchart* Alur Pencatatan *Health Check* dan Prediksi Risiko di Aplikasi *Mobile***

---

## 4.4 Implementasi Antarmuka Aplikasi *Mobile*

Bagian ini menampilkan hasil implementasi layar pada aplikasi *mobile* ObeSense beserta fungsi masing-masing komponennya.

### 4.4.1 Layar *Login* dan Registrasi

Layar *Login* menampilkan logo ObeSense, kolom isian email dan kata sandi dengan tombol lihat sandi, tautan Lupa Kata Sandi, serta tombol masuk. Pengguna yang belum memiliki akun dapat menekan tautan daftar di bagian bawah untuk membuka layar Registrasi. Pada layar Registrasi, pengguna mengisi nama lengkap, alamat email, kata sandi minimal delapan karakter, dan mencentang persetujuan syarat penggunaan sebelum mengirim pendaftaran.

> *[ Tempel Screenshot Layar Login dan Layar Registrasi Mobile di sini ]*

**Gambar 4.3 Tampilan Layar *Login* dan Registrasi pada Aplikasi *Mobile***

---

### 4.4.2 Layar Lupa Kata Sandi (Verifikasi OTP)

Pengaturan ulang kata sandi dilengkapi penanda langkah bergambar ikon di bagian atas layar yang terdiri dari tahap Email, OTP, dan Password. Pada tahap pertama pengguna memasukkan email terdaftar untuk meminta kode OTP. Pada mode pengembangan lokal, kode enam digit juga ikut ditampilkan pada kotak dialog agar pengujian dapat dilakukan tanpa layanan email eksternal. Tahap kedua menyediakan kotak masukan enam digit angka beserta tombol kirim ulang OTP, sedangkan tahap ketiga menampilkan indikator kecocokan kata sandi baru secara langsung sebelum disimpan.

> *[ Tempel Screenshot Layar Lupa Kata Sandi 3 Tahap OTP di sini ]*

**Gambar 4.4 Tampilan Layar Lupa Kata Sandi dengan Verifikasi OTP**

---

### 4.4.3 Layar Beranda (*Home*)

Setelah berhasil masuk, pengguna melihat layar Beranda yang memuat ulang data setiap kali layar dibuka kembali (useFocusEffect) maupun saat ditarik ke bawah (*pull-to-refresh*). Kartu bagian atas menampilkan tanggal hari ini, sapaan waktu beserta nama pengguna, dan tombol Cek Kondisi Sekarang. Di bawahnya terdapat kartu Berat Badan, kartu Indeks Massa Tubuh beserta lencana risikonya, dan kartu progres Siklus Pemantauan 14 Hari dalam bentuk persentase. Bagian bawah layar memuat grafik garis Tren BMI Asesmen, dua rekomendasi terbaru dari asesmen terakhir, serta grafik batang lima indikator gaya hidup (Aktivitas, Sayur, Air, Makan, dan Layar) dari siklus aktif.

> *[ Tempel Screenshot Layar Beranda (HomeScreen) di sini ]*

**Gambar 4.5 Tampilan Layar Beranda (*Home*) Aplikasi *Mobile***

---

### 4.4.4 Layar Cek Kondisi (*Health Check*)

Menu Asesmen pada bilah bawah membuka formulir Cek Kondisi yang dipecah ke dalam tiga langkah agar pengisian di layar ponsel tidak terasa penuh. Langkah pertama menanyakan nama, usia, jenis kelamin, tinggi badan, berat badan, dan riwayat kelebihan berat badan di keluarga. Langkah kedua berisi pilihan frekuensi konsumsi sayur dan buah, makanan cepat saji, minuman manis, serta kebiasaan makan malam atau camilan. Langkah ketiga menanyakan tingkat aktivitas fisik, durasi tidur harian, kebiasaan merokok, dan tingkat stres. Setelah langkah ketiga dikirim, data langsung tersimpan ke profil dan catatan harian siklus pengguna.

> *[ Tempel Screenshot Layar Cek Kondisi Langkah 1, 2, dan 3 di sini ]*

**Gambar 4.6 Tampilan Layar Cek Kondisi (*Health Check*) Tiga Langkah**

---

### 4.4.5 Layar Pemantauan (*Monitoring*)

Tab Monitoring menampilkan perkembangan kondisi pengguna berdasarkan riwayat asesmen. Di bagian atas tersedia empat pilihan rentang waktu, yaitu 1 bulan, 3 bulan, 6 bulan, dan 1 tahun. Data pada periode yang dipilih ditampilkan dalam bentuk grafik garis BMI, ringkasan perubahan dari pemeriksaan awal ke pemeriksaan terakhir, serta daftar riwayat lengkap dengan tanggal, nilai BMI, kategori obesitas, dan warna tingkat risiko. Tiap baris riwayat dapat ditekan untuk membuka kembali rincian hasil pada tanggal tersebut.

> *[ Tempel Screenshot Layar Pemantauan (MonitoringScreen) di sini ]*

**Gambar 4.7 Tampilan Layar Pemantauan (*Monitoring*)**

---

### 4.4.6 Layar Hasil Asesmen dan Evaluasi Tenaga Kesehatan

Layar Hasil Asesmen menampilkan keluaran model *machine learning* dan penilaian dari admin. Jika tinggi dan berat badan sudah terisi, bagian pertama menampilkan kartu Skenario A (Klinis/BMI) berisi angka BMI, kelas obesitas, dan tingkat risiko. Jika belum terisi, layar menampilkan pemberitahuan bahwa analisis dihitung dari pola hidup saja. Di bawahnya terdapat kartu Skenario B (*Lifestyle-Only*), disertai peringatan apabila pola hidup saat ini berisiko membawa ke tingkat obesitas lebih tinggi.

Di bawah kartu skenario terdapat lima batang faktor SHAP teratas dengan panah merah untuk pendorong risiko dan panah hijau untuk faktor pelindung, diikuti daftar Rekomendasi Personal. Apabila admin atau tenaga kesehatan telah menambahkan penilaian melalui *web admin*, kartu Evaluasi Tenaga Kesehatan tampil tepat di bawah rekomendasi beserta nama penilai, tanggal, lencana penyesuaian risiko, catatan pengamatan, dan saran klinis. Bagian paling bawah memuat riwayat singkat asesmen dan tombol untuk menjalankan analisis ulang.

> *[ Tempel Screenshot Layar Hasil Asesmen, Grafik SHAP, dan Kartu Evaluasi Tenaga Kesehatan di sini ]*

**Gambar 4.8 Tampilan Layar Hasil Asesmen dan Evaluasi Tenaga Kesehatan**

---

### 4.4.7 Layar Profil Pengguna dan Ubah Kata Sandi

Pada tab Profil, pengguna dapat melihat dan memperbarui data akun serta ukuran tubuh di luar formulir kuesioner. Mode baca menampilkan kartu informasi akun dan data antropometri (nomor telepon, jenis kelamin, tanggal lahir, tinggi badan, berat badan, alamat, riwayat keluarga, dan status merokok). Saat tombol ubah ditekan, kolom berubah menjadi formulir isian dengan validasi batas angka (tinggi 50–250 cm, berat 10–400 kg, dan format tanggal YYYY-MM-DD) yang menyimpan pembaruan ke auth-service dan user-service. Pada bagian pengaturan akun juga tersedia tombol untuk membuka modal Ubah Kata Sandi serta tombol keluar (*logout*).

> *[ Tempel Screenshot Layar Profil dan Modal Ubah Kata Sandi di sini ]*

**Gambar 4.9 Tampilan Layar Profil Pengguna dan Modal Ubah Kata Sandi**
