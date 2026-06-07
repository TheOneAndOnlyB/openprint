import { Router, Request, Response } from 'express';

const router = Router();

// Breaches route
// Proxies simple calls to breach/leak services and normalizes the
// responses so the frontend can display a consistent list of
// breach-related findings. Keep this file focused on request/response
// shaping — the heavy lifting is performed by the upstream services.

interface BreachDirectoryItem {
  source?: string;
  password_hint?: string;
  sha1?: string;
  hash?: string;
}

interface BreachDirectoryResponse {
  result?: BreachDirectoryItem[];
}

interface LeakCheckResponse {
  success?: boolean;
  found?: number;
  sources?: string[];
}

function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// GET /api/breaches
router.get('/', async (req: Request, res: Response) => {
  try {
    const email = req.query.email as string;

    if (!email || !isValidEmail(email)) {
      return res.status(400).json({ error: 'Invalid or missing email' });
    }

    const rapidApiKey = process.env.RAPIDAPI_KEY;
    if (!rapidApiKey) {
      return res.status(503).json({ error: 'RapidAPI key not configured' });
    }

    const breachDirectoryUrl = `https://breachdirectory.p.rapidapi.com/?func=auto&term=${encodeURIComponent(email)}`;
    const leakCheckUrl = `https://leakcheck.io/api/public?check=${encodeURIComponent(email)}`;

    const [breachDirectoryResponse, leakCheckResponse] = await Promise.all([
      fetch(breachDirectoryUrl, {
        headers: {
          'X-RapidAPI-Key': rapidApiKey,
          'X-RapidAPI-Host': 'breachdirectory.p.rapidapi.com',
        },
      }),
      fetch(leakCheckUrl),
    ]);

    if (breachDirectoryResponse.status === 403) {
      return res.status(401).json({ error: 'Invalid RapidAPI key' });
    }

    if (breachDirectoryResponse.status === 429) {
      return res.status(429).json({ error: 'Rate limit reached — try again later' });
    }

    if (!breachDirectoryResponse.ok) {
      return res.status(500).json({ error: `BreachDirectory request failed with status ${breachDirectoryResponse.status}` });
    }

    if (!leakCheckResponse.ok) {
      return res.status(500).json({ error: `LeakCheck request failed with status ${leakCheckResponse.status}` });
    }

    const breachDirectoryData: BreachDirectoryResponse = await breachDirectoryResponse.json();
    const leakCheckData: LeakCheckResponse = await leakCheckResponse.json();

    const breaches = (breachDirectoryData.result || []).map((item) => ({
      source: item.source || '',
      password_hint: item.password_hint || '',
      sha1: item.sha1 || '',
      hash: item.hash || '',
    }));

    const leakSources = leakCheckData.sources || [];
    const count = breaches.length + leakSources.length;

    return res.json({
      breaches,
      leakSources,
      found: count > 0,
      count,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return res.status(500).json({ error: message });
  }
});

export default router;
