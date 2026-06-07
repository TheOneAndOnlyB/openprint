import { Router, Request, Response } from 'express';
import { getTimeoutMs, normalizeScanMode, runWithFallback } from './toolkit.js';

const router = Router();

// Maigret route
// Attempts to run Maigret locally (or via python -m) to discover
// public profiles associated with a username, email local-part, or
// phone number. The output is parsed into a small list of findings
// for the frontend to consume.

interface MaigretResultItem {
  sitename: string;
  url: string;
  tags: string[];
  ids: Record<string, unknown>;
  raw: Record<string, unknown>;
}

function normalizeMaigretTarget(query: string, type: string): string {
  const trimmed = query.trim();

  if (type === 'email' && trimmed.includes('@')) {
    const localPart = trimmed.split('@')[0] || trimmed;
    return localPart.replace(/[^a-zA-Z0-9._-]/g, '');
  }

  if (type === 'phone') {
    return trimmed.replace(/[^0-9]/g, '');
  }

  return trimmed.replace(/[^a-zA-Z0-9._-]/g, '');
}

function parseMaigretOutput(stdout: string): MaigretResultItem[] {
  const findings: MaigretResultItem[] = [];
  const lines = stdout.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);

  for (const line of lines) {
    try {
      const parsed = JSON.parse(line) as Record<string, unknown>;
      const status = parsed.status as Record<string, unknown> | undefined;

      findings.push({
        sitename: String(parsed.sitename ?? parsed.site_name ?? parsed.site ?? parsed.name ?? 'Maigret'),
        url: String(parsed.url_user ?? parsed.url ?? parsed.site_url_user ?? ''),
        tags: Array.isArray(status?.tags) ? (status?.tags as string[]) : Array.isArray(parsed.tags) ? (parsed.tags as string[]) : [],
        ids: (parsed.ids as Record<string, unknown>) ?? (status?.ids as Record<string, unknown>) ?? {},
        raw: parsed,
      });
    } catch {
      // Ignore non-JSON lines and keep the scan resilient.
    }
  }

  return findings;
}

// GET /api/maigret
router.get('/', async (req: Request, res: Response) => {
  try {
    const query = req.query.query as string;
    const type = (req.query.type as string) || 'name';
    const mode = normalizeScanMode(req.query.mode);

    if (!query || query.trim().length === 0) {
      return res.status(400).json({ error: 'Query parameter is required' });
    }

    const target = normalizeMaigretTarget(query, type);
    if (!target) {
      return res.status(400).json({ error: 'Maigret target could not be normalized from the provided input' });
    }

    const timeoutMs = getTimeoutMs(mode, 45000, 300000);
    const candidates = [
      {
        command: 'maigret',
        args: [target, '--json', 'ndjson', ...(mode === 'slow' ? ['-a'] : [])],
      },
      {
        command: 'python3',
        args: ['-m', 'maigret', target, '--json', 'ndjson', ...(mode === 'slow' ? ['-a'] : [])],
      },
      {
        command: 'python',
        args: ['-m', 'maigret', target, '--json', 'ndjson', ...(mode === 'slow' ? ['-a'] : [])],
      },
    ];

    const result = await runWithFallback(candidates, timeoutMs);
    const findings = parseMaigretOutput(result.stdout);
    const stderr = result.stderr.trim();

    return res.json({
      results: findings,
      count: findings.length,
      found: findings.length > 0,
      timedOut: result.timedOut,
      stderr: stderr || null,
      mode,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return res.json({
      results: [],
      count: 0,
      found: false,
      timedOut: false,
      stderr: message,
      mode,
      unavailable: true,
      hint: 'Install Maigret with: pip install maigret (or use Docker image)'
    });
  }
});
export default router;
