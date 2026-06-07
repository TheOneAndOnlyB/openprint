import { Router, Request, Response } from 'express';
import { spawn } from 'child_process';

const router = Router();

// Harvester route
// Runs theHarvester (when available) to collect public emails and
// hostnames. The parser below extracts the useful bits from stdout
// and returns a small JSON object for the frontend.

interface HarvesterResult {
  emails: string[];
  hosts: string[];
  timedOut: boolean;
}

function extractDomain(input: string): string {
  const value = input.trim().toLowerCase();
  if (value.includes('@')) {
    const parts = value.split('@');
    return parts[parts.length - 1] || value;
  }
  return value;
}

function parseHarvesterOutput(output: string): { emails: string[]; hosts: string[] } {
  const lines = output.split(/\r?\n/);

  const emails = new Set<string>();
  const hosts = new Set<string>();

  let inEmailsSection = false;
  let inHostsSection = false;

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed.includes('Emails found:')) {
      inEmailsSection = true;
      inHostsSection = false;
      continue;
    }

    if (trimmed.includes('Hosts found:')) {
      inHostsSection = true;
      inEmailsSection = false;
      continue;
    }

    if (trimmed === '') {
      inEmailsSection = false;
      inHostsSection = false;
      continue;
    }

    if (inEmailsSection) {
      const matches = line.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [];
      for (const match of matches) {
        emails.add(match);
      }
    }

    if (inHostsSection) {
      const matches = line.match(/[\w.-]+\.[a-zA-Z]{2,}/g) || [];
      for (const match of matches) {
        hosts.add(match);
      }
    }
  }

  return {
    emails: Array.from(emails),
    hosts: Array.from(hosts),
  };
}

function runHarvester(
  pythonCommand: 'python3' | 'python',
  target: string,
  source: string,
  limit: string
): Promise<HarvesterResult> {
  return new Promise((resolve, reject) => {
    let stdout = '';

    const harvester = spawn(pythonCommand, ['-m', 'theHarvester', '-d', target, '-b', source, '-l', limit]);

    harvester.once('error', (error: NodeJS.ErrnoException) => {
      reject(error);
    });

    harvester.stdout.on('data', (chunk: Buffer) => {
      stdout += chunk.toString();
    });

    const timeout = setTimeout(() => {
      harvester.kill();
      const parsed = parseHarvesterOutput(stdout);
      resolve({ ...parsed, timedOut: true });
    }, 45000);

    harvester.once('close', () => {
      clearTimeout(timeout);
      const parsed = parseHarvesterOutput(stdout);
      resolve({ ...parsed, timedOut: false });
    });
  });
}

// GET /api/harvester
router.get('/', async (req: Request, res: Response) => {
  try {
    const query = req.query.query as string;
    const type = req.query.type as string;

    if (!query || query.trim().length === 0) {
      return res.status(400).json({ error: 'Query parameter is required' });
    }

    const allowedType = type === 'name' || type === 'email' || type === 'domain' || type === 'phone';
    if (!allowedType) {
      return res.status(400).json({ error: 'Type must be "name", "email", "domain", or "phone"' });
    }

    // Validation prevents command injection
    const queryRegex = /^[a-zA-Z0-9\s._@-]{1,100}$/;
    if (!queryRegex.test(query)) {
      return res.status(400).json({ error: 'Invalid query format' });
    }

    const normalizedQuery = query.trim();

    const target = (type === 'domain' || type === 'email')
      ? extractDomain(normalizedQuery)
      : normalizedQuery;

    const source = type === 'name' ? 'bing' : 'bing,yahoo';
    const limit = type === 'name' ? '10' : '20';

    let result: HarvesterResult;

    try {
      result = await runHarvester('python3', target, source, limit);
    } catch (error) {
      const err = error as NodeJS.ErrnoException;
      if (err?.code === 'ENOENT') {
        try {
          result = await runHarvester('python', target, source, limit);
        } catch (fallbackError) {
          const fallbackErr = fallbackError as NodeJS.ErrnoException;
          if (fallbackErr?.code === 'ENOENT') {
            return res.status(503).json({ error: 'theHarvester not installed', hint: 'pip install theHarvester' });
          }
          throw fallbackError;
        }
      } else {
        throw error;
      }
    }

    return res.json({
      emails: result.emails,
      hosts: result.hosts,
      found: result.emails.length > 0 || result.hosts.length > 0,
      timedOut: result.timedOut,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return res.json({
      emails: [],
      hosts: [],
      found: false,
      timedOut: false,
      unavailable: true,
      hint: 'Install theHarvester with: pip install theHarvester'
    });
  }
});
export default router;
