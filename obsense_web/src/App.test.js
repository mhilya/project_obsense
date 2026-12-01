import { render, screen } from '@testing-library/react';
import TrendLineChart from './components/charts/TrendLineChart';
import DonutChart from './components/charts/DonutChart';
import ErrorBoundary from './components/common/ErrorBoundary';
import { cachedFetch, invalidateCache } from './utils/requestCache';

describe('OBSENSE Web Core Charts & Infrastructure', () => {
  test('TrendLineChart menampilkan pesan kosong saat data belum cukup', () => {
    render(<TrendLineChart weeklyData={[]} monthlyData={[]} />);
    expect(screen.getByText(/Belum ada data tren risiko/i)).toBeInTheDocument();
  });

  test('TrendLineChart merender grafik saat tersedia minimal 2 periode', () => {
    const sampleWeekly = [
      { period: '10 Nov', low: 2, moderate: 1, high: 1, critical: 0 },
      { period: '17 Nov', low: 3, moderate: 2, high: 1, critical: 1 },
    ];
    render(<TrendLineChart weeklyData={sampleWeekly} monthlyData={[]} />);
    expect(screen.getByText('10 Nov')).toBeInTheDocument();
    expect(screen.getByText('17 Nov')).toBeInTheDocument();
    expect(screen.getByText(/Risiko Rendah/i)).toBeInTheDocument();
  });

  test('DonutChart dapat dirender dengan data kelas kosong tanpa error', () => {
    render(<DonutChart classCounts={{}} />);
    expect(screen.getByText(/Total Pasien/i)).toBeInTheDocument();
  });

  test('cachedFetch menduplikasi dan meng-cache request dalam TTL', async () => {
    invalidateCache();
    const fetcher = jest.fn().mockResolvedValue({ ok: true });
    const [a, b] = await Promise.all([
      cachedFetch('test:key', fetcher, 10000),
      cachedFetch('test:key', fetcher, 10000),
    ]);
    expect(a).toEqual({ ok: true });
    expect(b).toEqual({ ok: true });
    expect(fetcher).toHaveBeenCalledTimes(1);

    invalidateCache('test:');
    await cachedFetch('test:key', fetcher, 10000);
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  test('ErrorBoundary menangkap error render dan menampilkan fallback UI', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const Broken = () => {
      throw new Error('Boom');
    };
    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>
    );
    expect(screen.getByText(/Terjadi Kesalahan Tampilan/i)).toBeInTheDocument();
    spy.mockRestore();
  });
});
