/**
 * Seeder 15 data pasien dummy lengkap untuk presentasi OBSENSE.
 * Mengisi: auth_db, user_db, assessment_db, admin_db, dan audit_db secara konsisten.
 *
 * Pemakaian:
 *   node scripts/seed-demo.js
 *
 * Aman dijalankan ulang (idempotent berdasarkan email demo *@demo.obsense.id).
 */

const path = require('path');
const { createRequire } = require('module');
const authRequire = createRequire(path.join(__dirname, '..', 'services', 'auth-service', 'package.json'));

const mysql = authRequire('mysql2/promise');
const bcrypt = authRequire('bcryptjs');
const dotenv = authRequire('dotenv');

dotenv.config({ path: path.join(__dirname, '..', 'services', 'auth-service', '.env') });

const DB_CONFIG = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
  multipleStatements: true,
};

const PATIENTS = [
  {
    name: 'Nadia Putri Maharani',
    email: 'nadia.putri@demo.obsense.id',
    phone: '081234560001',
    gender: 'Female',
    birth_date: '2003-04-12',
    age: 23,
    height: 164,
    weight: 46.5,
    address: 'Jl. Kalimantan No. 18, Jember',
    family_history: false,
    smoke: false,
    obesity_class: 'Insufficient_Weight',
    risk_level: 'Low',
    lifestyle_class: 'Normal_Weight',
    lifestyle_risk: 'Low',
    cycleStatus: 'completed',
    daysLogged: 14,
    daysAgo: 42,
    habits: { faf: 2, tue: 1, fcvc: 3, ncp: 2, favc: false, ch2o: 2.2, caec: 'no', scc: true, calc: 'no', mtrans: 'Walking' },
  },
  {
    name: 'Rafi Akbar Pratama',
    email: 'rafi.akbar@demo.obsense.id',
    phone: '081234560002',
    gender: 'Male',
    birth_date: '2004-08-22',
    age: 22,
    height: 175,
    weight: 53.0,
    address: 'Jl. Mastrip No. 45, Jember',
    family_history: false,
    smoke: false,
    obesity_class: 'Insufficient_Weight',
    risk_level: 'Low',
    lifestyle_class: 'Insufficient_Weight',
    lifestyle_risk: 'Low',
    cycleStatus: 'in_progress',
    daysLogged: 9,
    daysAgo: 8,
    habits: { faf: 3, tue: 1, fcvc: 2, ncp: 2, favc: false, ch2o: 2.4, caec: 'Sometimes', scc: false, calc: 'no', mtrans: 'Bike' },
  },
  {
    name: 'Anisa Rahmawati',
    email: 'anisa.rahma@demo.obsense.id',
    phone: '081234560003',
    gender: 'Female',
    birth_date: '2001-01-15',
    age: 25,
    height: 160,
    weight: 55.0,
    address: 'Jl. Jawa No. 27, Jember',
    family_history: false,
    smoke: false,
    obesity_class: 'Normal_Weight',
    risk_level: 'Low',
    lifestyle_class: 'Normal_Weight',
    lifestyle_risk: 'Low',
    cycleStatus: 'completed',
    daysLogged: 14,
    daysAgo: 35,
    habits: { faf: 3, tue: 0, fcvc: 3, ncp: 3, favc: false, ch2o: 2.5, caec: 'Sometimes', scc: true, calc: 'no', mtrans: 'Walking' },
  },
  {
    name: 'Bagas Kurniawan',
    email: 'bagas.kurniawan@demo.obsense.id',
    phone: '081234560004',
    gender: 'Male',
    birth_date: '1999-06-30',
    age: 27,
    height: 172,
    weight: 66.0,
    address: 'Jl. Sumatra No. 11, Jember',
    family_history: false,
    smoke: false,
    obesity_class: 'Normal_Weight',
    risk_level: 'Low',
    lifestyle_class: 'Normal_Weight',
    lifestyle_risk: 'Low',
    cycleStatus: 'completed',
    daysLogged: 14,
    daysAgo: 28,
    habits: { faf: 2, tue: 1, fcvc: 3, ncp: 3, favc: false, ch2o: 2.3, caec: 'Sometimes', scc: true, calc: 'no', mtrans: 'Public_Transportation' },
  },
  {
    name: 'Siti Aisyah Nurhaliza',
    email: 'siti.aisyah@demo.obsense.id',
    phone: '081234560005',
    gender: 'Female',
    birth_date: '2002-11-05',
    age: 24,
    height: 158,
    weight: 56.5,
    address: 'Jl. Riau No. 9, Jember',
    family_history: true,
    smoke: false,
    obesity_class: 'Normal_Weight',
    risk_level: 'Low',
    lifestyle_class: 'Overweight_Level_I',
    lifestyle_risk: 'Moderate',
    cycleStatus: 'in_progress',
    daysLogged: 10,
    daysAgo: 6,
    habits: { faf: 1, tue: 1, fcvc: 2, ncp: 3, favc: true, ch2o: 1.8, caec: 'Sometimes', scc: false, calc: 'no', mtrans: 'Motorbike' },
  },
  {
    name: 'Fajar Nugroho',
    email: 'fajar.nugroho@demo.obsense.id',
    phone: '081234560006',
    gender: 'Male',
    birth_date: '1997-03-19',
    age: 29,
    height: 170,
    weight: 76.0,
    address: 'Jl. Gajah Mada No. 88, Jember',
    family_history: true,
    smoke: false,
    obesity_class: 'Overweight_Level_I',
    risk_level: 'Moderate',
    lifestyle_class: 'Overweight_Level_I',
    lifestyle_risk: 'Moderate',
    cycleStatus: 'completed',
    daysLogged: 14,
    daysAgo: 30,
    habits: { faf: 1, tue: 1, fcvc: 2, ncp: 3, favc: true, ch2o: 1.9, caec: 'Sometimes', scc: false, calc: 'no', mtrans: 'Motorbike' },
  },
  {
    name: 'Dewi Lestari Kusuma',
    email: 'dewi.lestari@demo.obsense.id',
    phone: '081234560007',
    gender: 'Female',
    birth_date: '1995-09-14',
    age: 31,
    height: 159,
    weight: 66.5,
    address: 'Jl. Hayam Wuruk No. 32, Jember',
    family_history: true,
    smoke: false,
    obesity_class: 'Overweight_Level_I',
    risk_level: 'Moderate',
    lifestyle_class: 'Overweight_Level_II',
    lifestyle_risk: 'Moderate',
    cycleStatus: 'completed',
    daysLogged: 14,
    daysAgo: 21,
    habits: { faf: 1, tue: 2, fcvc: 2, ncp: 3, favc: true, ch2o: 1.6, caec: 'Frequently', scc: false, calc: 'no', mtrans: 'Public_Transportation' },
  },
  {
    name: 'Hendra Wijaya',
    email: 'hendra.wijaya@demo.obsense.id',
    phone: '081234560008',
    gender: 'Male',
    birth_date: '1993-07-08',
    age: 33,
    height: 171,
    weight: 84.0,
    address: 'Jl. Ahmad Yani No. 14, Jember',
    family_history: true,
    smoke: true,
    obesity_class: 'Overweight_Level_II',
    risk_level: 'Moderate',
    lifestyle_class: 'Obesity_Type_I',
    lifestyle_risk: 'High',
    cycleStatus: 'completed',
    daysLogged: 14,
    daysAgo: 18,
    habits: { faf: 1, tue: 2, fcvc: 2, ncp: 3, favc: true, ch2o: 1.5, caec: 'Frequently', scc: false, calc: 'Sometimes', mtrans: 'Automobile' },
  },
  {
    name: 'Rina Oktaviani',
    email: 'rina.oktaviani@demo.obsense.id',
    phone: '081234560009',
    gender: 'Female',
    birth_date: '1996-10-25',
    age: 30,
    height: 161,
    weight: 74.0,
    address: 'Jl. Trunojoyo No. 50, Jember',
    family_history: true,
    smoke: false,
    obesity_class: 'Overweight_Level_II',
    risk_level: 'Moderate',
    lifestyle_class: 'Overweight_Level_II',
    lifestyle_risk: 'Moderate',
    cycleStatus: 'in_progress',
    daysLogged: 11,
    daysAgo: 5,
    habits: { faf: 1, tue: 2, fcvc: 2, ncp: 3, favc: true, ch2o: 1.7, caec: 'Frequently', scc: false, calc: 'no', mtrans: 'Motorbike' },
  },
  {
    name: 'Budi Santoso',
    email: 'budi.santoso@demo.obsense.id',
    phone: '081234560010',
    gender: 'Male',
    birth_date: '1990-02-11',
    age: 36,
    height: 170,
    weight: 94.0,
    address: 'Jl. PB Sudirman No. 21, Jember',
    family_history: true,
    smoke: true,
    obesity_class: 'Obesity_Type_I',
    risk_level: 'High',
    lifestyle_class: 'Obesity_Type_I',
    lifestyle_risk: 'High',
    cycleStatus: 'completed',
    daysLogged: 14,
    daysAgo: 25,
    habits: { faf: 0, tue: 2, fcvc: 1, ncp: 4, favc: true, ch2o: 1.3, caec: 'Frequently', scc: false, calc: 'Sometimes', mtrans: 'Automobile' },
  },
  {
    name: 'Mega Sari Puspita',
    email: 'mega.sari@demo.obsense.id',
    phone: '081234560011',
    gender: 'Female',
    birth_date: '1992-12-03',
    age: 34,
    height: 158,
    weight: 82.0,
    address: 'Jl. Karimata No. 62, Jember',
    family_history: true,
    smoke: false,
    obesity_class: 'Obesity_Type_I',
    risk_level: 'High',
    lifestyle_class: 'Obesity_Type_I',
    lifestyle_risk: 'High',
    cycleStatus: 'completed',
    daysLogged: 14,
    daysAgo: 14,
    habits: { faf: 0, tue: 2, fcvc: 1, ncp: 3, favc: true, ch2o: 1.4, caec: 'Frequently', scc: false, calc: 'no', mtrans: 'Motorbike' },
  },
  {
    name: 'Agus Setiawan',
    email: 'agus.setiawan@demo.obsense.id',
    phone: '081234560012',
    gender: 'Male',
    birth_date: '1988-05-17',
    age: 38,
    height: 172,
    weight: 109.0,
    address: 'Jl. Sultan Agung No. 77, Jember',
    family_history: true,
    smoke: true,
    obesity_class: 'Obesity_Type_II',
    risk_level: 'High',
    lifestyle_class: 'Obesity_Type_II',
    lifestyle_risk: 'High',
    cycleStatus: 'completed',
    daysLogged: 14,
    daysAgo: 12,
    habits: { faf: 0, tue: 2, fcvc: 1, ncp: 4, favc: true, ch2o: 1.2, caec: 'Always', scc: false, calc: 'Sometimes', mtrans: 'Automobile' },
  },
  {
    name: 'Yulianti Kartika',
    email: 'yulianti.kartika@demo.obsense.id',
    phone: '081234560013',
    gender: 'Female',
    birth_date: '1989-08-09',
    age: 37,
    height: 160,
    weight: 95.0,
    address: 'Jl. Diponegoro No. 19, Jember',
    family_history: true,
    smoke: false,
    obesity_class: 'Obesity_Type_II',
    risk_level: 'High',
    lifestyle_class: 'Obesity_Type_II',
    lifestyle_risk: 'High',
    cycleStatus: 'in_progress',
    daysLogged: 12,
    daysAgo: 3,
    habits: { faf: 0, tue: 2, fcvc: 1, ncp: 4, favc: true, ch2o: 1.3, caec: 'Always', scc: false, calc: 'no', mtrans: 'Automobile' },
  },
  {
    name: 'Dimas Prasetyo',
    email: 'dimas.prasetyo@demo.obsense.id',
    phone: '081234560014',
    gender: 'Male',
    birth_date: '1991-04-28',
    age: 35,
    height: 170,
    weight: 120.0,
    address: 'Jl. Basuki Rahmat No. 33, Jember',
    family_history: true,
    smoke: true,
    obesity_class: 'Obesity_Type_III',
    risk_level: 'Critical',
    lifestyle_class: 'Obesity_Type_III',
    lifestyle_risk: 'Critical',
    cycleStatus: 'completed',
    daysLogged: 14,
    daysAgo: 10,
    habits: { faf: 0, tue: 2, fcvc: 1, ncp: 4, favc: true, ch2o: 1.0, caec: 'Always', scc: false, calc: 'Frequently', mtrans: 'Automobile' },
  },
  {
    name: 'Lestari Handayani',
    email: 'lestari.handayani@demo.obsense.id',
    phone: '081234560015',
    gender: 'Female',
    birth_date: '1987-11-20',
    age: 39,
    height: 158,
    weight: 104.0,
    address: 'Jl. Letjen Panjaitan No. 5, Jember',
    family_history: true,
    smoke: false,
    obesity_class: 'Obesity_Type_III',
    risk_level: 'Critical',
    lifestyle_class: 'Obesity_Type_II',
    lifestyle_risk: 'High',
    cycleStatus: 'completed',
    daysLogged: 14,
    daysAgo: 4,
    habits: { faf: 0, tue: 2, fcvc: 1, ncp: 4, favc: true, ch2o: 1.1, caec: 'Always', scc: false, calc: 'no', mtrans: 'Automobile' },
  },
];

const formatDate = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const addDays = (base, delta) => {
  const d = new Date(base.getTime());
  d.setDate(d.getDate() + delta);
  return d;
};

const buildProbabilities = (targetClass) => {
  const classes = [
    'Insufficient_Weight',
    'Normal_Weight',
    'Overweight_Level_I',
    'Overweight_Level_II',
    'Obesity_Type_I',
    'Obesity_Type_II',
    'Obesity_Type_III',
  ];
  const probs = {};
  classes.forEach((c) => {
    probs[c] = c === targetClass ? 0.88 : 0.02;
  });
  return probs;
};

const buildShapFactors = (p) => {
  const isHigh = p.risk_level === 'High' || p.risk_level === 'Critical';
  return [
    {
      feature: 'Weight',
      label: 'Berat Badan',
      value: `${p.weight} kg`,
      shap_value: isHigh ? 0.42 : -0.18,
      impact: isHigh ? 'risk_up' : 'risk_down',
      category: 'Antropometri',
      description: isHigh
        ? 'Berat badan di atas rentang ideal menjadi faktor dominan peningkatan risiko.'
        : 'Berat badan berada dalam rentang terkendali.',
    },
    {
      feature: 'FAVC',
      label: 'Makanan Tinggi Kalori',
      value: p.habits.favc ? 'Ya' : 'Tidak',
      shap_value: p.habits.favc ? 0.24 : -0.15,
      impact: p.habits.favc ? 'risk_up' : 'risk_down',
      category: 'Pola Makan',
      description: p.habits.favc
        ? 'Konsumsi makanan tinggi kalori/cepat saji berkontribusi menaikkan risiko.'
        : 'Menghindari makanan tinggi kalori membantu menjaga berat badan.',
    },
    {
      feature: 'FAF',
      label: 'Aktivitas Fisik',
      value: `${p.habits.faf}x/minggu`,
      shap_value: p.habits.faf <= 1 ? 0.19 : -0.21,
      impact: p.habits.faf <= 1 ? 'risk_up' : 'risk_down',
      category: 'Aktivitas',
      description:
        p.habits.faf <= 1
          ? 'Aktivitas fisik mingguan masih rendah (sedentary).'
          : 'Rutinitas olahraga menjadi faktor protektif yang baik.',
    },
    {
      feature: 'FCVC',
      label: 'Konsumsi Sayur',
      value: `Skor ${p.habits.fcvc}/3`,
      shap_value: p.habits.fcvc <= 1 ? 0.14 : -0.12,
      impact: p.habits.fcvc <= 1 ? 'risk_up' : 'risk_down',
      category: 'Pola Makan',
      description:
        p.habits.fcvc <= 1
          ? 'Asupan sayur dan serat harian masih kurang.'
          : 'Asupan sayur harian membantu mengontrol asupan kalori.',
    },
    {
      feature: 'TUE',
      label: 'Screen Time',
      value: p.habits.tue === 2 ? '> 5 jam/hari' : p.habits.tue === 1 ? '3–5 jam/hari' : '≤ 2 jam/hari',
      shap_value: p.habits.tue === 2 ? 0.11 : -0.07,
      impact: p.habits.tue === 2 ? 'risk_up' : 'risk_down',
      category: 'Gaya Hidup',
      description:
        p.habits.tue === 2
          ? 'Durasi layar tinggi berasosiasi dengan gaya hidup sedentari.'
          : 'Durasi penggunaan gadget harian cukup terkendali.',
    },
  ];
};

const buildRecommendations = (riskLevel) => {
  if (riskLevel === 'Critical' || riskLevel === 'High') {
    return [
      'Konsultasikan rencana defisit kalori terukur dengan dokter atau ahli gizi klinis.',
      'Tingkatkan aktivitas fisik bertahap menuju minimal 150 menit olahraga intensitas sedang per minggu.',
      'Kurangi makanan tinggi kalori/gorengan (FAVC) dan ganti camilan dengan buah/sayur berserat tinggi.',
      'Penuhi kebutuhan hidrasi minimal 2,0–2,5 liter air putih per hari.',
    ];
  }
  if (riskLevel === 'Moderate') {
    return [
      'Pertahankan pola makan 3 kali sehari dengan porsi seimbang dan kurangi ngemil di luar jam makan.',
      'Targetkan olahraga rutin minimal 3 kali seminggu serta kurangi waktu duduk/layar berlebih.',
      'Lanjutkan pencatatan log harian 14 hari untuk memantau tren berat badan.',
    ];
  }
  return [
    'Pertahankan pola makan bergizi seimbang dengan asupan sayur dan air putih yang cukup.',
    'Jaga konsistensi aktivitas fisik mingguan untuk mempertahankan metabolisme optimal.',
  ];
};

async function main() {
  const conn = await mysql.createConnection(DB_CONFIG);
  const today = new Date();
  const userPasswordHash = await bcrypt.hash('password123', 10);
  const adminPasswordHash = await bcrypt.hash('admin123', 10);

  try {
    // 1. Pastikan semua database & tabel minimal tersedia (jika service sudah pernah dijalankan)
    for (const db of ['auth_db', 'user_db', 'assessment_db', 'admin_db', 'audit_db']) {
      await conn.query(`CREATE DATABASE IF NOT EXISTS \`${db}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
    }

    // Pastikan admin klinis demo ada di auth_db.admins
    await conn.query(
      `INSERT IGNORE INTO auth_db.admins (name, email, password, role, is_active)
       VALUES (?, ?, ?, 'super_admin', TRUE), (?, ?, ?, 'admin', TRUE)`,
      [
        'Super Administrator',
        'superadmin@obsense.com',
        adminPasswordHash,
        'dr. Sinta Wulandari, Sp.GK',
        'dokter@obsense.com',
        adminPasswordHash,
      ]
    );

    const [adminRows] = await conn.query(
      `SELECT id, name, email FROM auth_db.admins WHERE email IN ('dokter@obsense.com', 'superadmin@obsense.com') ORDER BY role ASC`
    );
    const clinicalAdmin = adminRows.find((a) => a.email === 'dokter@obsense.com') || adminRows[0];

    // Bersihkan data demo sebelumnya (khusus email *@demo.obsense.id) agar aman dijalankan ulang
    const [existingDemoUsers] = await conn.query(
      `SELECT id FROM auth_db.users WHERE email LIKE '%@demo.obsense.id'`
    );
    if (existingDemoUsers.length > 0) {
      const ids = existingDemoUsers.map((r) => r.id);
      const placeholders = ids.map(() => '?').join(',');
      await conn.query(`DELETE FROM assessment_db.assessments WHERE user_id IN (${placeholders})`, ids);
      await conn.query(`DELETE FROM assessment_db.daily_logs WHERE user_id IN (${placeholders})`, ids);
      await conn.query(`DELETE FROM assessment_db.assessment_cycles WHERE user_id IN (${placeholders})`, ids);
      await conn.query(`DELETE FROM admin_db.admin_evaluations WHERE user_id IN (${placeholders})`, ids.map(String));
      await conn.query(`DELETE FROM user_db.users WHERE id IN (${placeholders})`, ids);
      await conn.query(`DELETE FROM auth_db.users WHERE id IN (${placeholders})`, ids);
    }

    let createdAssessments = 0;
    let createdLogs = 0;
    let createdEvaluations = 0;

    for (const p of PATIENTS) {
      // 2. Insert ke auth_db.users
      const [authRes] = await conn.query(
        `INSERT INTO auth_db.users (name, email, password, role) VALUES (?, ?, ?, 'user')`,
        [p.name, p.email, userPasswordHash]
      );
      const userId = authRes.insertId;

      // 3. Insert ke user_db.users dengan ID yang SAMA
      await conn.query(
        `INSERT INTO user_db.users
         (id, name, email, phone, gender, birth_date, age, height, weight, address, family_history_with_overweight, smoke, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
        [
          userId,
          p.name,
          p.email,
          p.phone,
          p.gender,
          p.birth_date,
          p.age,
          p.height,
          p.weight,
          p.address,
          p.family_history ? 1 : 0,
          p.smoke ? 1 : 0,
        ]
      );

      // 4. Insert siklus 14-hari ke assessment_db.assessment_cycles
      const startDate = addDays(today, -p.daysAgo - p.daysLogged);
      const endDate = addDays(startDate, 13);
      const completionRate = Number(((p.daysLogged / 14) * 100).toFixed(2));
      const aggregated = {
        faf_mean: p.habits.faf,
        tue_mean: p.habits.tue,
        fcvc_mode: p.habits.fcvc,
        ncp_mean: p.habits.ncp,
        favc_ratio: p.habits.favc ? 1 : 0,
        ch2o_mean: p.habits.ch2o,
        caec_mode: p.habits.caec,
        scc_ratio: p.habits.scc ? 1 : 0,
        calc_mode: p.habits.calc,
        mtrans_mode: p.habits.mtrans,
        days_logged: p.daysLogged,
      };

      const [cycleRes] = await conn.query(
        `INSERT INTO assessment_db.assessment_cycles
         (user_id, cycle_number, start_date, end_date, status, completion_rate, aggregated_features)
         VALUES (?, 1, ?, ?, ?, ?, ?)`,
        [userId, formatDate(startDate), formatDate(endDate), p.cycleStatus, completionRate, JSON.stringify(aggregated)]
      );
      const cycleId = cycleRes.insertId;

      // 5. Insert daily_logs (minimal 5 hari representatif per siklus agar tabel rapi & cepat)
      const sampleDays = Math.min(p.daysLogged, 5);
      for (let d = 0; d < sampleDays; d++) {
        const logDate = formatDate(addDays(startDate, d));
        await conn.query(
          `INSERT INTO assessment_db.daily_logs
           (cycle_id, user_id, log_date, day_number, faf, tue, fcvc, ncp, favc, ch2o, caec, scc, calc, mtrans, notes)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            cycleId,
            userId,
            logDate,
            d + 1,
            p.habits.faf,
            p.habits.tue,
            p.habits.fcvc,
            p.habits.ncp,
            p.habits.favc ? 1 : 0,
            p.habits.ch2o,
            p.habits.caec,
            p.habits.scc ? 1 : 0,
            p.habits.calc,
            p.habits.mtrans,
            `Pemantauan hari ke-${d + 1} — data demo presentasi`,
          ]
        );
        createdLogs += 1;
      }

      // 6. Insert assessment (tersebar lintas minggu & bulan untuk TrendLineChart)
      const hMeters = p.height / 100;
      const bmi = Number((p.weight / (hMeters * hMeters)).toFixed(2));
      const assessmentDate = formatDate(addDays(today, -p.daysAgo));
      const lifestylePrediction = {
        obesity_class: p.lifestyle_class,
        risk_level: p.lifestyle_risk,
        probability_scores: buildProbabilities(p.lifestyle_class),
      };

      const [assessRes] = await conn.query(
        `INSERT INTO assessment_db.assessments
         (cycle_id, user_id, bmi, obesity_class, probability_scores, risk_level, recommendations, lifestyle_prediction, shap_factors, model_version, assessment_date)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'rf-tuned-v1.2', ?)`,
        [
          cycleId,
          userId,
          bmi,
          p.obesity_class,
          JSON.stringify(buildProbabilities(p.obesity_class)),
          p.risk_level,
          JSON.stringify(buildRecommendations(p.risk_level)),
          JSON.stringify(lifestylePrediction),
          JSON.stringify(buildShapFactors(p)),
          assessmentDate,
        ]
      );
      const assessmentId = assessRes.insertId;
      createdAssessments += 1;

      // 7. Insert evaluasi klinis dokter untuk pasien High & Critical
      if (p.risk_level === 'High' || p.risk_level === 'Critical') {
        await conn.query(
          `INSERT INTO admin_db.admin_evaluations
           (assessment_id, user_id, admin_id, admin_name, evaluation_notes, clinical_recommendation, adjusted_risk_level, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
          [
            String(assessmentId),
            String(userId),
            String(clinicalAdmin.id),
            clinicalAdmin.name,
            `Hasil asesmen menunjukkan BMI ${bmi} kg/m² (${p.obesity_class.replace(/_/g, ' ')}). Faktor gaya hidup dominan: aktivitas fisik rendah dan asupan tinggi kalori.`,
            p.risk_level === 'Critical'
              ? 'Rujukan konsultasi gizi klinis segera, program defisit kalori 500 kkal/hari, jalan kaki 30 menit/hari bertahap, serta evaluasi ulang dalam 14 hari.'
              : 'Atur pola makan terstruktur 3x sehari, kurangi makanan cepat saji (FAVC), tingkatkan sayur & air putih ≥ 2L/hari, dan olahraga 3x/minggu.',
            p.risk_level,
          ]
        );
        createdEvaluations += 1;
      }
    }

    // 8. Seed beberapa audit logs realistis di audit_db.audit_logs
    const sampleAudits = [
      ['LOGIN', 'Admin', String(clinicalAdmin.id), { role: 'admin', status: 'SUCCESS' }],
      ['EVALUATE', 'Assessment', '14', { patient: 'Dimas Prasetyo', adjusted_risk_level: 'Critical' }],
      ['EVALUATE', 'Assessment', '15', { patient: 'Lestari Handayani', adjusted_risk_level: 'Critical' }],
      ['UPDATE_CONFIG', 'SystemConfig', 'WHO_THRESHOLDS', { note: 'Verifikasi standar ambang batas WHO' }],
      ['EXPORT_DATA', 'Analytics', 'SUMMARY', { format: 'CSV', record_count: 15 }],
    ];

    for (const [action, entityType, entityId, details] of sampleAudits) {
      await conn.query(
        `INSERT INTO audit_db.audit_logs (admin_id, admin_name, admin_email, action, entity_type, entity_id, details, ip_address)
         VALUES (?, ?, ?, ?, ?, ?, ?, '127.0.0.1')`,
        [clinicalAdmin.id, clinicalAdmin.name, clinicalAdmin.email, action, entityType, entityId, JSON.stringify(details)]
      );
    }

    console.log('✅ Seed demo presentasi berhasil!');
    console.log(`   - Pasien (auth_db & user_db) : ${PATIENTS.length} pasien (password: password123)`);
    console.log(`   - Siklus 14-hari             : ${PATIENTS.length} siklus`);
    console.log(`   - Log harian                 : ${createdLogs} log`);
    console.log(`   - Hasil asesmen + SHAP       : ${createdAssessments} asesmen`);
    console.log(`   - Evaluasi klinis dokter     : ${createdEvaluations} evaluasi`);
    console.log(`   - Audit logs                 : ${sampleAudits.length} log`);
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error('❌ Gagal menjalankan seeder:', err.message);
  process.exit(1);
});

