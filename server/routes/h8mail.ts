import { Router, Request, Response } from 'express';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { getTimeoutMs, normalizeScanMode, runWithFallback } from './toolkit.js';

const router = Router();

// h8mail route
// Runs the h8mail tool (if available) and returns parsed findings
// in a compact JSON format. The parser tolerates malformed output
// so a single tool failure doesn't break the whole scan.

interface H8mailTargetResult {
  target: string;
  pwn_num: number;
  data: Record<string, string[]>;
}

interface H8mailFinding {
  source: string;
  value: string;
}

function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function createTempJsonPath(): { tempDir: string; jsonPath: string } {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'openprint-h8mail-'));
  return {
    tempDir,
    jsonPath: path.join(tempDir, 'results.json'),
  };
}

function parseH8mailOutput(jsonText: string): { results: H8mailTargetResult[]; findings: H8mailFinding[] } {
  const findings: H8mailFinding[] = [];
  const results: H8mailTargetResult[] = [];

  try {
    const parsed = JSON.parse(jsonText) as { targets?: Array<{ target?: string; pwn_num?: number; data?: unknown }> };
    const targets = Array.isArray(parsed.targets) ? parsed.targets : [];

    for (const targetEntry of targets) {
      const data = targetEntry.data;
      const structuredData: Record<string, string[]> = {};

      if (data && typeof data === 'object' && !Array.isArray(data)) {
        for (const [source, values] of Object.entries(data as Record<string, unknown>)) {
          if (Array.isArray(values)) {
            structuredData[source] = values.map((value) => String(value));
            for (const value of values) {
              findings.push({ source, value: String(value) });
            }
          } else if (values !== undefined && values !== null) {
            structuredData[source] = [String(values)];
            findings.push({ source, value: String(values) });
          }
        }
      }

      results.push({
        target: String(targetEntry.target ?? ''),
        pwn_num: Number(targetEntry.pwn_num ?? findings.length),
        data: structuredData,
      });
    }
  } catch {
    // Keep a failure in one parser from breaking the whole scan.
  }

  return { results, findings };
}

// GET /api/h8mail
router.get('/', async (req: Request, res: Response) => {
  try {
    const email = req.query.email as string;
    const mode = normalizeScanMode(req.query.mode);

    if (!email || !isValidEmail(email)) {
      return res.status(400).json({ error: 'Invalid or missing email' });
    }

    const { tempDir, jsonPath } = createTempJsonPath();
    const timeoutMs = getTimeoutMs(mode, 40000, 300000);

    const candidates = [
      {
        command: 'h8mail',
        args: ['-t', email, '-j', jsonPath],
      },
      {
        command: 'python3',
        args: ['-m', 'h8mail', '-t', email, '-j', jsonPath],
      },
      {
        command: 'python',
        args: ['-m', 'h8mail', '-t', email, '-j', jsonPath],
      },
    ];

    try {
      const result = await runWithFallback(candidates, timeoutMs);
      const outputJson = fs.existsSync(jsonPath) ? fs.readFileSync(jsonPath, 'utf8') : '{}';
      const parsed = parseH8mailOutput(outputJson);

      return res.json({
        targets: parsed.results,
        findings: parsed.findings,
        count: parsed.findings.length,
        found: parsed.findings.length > 0,
        timedOut: result.timedOut,
        stderr: result.stderr.trim() || null,
        mode,
      });
    } finally {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return res.json({
      targets: [],
      findings: [],
      count: 0,
      found: false,
      timedOut: false,
      stderr: message,
      mode: normalizeScanMode(req.query.mode),
      unavailable: true,
      hint: 'Install h8mail with: pip install h8mail'
    });
  }
});
export default router;
