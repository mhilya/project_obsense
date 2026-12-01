import api from './api';
import { cachedFetch, invalidateCache } from '../utils/requestCache';

export const predictionService = {
  getMetadata() {
    return cachedFetch(
      'ml:metadata',
      async () => {
        const response = await api.get('/predict/metadata');
        return response.data.data;
      },
      60000
    );
  },

  checkStatus() {
    return cachedFetch(
      'ml:status',
      async () => {
        try {
          const meta = await this.getMetadata();
          return {
            checked: true,
            online: true,
            accuracy: meta?.models?.scenario_a_full?.metrics?.test_accuracy ?? null,
          };
        } catch {
          return {
            checked: true,
            online: false,
            accuracy: null,
          };
        }
      },
      60000
    );
  },

  async predictDirect(payload) {
    const response = await api.post('/predict', payload);
    return response.data.data;
  },

  async predictFromCycle(payload) {
    const response = await api.post('/assessments/predict', payload, { timeout: 30000 });
    invalidateCache('dashboard:');
    return response.data;
  },
};

export default predictionService;
