import { Router, Request, Response } from 'express';
import { getTimeoutMs, normalizeScanMode, runWithFallback } from './toolkit.js';

const router = Router();

// PhoneInfoga route
// Runs PhoneInfoga (if installed) to collect carrier and public
// phone-number metadata. The output is parsed into simple key/value
// pairs so the frontend can display the most relevant fields.

interface PhoneInfogaFinding {
  section: string;
  label: string;
  value: string;
}

function isValidPhone(phone: string): boolean {
  return /^[0-9+\s().-]{4,32}$/.test(phone);
}

function parsePhoneInfogaOutput(stdout: string): PhoneInfogaFinding[] {
  const findings: PhoneInfogaFinding[] = [];
  const lines = stdout.split(/\r?\n/);
  let currentSection = '';

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed) {
      continue;
    }

    const sectionMatch = trimmed.match(/^Results for\s+(.+)$/i);
    if (sectionMatch) {
      currentSection = sectionMatch[1]?.trim() || 'PhoneInfoga';
      continue;
    }

    const keyValueMatch = trimmed.match(/^([^:]+):\s*(.+)$/);
    if (keyValueMatch) {
      const label = keyValueMatch[1]?.trim() || 'Detail';
      const value = keyValueMatch[2]?.trim() || '';

      if (value) {
        findings.push({
          section: currentSection || 'PhoneInfoga',
          label,
          value,
        });
      }
    }
  }

  return findings;
}

// GET /api/phoneinfoga
router.get('/', async (req: Request, res: Response) => {
  try {
    const phone = req.query.phone as string;
    const mode = normalizeScanMode(req.query.mode);

    if (!phone || !isValidPhone(phone)) {
      return res.status(400).json({ error: 'Invalid or missing phone number' });
    }

    const timeoutMs = getTimeoutMs(mode, 30000, 240000);
    const candidates = [
      {
        command: 'phoneinfoga',
        args: ['scan', '-n', phone],
      },
      {
        command: 'python3',
        args: ['-m', 'phoneinfoga', 'scan', '-n', phone],
      },
      {
        command: 'python',
        args: ['-m', 'phoneinfoga', 'scan', '-n', phone],
      },
    ];

    const result = await runWithFallback(candidates, timeoutMs);
    const findings = parsePhoneInfogaOutput(result.stdout);

    return res.json({
      findings,
      count: findings.length,
      found: findings.length > 0,
      timedOut: result.timedOut,
      stderr: result.stderr.trim() || null,
      mode,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return res.json({
      findings: [],
      count: 0,
      found: false,
      timedOut: false,
      stderr: message,
      mode,
      unavailable: true,
      hint: 'Install PhoneInfoga with: pip install phoneinfoga (or check PATH)'
    });
  }
});
export default router;