import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiRequest } from '../src/utils/api';
import { validateSession } from '../src/utils/authStorage';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

const mockedStorage = AsyncStorage as jest.Mocked<typeof AsyncStorage>;

describe('API & Session Utilities', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (globalThis as any).fetch = jest.fn();
  });

  test('validateSession mengembalikan false jika tidak ada token tersimpan', async () => {
    mockedStorage.getItem.mockResolvedValueOnce(null);

    const valid = await validateSession();
    expect(valid).toBe(false);
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  test('validateSession mengembalikan true dan memperbarui cache saat /auth/me sukses', async () => {
    mockedStorage.getItem.mockResolvedValueOnce('valid-jwt-token');
    (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        user: { id: 1, name: 'Budi', email: 'budi@test.com', role: 'user' },
      }),
    });

    const valid = await validateSession();
    expect(valid).toBe(true);
    expect(mockedStorage.setItem).toHaveBeenCalledWith(
      '@user_profile',
      expect.stringContaining('budi@test.com')
    );
  });

  test('validateSession menghapus token & cache saat server merespons 401', async () => {
    mockedStorage.getItem.mockResolvedValueOnce('expired-jwt-token');
    (globalThis.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({ message: 'Token kedaluwarsa' }),
    });

    const valid = await validateSession();
    expect(valid).toBe(false);
    expect(mockedStorage.removeItem).toHaveBeenCalledWith('@auth_token');
    expect(mockedStorage.removeItem).toHaveBeenCalledWith('@user_profile');
  });

  test('apiRequest mengembalikan pesan timeout yang ramah saat AbortError', async () => {
    const abortError = new Error('Aborted');
    abortError.name = 'AbortError';
    (globalThis.fetch as jest.Mock).mockRejectedValueOnce(abortError);

    const res = await apiRequest('/auth/me');
    expect(res.success).toBe(false);
    expect(res.error).toMatch(/timeout/i);
  });
});
