import { OBESITY_CLASSES } from '../mock/mockData';
import { cachedFetch } from '../utils/requestCache';
import userService from './userService';
import cycleService from './cycleService';
import assessmentService from './assessmentService';

const buildEmptyClassCounts = () =>
  OBESITY_CLASSES.reduce((acc, c) => {
    acc[c.key] = 0;
    return acc;
  }, {});

export const EMPTY_STATS = {
  totalUsers: 0,
  avgBmi: 0,
  classCounts: buildEmptyClassCounts(),
  highRiskCount: 0,
  completedCycles: 0,
  activeCycles: 0,
  completionRate: 0,
  topCriticalUser: null,
  trendWeekly: [],
  trendMonthly: [],
};

const RISK_RANK = { Critical: 2, High: 1 };

const normalizeRiskKey = (riskLevel) => {
  switch ((riskLevel || '').toLowerCase()) {
    case 'low':
      return 'low';
    case 'moderate':
      return 'moderate';
    case 'high':
      return 'high';
    case 'critical':
      return 'critical';
    default:
      return null;
  }
};

const getWeekStart = (date) => {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day; // Senin sebagai awal minggu
  d.setDate(d.getDate() + diff);
  return d;
};

const formatWeekLabel = (date) =>
  new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' }).format(date);

const formatMonthLabel = (date) =>
  new Intl.DateTimeFormat('id-ID', { month: 'short', year: '2-digit' }).format(date);

const buildRiskTrend = (records, granularity) => {
  const buckets = new Map();

  records.forEach((rec) => {
    const rawDate = rec.assessment_date || rec.created_at;
    const riskKey = normalizeRiskKey(rec.risk_level);
    if (!rawDate || !riskKey) return;

    const date = new Date(rawDate);
    if (Number.isNaN(date.getTime())) return;

    let bucketKey;
    let bucketDate;
    let label;

    if (granularity === 'monthly') {
      bucketDate = new Date(date.getFullYear(), date.getMonth(), 1);
      bucketKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      label = formatMonthLabel(bucketDate);
    } else {
      bucketDate = getWeekStart(date);
      bucketKey = `${bucketDate.getFullYear()}-${String(bucketDate.getMonth() + 1).padStart(2, '0')}-${String(bucketDate.getDate()).padStart(2, '0')}`;
      label = formatWeekLabel(bucketDate);
    }

    if (!buckets.has(bucketKey)) {
      buckets.set(bucketKey, {
        sortTime: bucketDate.getTime(),
        period: label,
        low: 0,
        moderate: 0,
        high: 0,
        critical: 0,
      });
    }

    buckets.get(bucketKey)[riskKey] += 1;
  });

  return Array.from(buckets.values())
    .sort((a, b) => a.sortTime - b.sortTime)
    .slice(-6)
    .map(({ sortTime, ...rest }) => rest);
};

export const dashboardService = {
  getStats({ force = false } = {}) {
    const loader = async () => {
      const [rawUsers, assessments, cycles] = await Promise.all([
        userService.getUsers(),
        assessmentService.getAssessments().catch(() => []),
        cycleService.getCycles().catch(() => []),
      ]);

      const latestByUser = {};
      assessments.forEach((a) => {
        if (!latestByUser[a.user_id]) {
          latestByUser[a.user_id] = a;
        }
      });

      const users = rawUsers.map((u) => {
        const latest = latestByUser[u.id];
        if (!latest) return u;
        return {
          ...u,
          obesity_class: latest.obesity_class || u.obesity_class,
          risk_level: latest.risk_level || u.risk_level,
          latest_assessment_id: latest.id,
          latest_assessment_date: latest.assessment_date,
        };
      });

      const totalUsers = users.length;
      const usersWithBmi = users.filter((u) => typeof u.bmi === 'number' && !Number.isNaN(u.bmi));
      const avgBmi =
        usersWithBmi.length > 0
          ? Number((usersWithBmi.reduce((acc, u) => acc + u.bmi, 0) / usersWithBmi.length).toFixed(1))
          : 0;

      const classCounts = buildEmptyClassCounts();
      users.forEach((u) => {
        if (classCounts[u.obesity_class] !== undefined) {
          classCounts[u.obesity_class] += 1;
        }
      });

      const highRiskCount = users.filter(
        (u) => u.risk_level === 'High' || u.risk_level === 'Critical'
      ).length;

      const completedCycles = cycles.filter((c) => c.status === 'completed').length;
      const activeCycles = cycles.filter((c) => c.status === 'in_progress').length;
      const completionRate =
        cycles.length > 0 ? Math.round((completedCycles / cycles.length) * 100) : 0;

      const topCriticalUser =
        users
          .filter((u) => RISK_RANK[u.risk_level])
          .sort(
            (a, b) =>
              RISK_RANK[b.risk_level] - RISK_RANK[a.risk_level] || (b.bmi || 0) - (a.bmi || 0)
          )[0] || null;

      // Gunakan riwayat asesmen untuk tren; jika belum cukup periode, gabungkan data registrasi pasien
      const trendSource = assessments.length > 0 ? assessments : users;
      const trendWeekly = buildRiskTrend(trendSource, 'weekly');
      const trendMonthly = buildRiskTrend(trendSource, 'monthly');

      return {
        totalUsers,
        avgBmi,
        classCounts,
        highRiskCount,
        completedCycles,
        activeCycles,
        completionRate,
        topCriticalUser,
        trendWeekly,
        trendMonthly,
      };
    };

    return force ? loader() : cachedFetch('dashboard:stats', loader, 30000);
  },

  getLayoutSummary() {
    return cachedFetch(
      'dashboard:layout',
      async () => {
        const [users, cycles] = await Promise.all([
          userService.getUsersWithLatest().catch(() => []),
          cycleService.getCycles().catch(() => []),
        ]);

        const userMap = {};
        users.forEach((u) => {
          userMap[u.id] = u;
        });

        const notifications = [];

        // Notifikasi pasien berisiko kritis / tinggi (maks 3 teratas)
        users
          .filter((u) => u.risk_level === 'Critical' || u.risk_level === 'High')
          .sort(
            (a, b) =>
              (RISK_RANK[b.risk_level] || 0) - (RISK_RANK[a.risk_level] || 0) ||
              (b.bmi || 0) - (a.bmi || 0)
          )
          .slice(0, 3)
          .forEach((u) => {
            notifications.push({
              id: `risk-${u.id}`,
              type: u.risk_level === 'Critical' ? 'critical' : 'warning',
              title:
                u.risk_level === 'Critical'
                  ? `Risiko Kritis Terdeteksi (BMI ${u.bmi ?? '-'})`
                  : `Risiko Tinggi Terdeteksi (BMI ${u.bmi ?? '-'})`,
              subtitle: `Pasien: ${u.name}`,
              link: '/evaluations',
            });
          });

        // Notifikasi siklus 14 hari yang selesai (maks 2 terbaru)
        cycles
          .filter((c) => c.status === 'completed')
          .slice(0, 2)
          .forEach((c) => {
            const patientName = userMap[c.user_id]?.name || `Pasien #${c.user_id}`;
            notifications.push({
              id: `cycle-${c.id}`,
              type: 'success',
              title: 'Siklus 14 Hari Selesai',
              subtitle: `Pasien: ${patientName} (Siklus #${c.id})`,
              link: '/data-management',
            });
          });

        return {
          totalUsers: users.length,
          notifications,
        };
      },
      30000
    );
  },
};

export default dashboardService;
