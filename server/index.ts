import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import fs from 'fs';
import path from 'path';
import breachRouter from './routes/breaches.js';
import searchRouter from './routes/search.js';
import sherlockRouter from './routes/sherlock.js';
import githubRouter from './routes/github.js';
import hunterRouter from './routes/hunter.js';
import holeheRouter from './routes/holehe.js';
import harvesterRouter from './routes/harvester.js';
import maigretRouter from './routes/maigret.js';
import h8mailRouter from './routes/h8mail.js';
import phoneinfogaRouter from './routes/phoneinfoga.js';

// Server entrypoint for the OpenPrint API
// This file wires up middleware, applies basic rate-limiting, and
// mounts the various thin proxy routes that call out to OSINT tools
// and third-party APIs. Keep this file minimal — the route handlers
// live under `server/routes` and contain the source-specific logic.
//
// The console messages are intentionally plain-language to make
// setup easier for operators running the server locally.
//
// ============================================
// Environment Validation
// ============================================
const requiredKeys = ['RAPIDAPI_KEY', 'SERP_API_KEY', 'GITHUB_TOKEN', 'HUNTER_API_KEY'] as const;

function validateEnvironment() {
  const missingKeys: string[] = [];

  for (const key of requiredKeys) {
    if (!process.env[key]) {
      missingKeys.push(key);
    }
  }

  if (missingKeys.length > 0) {
    console.warn('\n⚠️  WARNING: Missing required environment variables:');
    missingKeys.forEach((key) => console.warn(`   - ${key}`));
    console.warn('\n   Some features may not work. Set these in your .env file or hosting platform.\n');
  } else {
    console.log('✓ All required API keys are configured.');
  }
}

validateEnvironment();

const app = express();
const PORT = Number(process.env.PORT ?? 4000);
const allowedOrigins = (process.env.CLIENT_ORIGIN ?? '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

// Middleware
app.use(cors({ origin: allowedOrigins.length > 0 ? allowedOrigins : true }));
app.use(express.json());

// Rate Limiting (basic protection against abuse)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,                 // Limit each IP to 100 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many requests from this IP, please try again later.',
  },
});

app.use('/api/', apiLimiter);

// Routes
app.use('/api/breaches', breachRouter);
app.use('/api/search', searchRouter);
app.use('/api/sherlock', sherlockRouter);
app.use('/api/github', githubRouter);
app.use('/api/hunter', hunterRouter);
app.use('/api/holehe', holeheRouter);
app.use('/api/harvester', harvesterRouter);
app.use('/api/maigret', maigretRouter);
app.use('/api/h8mail', h8mailRouter);
app.use('/api/phoneinfoga', phoneinfogaRouter);

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'OpenPrint API' });
});

const clientDistPath = path.resolve(process.cwd(), 'dist');
const clientIndexPath = path.join(clientDistPath, 'index.html');

if (fs.existsSync(clientIndexPath)) {
  app.use(express.static(clientDistPath));

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      next();
      return;
    }

    res.sendFile(clientIndexPath);
  });
}

// Start server
app.listen(PORT, () => {
  console.log(`OpenPrint API server running on http://localhost:${PORT}`);
});
