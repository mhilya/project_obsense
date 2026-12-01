import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import auditService from '../services/auditService';
import dashboardService, { EMPTY_STATS } from '../services/dashboardService';
import predictionService from '../services/predictionService';
import { apiErrorMessage } from '../services/userService';
import DonutChart from '../components/charts/DonutChart';
import TrendLineChart from '../components/charts/TrendLineChart';
import {
  Users,
  Scale,
  AlertTriangle,
  CheckCircle2,
  Database,
  BarChart3,
  ClipboardCheck,
  Settings,
  ArrowRight,
  TrendingUp,
  Activity,
  Calendar,
  RefreshCw
} from 'lucide-react';

export const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(EMPTY_STATS);
  const [recentLogs, setRecentLogs] = useState([]);
  const [mlStatus, setMlStatus] = useState({ checked: false, online: false, accuracy: null });
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');

    const [statsRes, logsRes, mlRes] = await Promise.allSettled([
      dashboardService.getStats(),
      auditService.getAuditLogs({ limit: 4 }),
      predictionService.checkStatus(),
    ]);

    if (statsRes.status === 'fulfilled') {
      setStats(statsRes.value);
    } else {
      setLoadError(apiErrorMessage(statsRes.reason));
    }

    if (logsRes.status === 'fulfilled') {
      setRecentLogs(logsRes.value);
    }

    if (mlRes.status === 'fulfilled') {
      setMlStatus(mlRes.value);
    }

    setIsLoading(false);
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Time-based greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 11) return 'Selamat Pagi';
    if (hour < 15) return 'Selamat Siang';
    if (hour < 18) return 'Selamat Sore';
    return 'Selamat Malam';
  };

  const todayStr = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date());

  const bmiCategory =
    stats.avgBmi <= 0
      ? 'Belum ada data'
      : stats.avgBmi < 18.5
        ? 'Underweight'
        : stats.avgBmi < 25
          ? 'Kategori Normal'
          : stats.avgBmi < 30
            ? 'Kategori Overweight'
            : 'Kategori Obesitas';

  const statCards = [
    {
      title: 'Total Pasien Terdaftar',
      value: stats.totalUsers,
      meta: 'Pasien Aktif',
      change: stats.totalUsers > 0 ? `${stats.totalUsers} pasien aktif` : 'Belum ada pasien',
      icon: Users,
      color: '#3b82f6',
      progress: stats.totalUsers > 0 ? Math.min(100, stats.totalUsers * 10) : 0,
      link: '/users'
    },
    {
      title: 'Rata-rata BMI Populasi',
      value: `${stats.avgBmi}`,
      unit: 'kg/m²',
      meta: bmiCategory,
      change: 'Normal: 18.5 - 24.9',
      icon: Scale,
      color: '#f59e0b',
      progress: stats.avgBmi > 0 ? Math.min(100, Math.round((stats.avgBmi / 40) * 100)) : 0,
      link: '/analytics'
    },
    {
      title: 'Kasus Risiko Tinggi',
      value: stats.highRiskCount,
      meta: 'Tipe Obesitas I, II & III',
      change: stats.highRiskCount > 0 ? 'Perlu intervensi gizi' : 'Tidak ada kasus',
      icon: AlertTriangle,
      color: '#ef4444',
      progress: stats.totalUsers > 0 ? Math.round((stats.highRiskCount / stats.totalUsers) * 100) : 0,
      link: '/users'
    },
    {
      title: 'Siklus 14-Hari Selesai',
      value: `${stats.completionRate}%`,
      meta: `${stats.completedCycles} Siklus Selesai`,
      change: 'Target compliance >80%',
      icon: CheckCircle2,
      color: '#10b981',
      progress: stats.completionRate,
      link: '/data-management'
    }
  ];

  const quickModules = [
    {
      name: 'Manajemen User',
      desc: `${stats.totalUsers} Pasien terdaftar • Antropometri`,
      path: '/users',
      icon: Users,
      color: '#3b82f6'
    },
    {
      name: 'Data Harian & FFQ',
      desc: 'Log 14-hari • Agregasi Mean & Rasio',
      path: '/data-management',
      icon: Database,
      color: '#10b981'
    },
    {
      name: 'Laporan & Korelasi',
      desc: 'Analisis FAF, TUE • Random Forest Weights',
      path: '/analytics',
      icon: BarChart3,
      color: '#8b5cf6'
    },
    {
      name: 'Evaluasi Manual Klinis',
      desc: 'Append-Only • Rekomendasi Dokter',
      path: '/evaluations',
      icon: ClipboardCheck,
      color: '#f59e0b'
    },
    {
      name: 'Konfigurasi Sistem',
      desc: 'Threshold WHO • Mapping Variabel',
      path: '/configurations',
      icon: Settings,
      color: '#64748b'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Top Header with greeting & Date badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {getGreeting()}, {user?.name ? user.name : 'Administrator'}
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Ringkasan pemantauan antropometri, distribusi 7 kelas obesitas, dan telaah klinis terintegrasi.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            <Calendar size={14} className="text-slate-400" />
            <span>{todayStr}</span>
          </div>
          <div
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold ${
              !mlStatus.checked
                ? 'border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
                : mlStatus.online
                  ? 'border-emerald-500/20 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-400'
                  : 'border-rose-500/20 bg-rose-50 text-rose-600 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-400'
            }`}
          >
            <Activity size={14} className={mlStatus.online ? 'animate-pulse' : ''} />
            <span>
              {!mlStatus.checked
                ? 'Memeriksa ML Engine...'
                : mlStatus.online
                  ? `Random Forest Engine Online${mlStatus.accuracy ? ` (${mlStatus.accuracy}%)` : ''}`
                  : 'ML Engine Offline'}
            </span>
          </div>
        </div>
      </div>

      {/* Error Banner with Retry */}
      {loadError && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-rose-500/30 bg-rose-50 p-4 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-300">
          <div className="flex items-center gap-2.5">
            <AlertTriangle size={18} className="shrink-0 text-rose-500" />
            <span>
              <strong>Gagal memuat data dashboard:</strong> {loadError}
            </span>
          </div>
          <button
            type="button"
            onClick={loadDashboard}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-500 shrink-0"
          >
            <RefreshCw size={13} />
            <span>Coba Lagi</span>
          </button>
        </div>
      )}

      {/* Critical Alert Banner */}
      {stats.topCriticalUser && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-50/90 p-4 sm:p-5 shadow-sm dark:border-amber-500/25 dark:bg-amber-950/30 transition-all">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5">
                <AlertTriangle size={20} />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-amber-950 dark:text-amber-200">
                  Perhatian Medis: Kasus Risiko {stats.topCriticalUser.risk_level === 'Critical' ? 'Kritis' : 'Tinggi'} Terdeteksi
                </h4>
                <p className="text-xs text-amber-800/90 dark:text-amber-300/80 leading-relaxed">
                  Pasien <strong>{stats.topCriticalUser.name}{stats.topCriticalUser.age ? ` (${stats.topCriticalUser.age} Thn)` : ''}</strong> terdeteksi memiliki BMI <strong>{stats.topCriticalUser.bmi ?? '-'} kg/m²</strong> ({(stats.topCriticalUser.obesity_class || 'Obesitas').replace(/_/g, ' ')}). Disarankan verifikasi evaluasi klinis.
                </p>
              </div>
            </div>
            <div className="flex justify-start md:justify-end shrink-0 w-full md:w-auto pt-1 md:pt-0">
              <Link
                to="/evaluations"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-amber-600/20 transition-all hover:bg-amber-700 active:scale-[0.98]"
              >
                <span>Tinjau Pasien Sekarang</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* 4 Interactive Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <Link
              to={card.link}
              key={idx}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-blue-500 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{card.title}</span>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    {isLoading ? (
                      <div className="h-7 w-16 rounded-md bg-slate-200 dark:bg-slate-800 animate-pulse" />
                    ) : (
                      <>
                        <span className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                          {card.value}
                        </span>
                        {card.unit && (
                          <span className="text-xs font-bold text-slate-400">{card.unit}</span>
                        )}
                      </>
                    )}
                  </div>
                </div>
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-xl transition"
                  style={{
                    backgroundColor: `${card.color}15`,
                    color: card.color
                  }}
                >
                  <Icon size={22} />
                </div>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1 font-semibold" style={{ color: card.color }}>
                    <TrendingUp size={13} />
                    {card.change}
                  </span>
                  <span className="text-[11px] font-medium text-slate-400">{card.meta}</span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${card.progress}%`,
                      backgroundColor: card.color
                    }}
                  />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Main Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Donut Chart: 7 Classes */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 p-5 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Distribusi 7 Kelas Obesitas</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Klasifikasi spektrum berat badan standar UCI</p>
            </div>
            <Link
              to="/analytics"
              className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400"
            >
              <span>Detail</span>
              <ArrowRight size={13} />
            </Link>
          </div>
          <div className="p-5">
            <DonutChart classCounts={stats.classCounts} />
          </div>
        </div>

        {/* Trend Line Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 p-5 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Tren Fluktuasi Risiko Pasien</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Pergerakan populasi risiko rendah hingga kritis</p>
            </div>
            <Link
              to="/analytics"
              className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400"
            >
              <span>Proyeksi</span>
              <ArrowRight size={13} />
            </Link>
          </div>
          <div className="p-5">
            <TrendLineChart weeklyData={stats.trendWeekly} monthlyData={stats.trendMonthly} />
          </div>
        </div>
      </div>

      {/* Quick Access Modules & Audit Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Access */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Akses Cepat Modul Sistem</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Pintasan ke modul manajemen operasional</p>
          </div>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {quickModules.map((mod, i) => {
              const Icon = mod.icon;
              return (
                <Link
                  to={mod.path}
                  key={i}
                  className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 transition hover:border-blue-500 hover:bg-white dark:border-slate-800 dark:bg-slate-800/40 dark:hover:bg-slate-800"
                >
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-lg shrink-0"
                    style={{
                      backgroundColor: `${mod.color}15`,
                      color: mod.color
                    }}
                  >
                    <Icon size={18} />
                  </div>
                  <div className="overflow-hidden">
                    <span className="block text-xs font-bold text-slate-900 dark:text-white truncate">
                      {mod.name}
                    </span>
                    <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {mod.desc}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Live Audit Trail */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Audit Aktivitas Terbaru</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Catatan log aktivitas admin</p>
              </div>
              <Link to="/audit-logs" className="text-xs font-bold text-blue-600 hover:underline dark:text-blue-400">
                Semua
              </Link>
            </div>
            {isLoading ? (
              <div className="mt-4 space-y-2.5">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-12 rounded-lg bg-slate-100 dark:bg-slate-800/60 animate-pulse" />
                ))}
              </div>
            ) : recentLogs.length === 0 ? (
              <p className="mt-6 text-center text-xs text-slate-400 dark:text-slate-500">
                Belum ada catatan aktivitas admin.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {recentLogs.map((log) => (
                  <li key={log.id} className="flex items-start gap-2.5 rounded-lg bg-slate-50 p-2.5 text-xs dark:bg-slate-800/50">
                    <span
                      className={`mt-1 h-2 w-2 rounded-full shrink-0 ${
                        log.action.includes('FAIL') ? 'bg-rose-500' : 'bg-emerald-500'
                      }`}
                    />
                    <div className="flex flex-col overflow-hidden">
                      <span className="text-slate-800 dark:text-slate-200 truncate">
                        <strong>{log.admin_name}</strong> — {log.action}
                      </span>
                      <time className="text-[10px] text-slate-400 mt-0.5">{log.created_at}</time>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

