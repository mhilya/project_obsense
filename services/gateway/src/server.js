const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { createProxyMiddleware } = require('http-proxy-middleware');
const {
  buildCorsOptions,
  securityHeaders,
  createRateLimiter,
  getAllowedOrigins,
} = require('./middleware/security');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Sembunyikan header X-Powered-By: Express
app.disable('x-powered-by');
app.set('trust proxy', 1);

// Security headers & CORS whitelist
app.use(securityHeaders);
app.use(cors(buildCorsOptions()));

// Rate limiter ketat untuk endpoint autentikasi & OTP (anti brute-force)
const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.AUTH_RATE_LIMIT_MAX || 20),
  message: 'Terlalu banyak percobaan autentikasi/OTP. Silakan coba lagi dalam beberapa menit.',
});

// Rate limiter umum untuk seluruh endpoint /api
const apiLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.API_RATE_LIMIT_MAX || 300),
  message: 'Batas permintaan API tercapai. Silakan tunggu sebentar sebelum mencoba lagi.',
});

app.use('/api/auth/login', authLimiter);
app.use('/api/auth/admin/login', authLimiter);
app.use('/api/auth/forgot-password', authLimiter);
app.use('/api', apiLimiter);

// Tabel routing: prefix path -> service tujuan.
const routes = [
  { path: '/api/auth', target: process.env.AUTH_SERVICE_URL || 'http://localhost:4001' },
  { path: '/api/users', target: process.env.USER_SERVICE_URL || 'http://localhost:4002' },
  { path: '/api/cycles', target: process.env.ASSESSMENT_SERVICE_URL || 'http://localhost:4003' },
  { path: '/api/assessments', target: process.env.ASSESSMENT_SERVICE_URL || 'http://localhost:4003' },
  { path: '/api/evaluations', target: process.env.ADMIN_SERVICE_URL || 'http://localhost:4005' },
  { path: '/api/configurations', target: process.env.ADMIN_SERVICE_URL || 'http://localhost:4005' },
  { path: '/api/audit', target: process.env.AUDIT_SERVICE_URL || 'http://localhost:4006' },
  { path: '/api/predict', target: process.env.PREDICTION_SERVICE_URL || 'http://localhost:5001' },
];

// Catatan: jangan pakai express.json() di gateway agar body diteruskan apa adanya.
routes.forEach(({ path, target }) => {
  app.use(
    createProxyMiddleware({
      pathFilter: path,
      target,
      changeOrigin: true,
      on: {
        error: (err, req, res) => {
          res.status(502).json({ message: `Service tidak tersedia (${path}).`, detail: err.message });
        },
      },
    })
  );
});

app.get('/health', (req, res) =>
  res.json({
    service: 'gateway',
    status: 'OK',
    routes: routes.map((r) => r.path),
    security: {
      cors_allowed_origins: getAllowedOrigins(),
      rate_limiting: true,
      security_headers: true,
    },
  })
);

// Tangani error CORS / middleware lainnya dengan respons JSON rapi
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.statusCode || 500;
  return res.status(status).json({ message: err.message || 'Terjadi kesalahan pada gateway.' });
});

if (require.main === module) {
  app.listen(PORT, () => console.log(`🚪 gateway running on http://localhost:${PORT}`));
}

module.exports = app;
