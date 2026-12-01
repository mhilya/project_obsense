# Dokumentasi Proyek Akhir - OBSENSE Mobile App

**Aplikasi Deteksi Risiko Obesitas Berbasis Machine Learning**

---

## Daftar Isi

1. [Penjelasan Aplikasi/Sistem](#1-penjelasan-aplikasisystem)
2. [Pertukaran Data dengan Server (API)](#2-pertukaran-data-dengan-server-api)
3. [Local Storage](#3-local-storage)
4. [Fitur Aplikasi](#4-fitur-aplikasi)
5. [Navigasi dan Routing](#5-navigasi-dan-routing)

---

## 1. Penjelasan Aplikasi/System

### 1.1 Gambaran Umum

OBSENSE adalah aplikasi mobile berbasis React Native yang membantu pengguna mendeteksi risiko obesitas menggunakan prediksi Machine Learning. Aplikasi ini terintegrasi dengan backend microservices architecture yang terdiri dari:

- **Auth Service** (port 4001): Menangani registrasi dan autentikasi pengguna
- **User Service** (port 4002): Mengelola profil pengguna dan data antropometrik
- **Assessment Service** (port 4003): Menyimpan riwayat penilaian obesitas
- **Prediction Service** (port 4004): Model ML untuk prediksi risiko obesitas
- **API Gateway** (port 3000): Entry point utama yang routing request ke microservices

### 1.2 Arsitektur Sistem

```
┌─────────────────┐
│  Mobile App     │ (React Native)
│  (Port: Metro)  │
└────────┬────────┘
         │ HTTP/REST
         ▼
┌─────────────────┐
│  API Gateway    │ (Port 3000)
└────────┬────────┘
         │
    ┌────┴────┬─────────┬──────────┐
    ▼         ▼         ▼          ▼
┌────────┐ ┌──────┐ ┌────────┐ ┌──────────┐
│ Auth   │ │ User │ │Assess  │ │Prediction│
│:4001   │ │:4002 │ │:4003   │ │:4004     │
└────────┘ └──────┘ └────────┘ └──────────┘
```

**Lokasi file arsitektur:**
- Backend services: `c:\project_obsense\docker-compose.yml` (line 1-120)
- API Gateway config: Dijelaskan dalam `docs/PANDUAN_FASE_0_2_MOBILE.md`

### 1.3 Teknologi yang Digunakan

**Frontend (Mobile):**
- React Native 0.76.5
- TypeScript
- React Navigation 7.x (Stack & Bottom Tabs)
- AsyncStorage (local storage)
- Axios (HTTP client)

**Backend:**
- Node.js + Express.js (Auth, User, Assessment Services)
- Python + Flask (Prediction Service - ML Model)
- PostgreSQL (Database)
- Docker & Docker Compose

**Machine Learning:**
- Scikit-learn (Random Forest Classifier)
- SHAP (SHapley Additive exPlanations) untuk interpretability
- Model training: `obsense_ml/train.py`

---

## 2. Pertukaran Data dengan Server (API)

### 2.1 Konfigurasi API Client

**File:** `obsense_mobile/src/utils/api.ts`

#### Base Configuration (line 3-4)
```typescript
const API_BASE_URL = 'http://10.0.2.2:3000/api'; // Android emulator
const TIMEOUT = 30000; // 30 seconds
```

**Penjelasan:** 
- `10.0.2.2` adalah alamat localhost dari perspektif Android emulator
- Untuk iOS simulator gunakan `localhost` atau `127.0.0.1`
- Untuk device fisik gunakan IP komputer di network yang sama

#### Generic API Request Function (line 11-54)
```typescript
export async function apiRequest<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<APIResponse<T>>
```

**Lokasi:** `obsense_mobile/src/utils/api.ts` line 11-54

**Fitur:**
- Automatic timeout handling
- Error parsing dengan status code
- Generic type support untuk type-safe responses
- Support semua HTTP methods (GET, POST, PUT, DELETE)

#### Authenticated Request Function (line 56-78)
```typescript
export async function authenticatedRequest<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<APIResponse<T>>
```

**Lokasi:** `obsense_mobile/src/utils/api.ts` line 56-78

**Fitur:**
- Automatic token injection dari AsyncStorage
- Redirect ke login jika token tidak ada
- Semua fitur `apiRequest` + authorization header

---

### 2.2 API Endpoints - Authentication

#### 2.2.1 Register (POST)

**Endpoint:** `POST /api/auth/register`

**File pemanggil:** `obsense_mobile/src/screens/RegisterScreen.tsx`

**Lokasi kode:** Line 94-110

```typescript
const response = await apiRequest<{token: string; user: User}>(
  '/auth/register',
  {
    method: 'POST',
    body: JSON.stringify({
      email: formData.email,
      password: formData.password,
      name: formData.name,
    }),
  }
);
```

**Request Body:**
```json
{
  "email": "string",
  "password": "string", 
  "name": "string"
}
```

**Response (200 OK):**
```json
{
  "token": "jwt-token-string",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "User Name",
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

**Flow setelah sukses (line 112-115):**
1. Simpan token ke AsyncStorage (`authStorage.saveToken`)
2. Simpan user data ke AsyncStorage (`authStorage.saveUser`)
3. Navigate ke Main tab (auto-login)

---

#### 2.2.2 Login (POST)

**Endpoint:** `POST /api/auth/login`

**File pemanggil:** `obsense_mobile/src/screens/LoginScreen.tsx`

**Lokasi kode:** Line 72-85

```typescript
const response = await apiRequest<{token: string; user: User}>(
  '/auth/login',
  {
    method: 'POST',
    body: JSON.stringify({
      email,
      password,
    }),
  }
);
```

**Request Body:**
```json
{
  "email": "string",
  "password": "string"
}
```

**Response (200 OK):**
```json
{
  "token": "jwt-token-string",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "User Name"
  }
}
```

**Error Handling (line 90-96):**
- 401 Unauthorized: "Email atau password salah"
- 500/Other: "Terjadi kesalahan saat login"

---

#### 2.2.3 Verify Token (GET)

**Endpoint:** `GET /api/auth/me`

**File pemanggil:** `obsense_mobile/src/utils/authStorage.ts`

**Lokasi kode:** Line 95-101

```typescript
const response = await authenticatedRequest<User>('/auth/me');
if (response.success) {
  return response.data;
}
```

**Request Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "name": "User Name"
}
```

**Penggunaan:** Fallback di `initializeAuth()` jika profile anthropometric belum lengkap

---

### 2.3 API Endpoints - User Profile

#### 2.3.1 Get Profile (GET)

**Endpoint:** `GET /api/users/me`

**File pemanggil:** `obsense_mobile/src/screens/ProfileScreen.tsx`

**Lokasi kode:** Line 48-56

```typescript
const response = await authenticatedRequest<UserProfile>('/users/me');
if (response.success) {
  setProfile(response.data);
  await authStorage.saveUser(response.data);
}
```

**Request Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "name": "User Name",
  "birth_date": "1990-01-01",
  "gender": "male",
  "phone": "08123456789",
  "height": 170,
  "weight": 70,
  "family_history": true,
  "smoke": false
}
```

**Error Handling (line 57-62):**
- 401: Redirect ke Login
- 404: Profile belum ada (normal untuk user baru)
- Other: Show error message

---

#### 2.3.2 Update Profile (PUT)

**Endpoint:** `PUT /api/users/me`

**File pemanggil:** `obsense_mobile/src/screens/ProfileScreen.tsx`

**Lokasi kode:** Line 95-130

```typescript
const response = await authenticatedRequest<UserProfile>('/users/me', {
  method: 'PUT',
  body: JSON.stringify({
    name: formData.name || profile?.name,
    birth_date: formData.birthDate || profile?.birth_date,
    gender: formData.gender || profile?.gender,
    phone: formData.phone || profile?.phone,
    height: formData.height ? parseFloat(formData.height) : profile?.height,
    weight: formData.weight ? parseFloat(formData.weight) : profile?.weight,
    family_history: formData.familyHistory ?? profile?.family_history ?? false,
    smoke: formData.smoke ?? profile?.smoke ?? false,
  }),
});
```

**Request Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "string",
  "birth_date": "YYYY-MM-DD",
  "gender": "male" | "female",
  "phone": "string",
  "height": number,
  "weight": number,
  "family_history": boolean,
  "smoke": boolean
}
```

**Response (200 OK):** Same as GET profile response

**Catatan penting (line 110-112):**
- Backend menggunakan UPSERT (create if not exists, update if exists)
- Semua field selain email dapat diupdate
- Validasi birth_date format dilakukan di frontend (line 74-77)

---

### 2.4 API Endpoints - Assessment & Prediction

#### 2.4.1 Trigger Prediction (POST)

**Endpoint:** `POST /api/assessments/predict`

**File pemanggil:** `obsense_mobile/src/screens/AssessmentResultScreen.tsx`

**Lokasi kode:** Line 101-124

```typescript
const response = await authenticatedRequest<AssessmentResult>(
  '/assessments/predict',
  {
    method: 'POST',
    body: JSON.stringify({}), // Body kosong, data diambil dari profile user
  }
);
```

**Request Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{}
```
*(Kosong karena backend mengambil data dari user profile)*

**Response (200 OK):**
```json
{
  "assessment_id": "uuid",
  "timestamp": "2024-01-01T12:00:00Z",
  "scenarios": {
    "clinical_bmi": {
      "available": true,
      "bmi": 24.22,
      "obesity_class": "Normal Weight",
      "risk_level": "low",
      "obesity_probability": 0.15,
      "top_risk_factors": [
        {"feature": "BMI", "impact": 0.25, "description": "Body Mass Index"},
        {"feature": "Age", "impact": 0.12, "description": "Age in years"}
      ],
      "recommendations": [
        "Maintain healthy weight",
        "Regular exercise"
      ]
    },
    "lifestyle_only": {
      "obesity_class": "Obesity Type I",
      "risk_level": "high",
      "obesity_probability": 0.78,
      "top_risk_factors": [
        {"feature": "FCVC", "impact": 0.18, "description": "Vegetable consumption frequency"},
        {"feature": "FAF", "impact": 0.15, "description": "Physical activity frequency"}
      ],
      "recommendations": [
        "Increase vegetable intake",
        "Start regular exercise program"
      ]
    }
  }
}
```

**Dual Scenario Explanation:**

**Scenario A (Clinical BMI):**
- Tersedia HANYA jika user memiliki `height` dan `weight` di profile
- Menggunakan BMI sebagai fitur utama
- Lebih akurat untuk prediksi medis
- Status: `available: true/false` (line 108-109)

**Scenario B (Lifestyle Only):**
- SELALU tersedia
- Tidak memerlukan data antropometrik
- Berbasis lifestyle factors (diet, activity, habits)
- Berguna untuk user yang belum input height/weight

**Implementasi cek availability (line 183-203):**
```typescript
const hasAnthropometricData = profile?.height && profile?.weight;
const scenarioA = result.scenarios.clinical_bmi;
const scenarioB = result.scenarios.lifestyle_only;

{hasAnthropometricData && scenarioA?.available && (
  <ScenarioCard scenario="A" data={scenarioA} />
)}

<ScenarioCard scenario="B" data={scenarioB} />
```

---

#### 2.4.2 Get Assessment History (GET)

**Endpoint:** `GET /api/assessments`

**File pemanggil 1:** `obsense_mobile/src/screens/AssessmentResultScreen.tsx`
- **Lokasi:** Line 136-150
- **Purpose:** Load history list di bottom sheet

```typescript
const historyResponse = await authenticatedRequest<AssessmentsResponse>(
  '/assessments'
);
if (historyResponse.success) {
  setAssessmentHistory(historyResponse.data.assessments);
}
```

**File pemanggil 2:** `obsense_mobile/src/screens/MonitoringScreen.tsx`
- **Lokasi:** Line 44-61
- **Purpose:** Load assessment untuk BMI trends & monitoring

```typescript
const response = await authenticatedRequest<AssessmentsResponse>(
  '/assessments'
);
if (response.success) {
  const sortedAssessments = response.data.assessments.sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
  setAssessments(sortedAssessments);
}
```

**Request Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "assessments": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "bmi": 24.22,
      "obesity_class": "Normal Weight",
      "risk_level": "low",
      "obesity_probability": 0.15,
      "timestamp": "2024-01-01T12:00:00Z",
      "shap_factors": [
        {"feature": "BMI", "value": 24.22, "impact": 0.25}
      ]
    }
  ]
}
```

**Type Definition (line 15-26 di MonitoringScreen.tsx):**
```typescript
type Assessment = {
  id: string;
  user_id: string;
  bmi: number;
  obesity_class: string;
  risk_level: 'low' | 'medium' | 'high';
  obesity_probability: number;
  timestamp: string;
  shap_factors?: Array<{feature: string; value: number; impact: number}>;
};

type AssessmentsResponse = {
  assessments: Assessment[];
};
```

---

#### 2.4.3 Get Assessment Detail (GET)

**Endpoint:** `GET /api/assessments/:id`

**File pemanggil:** `obsense_mobile/src/screens/AssessmentResultScreen.tsx`

**Lokasi kode:** Line 155-172

```typescript
const detailResponse = await authenticatedRequest<AssessmentResult>(
  `/assessments/${assessmentId}`
);
if (detailResponse.success) {
  setResult(detailResponse.data);
  if (detailResponse.data.assessment_id) {
    setCurrentAssessmentId(detailResponse.data.assessment_id);
  }
}
```

**Request Headers:**
```
Authorization: Bearer <token>
```

**URL Parameters:**
- `id`: Assessment UUID

**Response (200 OK):** Same structure as POST /predict response

**Use case:** 
- Load historical assessment dari history list
- Navigate dari MonitoringScreen ke detail assessment
- Triggered saat user tap item di assessment history (line 237-243)

---

### 2.5 Error Handling Pattern

**Global Error Handler di api.ts (line 42-48):**
```typescript
return {
  success: false,
  error: error instanceof Error ? error.message : 'Request failed',
  statusCode: 500,
};
```

**401 Unauthorized Handler Pattern:**

**Contoh 1 - ProfileScreen (line 59-62):**
```typescript
if (response.statusCode === 401) {
  await authStorage.clearAuth();
  navigation.reset({index: 0, routes: [{name: 'Auth'}]});
}
```

**Contoh 2 - AssessmentResultScreen (line 112-115):**
```typescript
if (response.statusCode === 401) {
  await authStorage.clearAuth();
  navigation.reset({index: 0, routes: [{name: 'Auth'}]});
}
```

**Pattern yang konsisten:**
1. Check `response.statusCode === 401`
2. Clear auth storage
3. Reset navigation stack ke Auth screen
4. Prevent user dari "back" ke authenticated screen

---

## 3. Local Storage

### 3.1 AsyncStorage Implementation

OBSENSE menggunakan **React Native AsyncStorage** untuk persistent local storage.

**File utama:** `obsense_mobile/src/utils/authStorage.ts`

**Import (line 1-2):**
```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';
import {User} from '../types';
```

---

### 3.2 Storage Keys

**Defined constants (line 4-5):**
```typescript
const TOKEN_KEY = '@obsense_auth_token';
const USER_KEY = '@obsense_user_data';
```

**Penjelasan:**
- Prefix `@obsense_` untuk namespace isolation
- `_auth_token`: JWT token untuk autentikasi
- `_user_data`: Serialized user object (JSON)

---

### 3.3 Storage Operations

#### 3.3.1 Save Token

**Function:** `saveToken(token: string)`

**Lokasi:** Line 7-13

```typescript
async saveToken(token: string): Promise<void> {
  try {
    await AsyncStorage.setItem(TOKEN_KEY, token);
  } catch (error) {
    console.error('Error saving token:', error);
    throw error;
  }
}
```

**Kapan dipanggil:**
- Setelah register sukses (RegisterScreen.tsx line 112)
- Setelah login sukses (LoginScreen.tsx line 87)

---

#### 3.3.2 Get Token

**Function:** `getToken()`

**Lokasi:** Line 15-25

```typescript
async getToken(): Promise<string | null> {
  try {
    const token = await AsyncStorage.getItem(TOKEN_KEY);
    return token;
  } catch (error) {
    console.error('Error getting token:', error);
    return null;
  }
}
```

**Kapan dipanggil:**
- Setiap authenticated request (api.ts line 61)
- App initialization untuk auto-login check

---

#### 3.3.3 Save User Data

**Function:** `saveUser(user: User)`

**Lokasi:** Line 27-33

```typescript
async saveUser(user: User): Promise<void> {
  try {
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch (error) {
    console.error('Error saving user:', error);
    throw error;
  }
}
```

**Data yang disimpan:**
```json
{
  "id": "uuid",
  "email": "string",
  "name": "string",
  "birth_date": "YYYY-MM-DD",
  "gender": "male|female",
  "phone": "string",
  "height": number,
  "weight": number,
  "family_history": boolean,
  "smoke": boolean
}
```

**Kapan dipanggil:**
- Setelah register (RegisterScreen.tsx line 113)
- Setelah login (LoginScreen.tsx line 88)
- Setelah update profile (ProfileScreen.tsx line 115)
- Setelah fetch profile (ProfileScreen.tsx line 50)

---

#### 3.3.4 Get User Data

**Function:** `getUser()`

**Lokasi:** Line 35-48

```typescript
async getUser(): Promise<User | null> {
  try {
    const userJson = await AsyncStorage.getItem(USER_KEY);
    if (userJson) {
      return JSON.parse(userJson) as User;
    }
    return null;
  } catch (error) {
    console.error('Error getting user:', error);
    return null;
  }
}
```

**Return value:**
- `User` object jika ada
- `null` jika belum login atau storage kosong

**Kapan dipanggil:**
- App initialization (RootNavigator.tsx line 30)
- Sebelum navigate ke Profile screen
- Check apakah user sudah login

---

#### 3.3.5 Clear Authentication

**Function:** `clearAuth()`

**Lokasi:** Line 50-59

```typescript
async clearAuth(): Promise<void> {
  try {
    await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
  } catch (error) {
    console.error('Error clearing auth:', error);
    throw error;
  }
}
```

**Kapan dipanggil:**
- Logout (ProfileScreen.tsx line 142)
- 401 Unauthorized error (force logout)
- Token expired/invalid

**Note:** Menggunakan `multiRemove` untuk atomic operation (hapus kedua keys sekaligus)

---

#### 3.3.6 Initialize Authentication

**Function:** `initializeAuth()`

**Lokasi:** Line 61-108

```typescript
async initializeAuth(): Promise<{
  isAuthenticated: boolean;
  user: User | null;
}> {
  try {
    const token = await this.getToken();
    const user = await this.getUser();

    if (!token) {
      return {isAuthenticated: false, user: null};
    }

    // Try to fetch profile first (includes anthropometric data)
    const profileResponse = await authenticatedRequest<User>('/users/me');
    if (profileResponse.success) {
      await this.saveUser(profileResponse.data);
      return {isAuthenticated: true, user: profileResponse.data};
    }

    // Fallback to auth/me if profile incomplete
    if (profileResponse.statusCode === 404) {
      const authResponse = await authenticatedRequest<User>('/auth/me');
      if (authResponse.success) {
        await this.saveUser(authResponse.data);
        return {isAuthenticated: true, user: authResponse.data};
      }
    }

    // Token invalid, clear auth
    await this.clearAuth();
    return {isAuthenticated: false, user: null};
  } catch (error) {
    console.error('Error initializing auth:', error);
    await this.clearAuth();
    return {isAuthenticated: false, user: null};
  }
}
```

**Flow logic:**
1. Check token & user dari AsyncStorage
2. Jika tidak ada token → not authenticated
3. Fetch `/users/me` untuk data lengkap (prioritas pertama)
4. Jika 404 (profile belum ada) → fallback ke `/auth/me`
5. Jika fetch sukses → update AsyncStorage dengan data terbaru
6. Jika token invalid → clear auth & return not authenticated

**Dipanggil di:** RootNavigator.tsx line 29-39 (app startup)

---

### 3.4 Storage Security Considerations

**Current implementation:**
- Token disimpan sebagai plain text di AsyncStorage
- AsyncStorage di Android/iOS sudah isolated per-app (sandboxed)
- Tidak ada encryption layer tambahan

**Potential improvements (Tech Debt):**
- Encrypt token sebelum simpan (AES-256)
- Use secure storage library (react-native-keychain)
- Implement token refresh mechanism
- Add biometric authentication option

---

## 4. Fitur Aplikasi

### 4.1 Authentication Features

#### 4.1.1 Register (Registrasi Akun Baru)

**Screen:** `RegisterScreen.tsx`

**Input fields:**
- Nama Lengkap (required)
- Email (required, validated)
- Password (required, min 6 chars)
- Confirm Password (required, must match)

**Validasi (line 68-82):**
```typescript
if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
  Alert.alert('Error', 'Mohon isi semua field');
  return;
}
if (formData.password !== formData.confirmPassword) {
  Alert.alert('Error', 'Password tidak cocok');
  return;
}
if (formData.password.length < 6) {
  Alert.alert('Error', 'Password minimal 6 karakter');
  return;
}
```

**Flow sukses (line 112-120):**
1. API call POST /auth/register
2. Save token ke AsyncStorage
3. Save user data ke AsyncStorage
4. Auto-navigate ke Main screen (auto-login)
5. Show success message

**UI Components:**
- Logo OBSENSE di top (Spacing.xxl padding)
- Input fields dengan icon
- Register button (gradient background)
- Link ke Login screen (line 164-172)

---

#### 4.1.2 Login (Masuk ke Akun)

**Screen:** `LoginScreen.tsx`

**Input fields:**
- Email (required)
- Password (required)

**Features:**
- Remember me checkbox (line 54, 142-153)
- Forgot password link (line 155-162)
- Register link (line 164-172)

**Flow sukses (line 87-95):**
1. API call POST /auth/login
2. Save token & user ke AsyncStorage
3. Navigate ke Main screen
4. Clear input fields

**Error messages (line 90-96):**
- 401: "Email atau password salah"
- Lainnya: "Terjadi kesalahan saat login"

---

#### 4.1.3 Logout

**Location:** ProfileScreen.tsx

**Button position:** Line 227-242

```typescript
<TouchableOpacity
  style={[styles.logoutButton, {backgroundColor: Colors.error}]}
  onPress={handleLogout}>
  <Ionicons name="log-out-outline" size={24} color="#FFFFFF" />
  <Text style={styles.logoutButtonText}>Keluar</Text>
</TouchableOpacity>
```

**Handler (line 139-150):**
```typescript
const handleLogout = async () => {
  try {
    await authStorage.clearAuth();
    navigation.reset({
      index: 0,
      routes: [{name: 'Auth'}],
    });
  } catch (error) {
    Alert.alert('Error', 'Gagal logout');
  }
};
```

**Flow:**
1. Clear AsyncStorage (token + user data)
2. Reset navigation stack ke Auth
3. User tidak bisa "back" ke authenticated screens

---

### 4.2 Profile Management

#### 4.2.1 View Profile

**Screen:** ProfileScreen.tsx

**Data displayed (line 177-195):**
- Nama
- Email
- Tanggal Lahir
- Jenis Kelamin
- Nomor Telepon
- Tinggi Badan (cm)
- Berat Badan (kg)
- Riwayat Obesitas Keluarga (Ya/Tidak)
- Merokok (Ya/Tidak)

**Load profile (line 48-65):**
```typescript
useEffect(() => {
  loadProfile();
}, []);

const loadProfile = async () => {
  const response = await authenticatedRequest<UserProfile>('/users/me');
  if (response.success) {
    setProfile(response.data);
    await authStorage.saveUser(response.data);
  } else if (response.statusCode === 404) {
    // Profile belum lengkap, tampilkan form edit
  }
};
```

---

#### 4.2.2 Edit Profile

**Mode:** Edit mode toggled by pencil icon button (line 164-174)

**Editable fields dalam modal (line 246-429):**

**Personal Info:**
- Nama (TextInput)
- Tanggal Lahir (DateTimePicker, format DD/MM/YYYY)
- Jenis Kelamin (Picker: Laki-laki/Perempuan)
- Nomor Telepon (TextInput, numeric)

**Anthropometric Data:**
- Tinggi Badan (numeric, cm)
- Berat Badan (numeric, kg)

**Health History:**
- Riwayat Obesitas Keluarga (Switch toggle)
- Merokok (Switch toggle)

**Validasi birth_date (line 74-77):**
```typescript
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
if (formData.birthDate && !dateRegex.test(formData.birthDate)) {
  Alert.alert('Error', 'Format tanggal lahir tidak valid (YYYY-MM-DD)');
  return;
}
```

**Save handler (line 95-130):**
1. Validasi input
2. PUT /api/users/me dengan data baru
3. Update local profile state
4. Update AsyncStorage
5. Close modal
6. Show success message

**UI Features:**
- DateTimePicker untuk birth_date (line 310-328)
- Gender Picker (line 330-347)
- Switch toggle untuk boolean fields (line 393-429)
- Save & Cancel buttons (line 431-454)

---

### 4.3 Health Assessment

#### 4.3.1 Health Check Form

**Screen:** HealthCheckScreen.tsx

**Purpose:** Input health data untuk prediksi obesitas

**Input fields (line 160-437):**

1. **Frequent High Caloric Food (FAVC)** - Switch toggle
   - "Sering mengonsumsi makanan tinggi kalori?"
   - Values: Ya (1) / Tidak (0)

2. **Vegetable Consumption Frequency (FCVC)** - Number input
   - "Frekuensi konsumsi sayuran (1-3)"
   - Range: 1 (jarang) - 3 (sering)

3. **Number of Main Meals (NCP)** - Number input
   - "Jumlah makanan utama per hari (1-4)"
   - Range: 1-4 kali

4. **Food Between Meals (CAEC)** - Picker
   - "Konsumsi makanan di antara waktu makan"
   - Options: no, Sometimes, Frequently, Always

5. **Daily Water Consumption (CH2O)** - Number input
   - "Konsumsi air per hari (liter, 1-3)"
   - Range: 1-3 liter

6. **Caloric Consumption Monitoring (SCC)** - Switch toggle
   - "Memantau konsumsi kalori?"

7. **Physical Activity Frequency (FAF)** - Number input
   - "Frekuensi aktivitas fisik per minggu (0-3)"
   - Range: 0-3 hari

8. **Technology Usage Time (TUE)** - Number input
   - "Waktu menggunakan gadget per hari (jam, 0-2)"
   - Range: 0-2 jam

9. **Alcohol Consumption (CALC)** - Picker
   - "Konsumsi alkohol"
   - Options: no, Sometimes, Frequently, Always

10. **Transportation Mode (MTRANS)** - Picker
    - "Moda transportasi utama"
    - Options: Automobile, Bike, Motorbike, Public_Transportation, Walking

**Validation (line 93-105):**
```typescript
if (!healthData.FAVC || !healthData.FCVC || !healthData.NCP || ...) {
  Alert.alert('Error', 'Mohon isi semua field');
  return;
}
```

**Submit handler (line 90-125):**
```typescript
const handleSubmit = async () => {
  // Validation
  if (!healthData.FAVC || ...) {
    Alert.alert('Error', 'Mohon isi semua field');
    return;
  }

  try {
    setIsSubmitting(true);
    // Navigate dengan triggerPrediction flag = true
    navigation.navigate('AssessmentResult', {
      healthData,
      triggerPrediction: true, // Trigger auto-prediction
    });
  } catch (error) {
    Alert.alert('Error', 'Terjadi kesalahan saat memproses data');
  } finally {
    setIsSubmitting(false);
  }
};
```

**Note penting (line 107-109):**
- Input waist circumference DIHAPUS (tidak digunakan oleh model)
- Data anthropometric (height, weight) diambil dari profile user
- Navigate ke AssessmentResult dengan flag `triggerPrediction: true`

---

#### 4.3.2 Assessment Result (Dual Scenario)

**Screen:** AssessmentResultScreen.tsx

**Features:**
1. Dual scenario prediction display
2. SHAP explainability visualization
3. Assessment history
4. Detailed recommendations

**Route params (line 44-48):**
```typescript
const {healthData, assessmentId, triggerPrediction} = route.params || {};
```

**Auto-prediction flow (line 94-127):**
```typescript
useEffect(() => {
  if (triggerPrediction && !result) {
    triggerPredictionAPI();
  } else if (assessmentId) {
    loadAssessmentDetail(assessmentId);
  }
}, [triggerPrediction, assessmentId]);
```

**Scenario A: Clinical BMI (line 183-197):**
- Display hanya jika profile ada `height` & `weight`
- Check `scenarioA?.available === true`
- Menggunakan BMI sebagai fitur utama

**Component structure:**
```typescript
{hasAnthropometricData && scenarioA?.available && (
  <>
    <Text style={styles.scenarioTitle}>Skenario A: Prediksi dengan BMI</Text>
    <ScenarioCard
      scenario="A"
      data={{
        obesity_class: scenarioA.obesity_class,
        risk_level: scenarioA.risk_level,
        obesity_probability: scenarioA.obesity_probability,
        bmi: scenarioA.bmi,
        top_risk_factors: scenarioA.top_risk_factors,
        recommendations: scenarioA.recommendations,
      }}
    />
  </>
)}
```

**Scenario B: Lifestyle Only (line 199-213):**
- SELALU ditampilkan
- Tidak memerlukan anthropometric data
- Berbasis lifestyle factors only

**Component structure:**
```typescript
<Text style={styles.scenarioTitle}>Skenario B: Prediksi Lifestyle</Text>
<ScenarioCard
  scenario="B"
  data={{
    obesity_class: scenarioB.obesity_class,
    risk_level: scenarioB.risk_level,
    obesity_probability: scenarioB.obesity_probability,
    top_risk_factors: scenarioB.top_risk_factors,
    recommendations: scenarioB.recommendations,
  }}
/>
```

**ScenarioCard Component (line 325-471):**

**Header dengan risk badge (line 335-358):**
- Obesity class title
- Risk level badge (Low/Medium/High)
- Color-coded berdasarkan risk level

**Obesity Probability Bar (line 360-382):**
- Visual bar chart probability (0-100%)
- Percentage text
- Color gradient based on risk

**Top Risk Factors (SHAP) (line 384-416):**
```typescript
{data.top_risk_factors?.slice(0, 5).map((factor, index) => (
  <View key={index} style={styles.factorItem}>
    <View style={styles.factorHeader}>
      <Text style={styles.factorName}>{factor.feature}</Text>
      <Text style={styles.factorImpact}>
        {(factor.impact * 100).toFixed(1)}%
      </Text>
    </View>
    <View style={styles.factorBar}>
      <View
        style={[
          styles.factorBarFill,
          {width: `${factor.impact * 100}%`},
        ]}
      />
    </View>
    {factor.description && (
      <Text style={styles.factorDescription}>{factor.description}</Text>
    )}
  </View>
))}
```

**Recommendations List (line 418-437):**
- Bullet point list
- Max 10 recommendations
- Scrollable jika banyak

**BMI Display (Scenario A only) (line 439-454):**
```typescript
{scenario === 'A' && data.bmi && (
  <View style={styles.bmiContainer}>
    <Text style={styles.bmiLabel}>BMI Anda:</Text>
    <Text style={styles.bmiValue}>{data.bmi.toFixed(2)}</Text>
  </View>
)}
```

---

#### 4.3.3 Assessment History

**Location:** Bottom sheet di AssessmentResultScreen.tsx

**Trigger button (line 215-224):**
```typescript
<TouchableOpacity
  style={styles.historyButton}
  onPress={() => setShowHistory(true)}>
  <Ionicons name="time-outline" size={24} color={Colors.primary} />
  <Text style={styles.historyButtonText}>Lihat Riwayat Penilaian</Text>
</TouchableOpacity>
```

**Load history (line 136-150):**
```typescript
const loadHistory = async () => {
  try {
    const historyResponse = await authenticatedRequest<AssessmentsResponse>(
      '/assessments'
    );
    if (historyResponse.success) {
      setAssessmentHistory(historyResponse.data.assessments);
    }
  } catch (error) {
    console.error('Error loading history:', error);
  }
};
```

**Bottom sheet component (line 226-279):**
```typescript
<Modal
  visible={showHistory}
  animationType="slide"
  transparent={true}
  onRequestClose={() => setShowHistory(false)}>
  <View style={styles.modalOverlay}>
    <View style={styles.historyModal}>
      <View style={styles.historyHeader}>
        <Text style={styles.historyTitle}>Riwayat Penilaian</Text>
        <TouchableOpacity onPress={() => setShowHistory(false)}>
          <Ionicons name="close" size={28} color={Colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.historyList}>
        {assessmentHistory.map((assessment) => (
          <HistoryItem
            key={assessment.id}
            assessment={assessment}
            onPress={() => {
              setShowHistory(false);
              loadAssessmentDetail(assessment.id);
            }}
          />
        ))}
      </ScrollView>
    </View>
  </View>
</Modal>
```

**HistoryItem Component (line 473-531):**
- Display timestamp (formatted)
- Obesity class
- Risk level badge
- BMI (jika tersedia)
- Tap untuk load detail assessment

---

### 4.4 Monitoring & Trends

**Screen:** MonitoringScreen.tsx

**Purpose:** Monitor progress obesitas dari assessment history

---

#### 4.4.1 Latest Assessment Summary

**Section (line 97-162):**

**Data displayed:**
- Latest BMI (jika tersedia)
- Obesity class dengan icon
- Risk level badge
- Obesity probability percentage
- Timestamp

**Obesity class icons (line 108-123):**
```typescript
const getClassIcon = (obesityClass: string) => {
  const normalized = normalizeObesityClass(obesityClass);
  if (normalized.includes('insufficient') || normalized.includes('normal')) {
    return 'fitness-outline';
  } else if (normalized.includes('overweight') || normalized.includes('type i')) {
    return 'warning-outline';
  } else {
    return 'alert-circle-outline';
  }
};
```

**Risk level colors:**
- Low: `Colors.success` (green)
- Medium: `Colors.warning` (orange)
- High: `Colors.error` (red)

---

#### 4.4.2 BMI Trends Chart

**Section (line 164-199):**

**Data source:** Last 7 assessments (line 73-85)
```typescript
const bmiTrends = assessments
  .filter(a => a.bmi !== null && a.bmi !== undefined)
  .slice(0, 7)
  .reverse()
  .map(a => ({
    date: new Date(a.timestamp).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
    }),
    bmi: a.bmi!,
  }));
```

**Chart display:**
- X-axis: Date (DD MMM format)
- Y-axis: BMI value
- Line chart with dots
- Color-coded by BMI range

**Empty state (line 182-194):**
```typescript
{bmiTrends.length === 0 ? (
  <View style={styles.emptyChart}>
    <Ionicons name="analytics-outline" size={48} color={Colors.textLight} />
    <Text style={styles.emptyText}>
      Belum ada data BMI
    </Text>
    <Text style={styles.emptySubtext}>
      Lakukan penilaian pertama untuk melihat grafik BMI
    </Text>
  </View>
) : (
  // Chart component
)}
```

---

#### 4.4.3 Risk Factors (SHAP Visualization)

**Section (line 201-258):**

**Data source:** Latest assessment SHAP factors (line 87-89)
```typescript
const latestSHAPFactors = assessments[0]?.shap_factors?.slice(0, 5) || [];
```

**Display format:**
- Top 5 factors dengan impact tertinggi
- Horizontal bar chart
- Impact percentage (line 220-224)

**Component structure:**
```typescript
{latestSHAPFactors.map((factor, index) => (
  <View key={index} style={styles.factorItem}>
    <View style={styles.factorHeader}>
      <Text style={styles.factorName}>{factor.feature}</Text>
      <Text style={styles.factorImpact}>
        {(factor.impact * 100).toFixed(1)}%
      </Text>
    </View>
    <View style={styles.factorBar}>
      <View
        style={[
          styles.factorBarFill,
          {width: `${factor.impact * 100}%`},
        ]}
      />
    </View>
  </View>
))}
```

**Empty state (line 242-253):**
```typescript
{latestSHAPFactors.length === 0 && (
  <View style={styles.emptyFactors}>
    <Ionicons name="analytics-outline" size={48} color={Colors.textLight} />
    <Text style={styles.emptyText}>
      Belum ada data faktor risiko
    </Text>
  </View>
)}
```

---

#### 4.4.4 Assessment History List

**Section (line 260-298):**

**Data:** All assessments sorted by timestamp (line 44-61)

**List item display (line 274-298):**
- Timestamp (formatted DD MMM YYYY, HH:mm)
- Obesity class
- Risk level badge
- BMI (if available)
- Tap to view detail

**Tap handler (line 275-281):**
```typescript
onPress={() => {
  navigation.navigate('AssessmentResult', {
    assessmentId: item.id,
  });
}}
```

**Empty state (line 269-272):**
- Shown jika `assessments.length === 0`
- Prompt user untuk melakukan penilaian pertama

---

### 4.5 Additional Features

#### 4.5.1 Change Password

**Component:** ChangePasswordModal (ProfileScreen.tsx line 455-679)

**Trigger:** Button di ProfileScreen (line 198-211)

**Input fields:**
- Password Lama (required)
- Password Baru (required, min 6 chars)
- Konfirmasi Password Baru (must match)

**Validation (line 476-491):**
```typescript
if (!oldPassword || !newPassword || !confirmPassword) {
  Alert.alert('Error', 'Mohon isi semua field');
  return;
}
if (newPassword !== confirmPassword) {
  Alert.alert('Error', 'Password baru tidak cocok');
  return;
}
if (newPassword.length < 6) {
  Alert.alert('Error', 'Password minimal 6 karakter');
  return;
}
```

**API endpoint (line 493-507):**
```typescript
const response = await authenticatedRequest<{message: string}>(
  '/auth/change-password',
  {
    method: 'POST',
    body: JSON.stringify({
      old_password: oldPassword,
      new_password: newPassword,
    }),
  }
);
```

**Success flow:**
- Clear input fields
- Close modal
- Show success alert

---

#### 4.5.2 Forgot Password (OTP Flow)

**Screen:** ForgotPasswordScreen (Auth stack)

**Step 1: Request OTP (line 69-100)**

Input: Email address

```typescript
const response = await apiRequest<{message: string}>(
  '/auth/forgot-password',
  {
    method: 'POST',
    body: JSON.stringify({email}),
  }
);
```

**Step 2: Verify OTP & Reset Password (line 102-153)**

Inputs:
- OTP Code (6 digits)
- New Password
- Confirm Password

```typescript
const response = await apiRequest<{message: string}>(
  '/auth/reset-password',
  {
    method: 'POST',
    body: JSON.stringify({
      email,
      otp_code: otpCode,
      new_password: newPassword,
    }),
  }
);
```

**Success flow:**
- Navigate back to Login
- Show success message
- User login dengan password baru

**Documentation:** `docs/FORGOT_PASSWORD_OTP_GUIDE.md`

---

## 5. Navigasi dan Routing

### 5.1 Navigation Structure

**Root Navigator:** `RootNavigator.tsx`

**Stack hierarchy:**
```
RootNavigator (Root Stack)
├── Auth (Auth Stack)
│   ├── Login
│   ├── Register
│   └── ForgotPassword
└── Main (Bottom Tab Navigator)
    ├── Home
    ├── HealthCheck
    ├── Monitoring
    └── Profile
```

---

### 5.2 Root Navigator

**File:** `obsense_mobile/src/navigation/RootNavigator.tsx`

**Navigation types (line 6-9):**
```typescript
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};
```

**Initialize auth (line 29-39):**
```typescript
useEffect(() => {
  const initAuth = async () => {
    setIsLoading(true);
    const {isAuthenticated} = await authStorage.initializeAuth();
    setIsAuthenticated(isAuthenticated);
    setIsLoading(false);
  };
  initAuth();
}, []);
```

**Conditional routing (line 46-66):**
```typescript
<NavigationContainer>
  <Stack.Navigator screenOptions={{headerShown: false}}>
    {!isAuthenticated ? (
      <Stack.Screen name="Auth" component={AuthNavigator} />
    ) : (
      <Stack.Screen name="Main" component={BottomTabNavigator} />
    )}
  </Stack.Navigator>
</NavigationContainer>
```

**Logic:**
- Loading state → Show splash/loading screen
- Not authenticated → Show Auth stack
- Authenticated → Show Main tabs

---

### 5.3 Auth Navigator

**File:** `obsense_mobile/src/navigation/AuthNavigator.tsx`

**Navigation types (line 6-10):**
```typescript
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
};
```

**Stack screens (line 16-19):**
```typescript
<Stack.Navigator screenOptions={{headerShown: false}}>
  <Stack.Screen name="Login" component={LoginScreen} />
  <Stack.Screen name="Register" component={RegisterScreen} />
  <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
</Stack.Navigator>
```

**Flow:**
1. Default: Login screen
2. Register link → Navigate to Register
3. Forgot password link → Navigate to ForgotPassword
4. After success auth → Reset to Main tabs (dari screen, bukan navigator)

---

### 5.4 Bottom Tab Navigator

**File:** `obsense_mobile/src/navigation/BottomTabNavigator.tsx`

**Navigation types (line 11-20):**
```typescript
export type MainTabParamList = {
  Home: undefined;
  HealthCheck: undefined;
  Monitoring: undefined;
  Profile: undefined;
};
```

**Tab screens (line 29-74):**

**Home Tab (line 30-40):**
```typescript
<Tab.Screen
  name="Home"
  component={HomeNavigator}
  options={{
    tabBarLabel: 'Beranda',
    tabBarIcon: ({color, size}) => (
      <Ionicons name="home-outline" size={size} color={color} />
    ),
  }}
/>
```

**HealthCheck Tab (line 41-51):**
```typescript
<Tab.Screen
  name="HealthCheck"
  component={HealthCheckNavigator}
  options={{
    tabBarLabel: 'Cek Kesehatan',
    tabBarIcon: ({color, size}) => (
      <Ionicons name="fitness-outline" size={size} color={color} />
    ),
  }}
/>
```

**Monitoring Tab (line 52-62):**
```typescript
<Tab.Screen
  name="Monitoring"
  component={MonitoringScreen}
  options={{
    tabBarLabel: 'Monitoring',
    tabBarIcon: ({color, size}) => (
      <Ionicons name="analytics-outline" size={size} color={color} />
    ),
  }}
/>
```

**Profile Tab (line 63-73):**
```typescript
<Tab.Screen
  name="Profile"
  component={ProfileScreen}
  options={{
    tabBarLabel: 'Profil',
    tabBarIcon: ({color, size}) => (
      <Ionicons name="person-outline" size={size} color={color} />
    ),
  }}
/>
```

**Tab bar styling (line 76-86):**
```typescript
screenOptions={{
  tabBarActiveTintColor: Colors.primary,
  tabBarInactiveTintColor: Colors.textLight,
  tabBarStyle: {
    backgroundColor: Colors.background,
    borderTopColor: Colors.border,
    height: 60,
    paddingBottom: 8,
  },
  headerShown: false,
}}
```

---

### 5.5 Home Navigator (Nested Stack)

**File:** `obsense_mobile/src/navigation/BottomTabNavigator.tsx`

**Navigation types (line 6-9):**
```typescript
type HomeStackParamList = {
  HomeMain: undefined;
  AssessmentResult: {healthData?: any; assessmentId?: string; triggerPrediction?: boolean};
};
```

**Stack screens (line 76-96):**

**HomeMain Screen (line 77-84):**
```typescript
<Stack.Screen
  name="HomeMain"
  component={HomeScreen}
  options={{
    headerShown: false,
  }}
/>
```

**AssessmentResult Screen (line 85-95):**
```typescript
<Stack.Screen
  name="AssessmentResult"
  component={AssessmentResultScreen}
  options={{
    headerShown: false,
    presentation: 'modal', // Modal presentation
  }}
/>
```

**Purpose:** 
- AssessmentResult di dalam Home stack untuk maintain tab bar
- Accessible dari Home, HealthCheck, Monitoring
- Modal presentation untuk better UX

---

### 5.6 HealthCheck Navigator (Nested Stack)

**File:** `obsense_mobile/src/navigation/BottomTabNavigator.tsx`

**Navigation types (line 11-14):**
```typescript
type HealthCheckStackParamList = {
  HealthCheckMain: undefined;
  AssessmentResult: {healthData?: any; assessmentId?: string; triggerPrediction?: boolean};
};
```

**Stack screens (line 98-118):**

**HealthCheckMain Screen (line 99-106):**
```typescript
<Stack.Screen
  name="HealthCheckMain"
  component={HealthCheckScreen}
  options={{
    headerShown: false,
  }}
/>
```

**AssessmentResult Screen (line 107-117):**
```typescript
<Stack.Screen
  name="AssessmentResult"
  component={AssessmentResultScreen}
  options={{
    headerShown: false,
  }}
/>
```

**Purpose:**
- Navigate dari HealthCheck form ke Assessment Result
- Pass `triggerPrediction: true` untuk auto-trigger prediction

---

### 5.7 Navigation Patterns

#### 5.7.1 Simple Navigation

**Contoh:** Login → Register

**Code (LoginScreen.tsx line 164-172):**
```typescript
<TouchableOpacity
  onPress={() => navigation.navigate('Register')}>
  <Text style={styles.linkText}>
    Belum punya akun?{' '}
    <Text style={styles.linkTextBold}>Daftar di sini</Text>
  </Text>
</TouchableOpacity>
```

---

#### 5.7.2 Navigation with Params

**Contoh:** HealthCheck → AssessmentResult

**Code (HealthCheckScreen.tsx line 115-119):**
```typescript
navigation.navigate('AssessmentResult', {
  healthData,
  triggerPrediction: true,
});
```

**Receive params (AssessmentResultScreen.tsx line 44-48):**
```typescript
const {healthData, assessmentId, triggerPrediction} = route.params || {};
```

---

#### 5.7.3 Reset Navigation Stack

**Purpose:** Prevent user dari "back" ke authenticated screens setelah logout

**Code (ProfileScreen.tsx line 142-147):**
```typescript
await authStorage.clearAuth();
navigation.reset({
  index: 0,
  routes: [{name: 'Auth'}],
});
```

**Usage:**
- Logout
- 401 Unauthorized error
- Token expired

---

#### 5.7.4 Nested Navigator Navigation

**Contoh:** Monitoring → AssessmentResult (cross-stack)

**Code (MonitoringScreen.tsx line 275-281):**
```typescript
navigation.navigate('AssessmentResult', {
  assessmentId: item.id,
});
```

**How it works:**
- AssessmentResult ada di HomeNavigator
- Karena HomeNavigator dan Monitoring sama-sama child dari BottomTabNavigator
- React Navigation automatically resolve nested screens

---

### 5.8 Navigation Type Safety

**Type definitions:** `obsense_mobile/src/types/navigation.ts`

**Extend NavigationProp (line 1-20):**
```typescript
import type {NavigationProp} from '@react-navigation/native';
import type {RootStackParamList} from '../navigation/RootNavigator';
import type {AuthStackParamList} from '../navigation/AuthNavigator';
import type {MainTabParamList} from '../navigation/BottomTabNavigator';

export type RootNavigationProp = NavigationProp<RootStackParamList>;
export type AuthNavigationProp = NavigationProp<AuthStackParamList>;
export type MainNavigationProp = NavigationProp<MainTabParamList>;

// Home Stack
export type HomeStackParamList = {
  HomeMain: undefined;
  AssessmentResult: {
    healthData?: any;
    assessmentId?: string;
    triggerPrediction?: boolean;
  };
};
export type HomeNavigationProp = NavigationProp<HomeStackParamList>;
```

**Usage in screens:**
```typescript
import {HomeNavigationProp} from '../types/navigation';

type Props = {
  navigation: HomeNavigationProp;
};

// TypeScript autocomplete untuk navigation.navigate()
```

---

## 6. Kesimpulan

### 6.1 Ringkasan Fitur

OBSENSE mobile app berhasil mengintegrasikan:

✅ **Authentication & Authorization**
- Register, Login, Logout
- JWT token-based auth
- AsyncStorage untuk persistent login
- 401 handling dengan auto-redirect

✅ **User Profile Management**
- View & edit profile
- Anthropometric data (height, weight)
- Health history (family_history, smoke)
- Change password

✅ **Health Assessment**
- Input lifestyle data (10 factors)
- Dual-scenario ML prediction:
  - Scenario A: Clinical BMI-based (requires height/weight)
  - Scenario B: Lifestyle-only (always available)
- SHAP explainability visualization
- Assessment history

✅ **Monitoring & Trends**
- Latest assessment summary
- BMI trends chart (last 7 assessments)
- Top risk factors visualization
- Complete assessment history

✅ **Navigation & UX**
- Bottom tab navigation (4 tabs)
- Nested stack navigators
- Modal presentations
- Type-safe navigation

---

### 6.2 Teknologi & Best Practices

**Frontend:**
- React Native dengan TypeScript (type safety)
- AsyncStorage untuk local persistence
- React Navigation 7.x (nested navigators)
- Modular component architecture

**Backend Integration:**
- RESTful API dengan JSON
- JWT authentication
- Microservices architecture
- API Gateway sebagai single entry point

**Security:**
- Token-based authentication
- Automatic 401 handling
- AsyncStorage sandboxing (per-app isolation)
- Input validation di frontend & backend

**Code Quality:**
- Type-safe API responses
- Error handling patterns
- Loading states management
- Empty states handling

---

### 6.3 File Structure Summary

```
obsense_mobile/
├── src/
│   ├── navigation/
│   │   ├── RootNavigator.tsx       # Root stack (Auth/Main)
│   │   ├── AuthNavigator.tsx       # Auth stack
│   │   └── BottomTabNavigator.tsx  # Main tabs + nested stacks
│   ├── screens/
│   │   ├── LoginScreen.tsx         # Login
│   │   ├── RegisterScreen.tsx      # Register
│   │   ├── ForgotPasswordScreen.tsx # Forgot password OTP
│   │   ├── HomeScreen.tsx          # Home dashboard
│   │   ├── ProfileScreen.tsx       # Profile CRUD
│   │   ├── HealthCheckScreen.tsx   # Health data input
│   │   ├── AssessmentResultScreen.tsx # Dual-scenario result
│   │   └── MonitoringScreen.tsx    # BMI trends & history
│   ├── utils/
│   │   ├── api.ts                  # API client
│   │   └── authStorage.ts          # AsyncStorage helpers
│   └── types/
│       ├── index.ts                # User, Assessment types
│       └── navigation.ts           # Navigation types
└── docs/
    ├── DOKUMENTASI_PROYEK_AKHIR.md # (this file)
    ├── PANDUAN_FASE_0_2_MOBILE.md  # Phase 1-2 guide
    ├── PANDUAN_FASE_3_MOBILE.md    # Phase 3 guide
    └── FORGOT_PASSWORD_OTP_GUIDE.md # OTP flow guide
```

---

### 6.4 API Endpoint Reference

| Method | Endpoint | Purpose | Auth |
|--------|----------|---------|------|
| POST | /api/auth/register | Register new user | No |
| POST | /api/auth/login | Login | No |
| GET | /api/auth/me | Verify token | Yes |
| POST | /api/auth/change-password | Change password | Yes |
| POST | /api/auth/forgot-password | Request OTP | No |
| POST | /api/auth/reset-password | Reset password with OTP | No |
| GET | /api/users/me | Get user profile | Yes |
| PUT | /api/users/me | Update profile | Yes |
| POST | /api/assessments/predict | Trigger ML prediction | Yes |
| GET | /api/assessments | Get assessment history | Yes |
| GET | /api/assessments/:id | Get assessment detail | Yes |

---

### 6.5 AsyncStorage Keys

| Key | Data Type | Content |
|-----|-----------|---------|
| `@obsense_auth_token` | String | JWT token |
| `@obsense_user_data` | JSON | User profile object |

---

### 6.6 Navigation Routes

**Auth Stack:**
- Login
- Register
- ForgotPassword

**Main Tabs:**
- Home → HomeMain, AssessmentResult
- HealthCheck → HealthCheckMain, AssessmentResult
- Monitoring
- Profile

---

## Lampiran

### A. Environment Variables

**File:** `.env.example`

```bash
API_BASE_URL=http://10.0.2.2:3000/api  # Android emulator
# API_BASE_URL=http://localhost:3000/api  # iOS simulator
# API_BASE_URL=http://192.168.1.100:3000/api  # Physical device
```

---

### B. Backend Services Ports

| Service | Port | Purpose |
|---------|------|---------|
| API Gateway | 3000 | Main entry point |
| Auth Service | 4001 | Authentication |
| User Service | 4002 | User management |
| Assessment Service | 4003 | Assessment storage |
| Prediction Service | 4004 | ML prediction |

**Docker Compose:** `docker-compose.yml`

---

### C. Machine Learning Model

**Files:**
- Training script: `obsense_ml/train.py`
- Model pipeline: `obsense_ml/models/pipeline_full.joblib`
- Lifestyle-only: `obsense_ml/models/pipeline_lifestyle.joblib`
- Metadata: `obsense_ml/models/metadata.json`

**Algorithm:** Random Forest Classifier

**Features (Full):**
- BMI (calculated from height/weight)
- Age (calculated from birth_date)
- Gender
- Lifestyle factors (FCVC, NCP, CAEC, etc.)

**Features (Lifestyle-only):**
- FAVC, FCVC, NCP, CAEC, CH2O, SCC
- FAF, TUE, CALC, MTRANS
- Gender, Age

**Output:**
- Obesity class (7 categories)
- Probability (0-1)
- SHAP values untuk explainability

---

### D. Testing Guide

**Run mobile app:**
```bash
cd obsense_mobile
npm install
npm start

# Buka terminal baru
npm run android  # Android
npm run ios      # iOS
```

**Run backend services:**
```bash
docker-compose up -d
```

**Test API dengan Postman:**
- Import: `docs/OBSENSE_Postman_Collection.json`

---

### E. Contact & References

**Documentation:**
- Phase 1-2: `docs/PANDUAN_FASE_0_2_MOBILE.md`
- Phase 3: `docs/PANDUAN_FASE_3_MOBILE.md`
- Forgot Password: `docs/FORGOT_PASSWORD_OTP_GUIDE.md`
- Troubleshooting: `docs/TROUBLESHOOTING_FORGOT_PASSWORD.md`

**Tech Stack Docs:**
- React Native: https://reactnavigation.org/
- React Navigation: https://reactnavigation.org/
- AsyncStorage: https://react-native-async-storage.github.io/

---

**Dibuat oleh:** OBSENSE Development Team  
**Tanggal:** 2024  
**Versi:** 1.0.0
