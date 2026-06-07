import express, { Router, Request, Response } from 'express';
import { spawn } from 'child_process';
import { createInterface } from 'readline';

const router = Router();

// Sherlock route
// Runs Sherlock (if installed) in a child process and streams the
// findings back as a simple list of discovered profiles. The handler
// includes conservative input validation to avoid command injection.

interface SherlockResult {
  platform: string;
  url: string;
}

// GET /api/sherlock
router.get('/', (req: Request, res: Response) => {
  try {
    const username = req.query.username as string;

    // SECURITY FIRST — Validation prevents command injection via subprocess
    const usernameRegex = /^[a-zA-Z0-9._-]{1,30}$/;
    if (!username || !usernameRegex.test(username)) {
      return res.status(400).json({ error: 'Invalid username format' });
    }

    const results: SherlockResult[] = [];
    let timedOut = false;

    // Spawn Sherlock process
    const sherlock = spawn('python3', ['-m', 'sherlock', username, '--print-found', '--no-color', '--timeout', '10']);

    // Handle process errors (e.g., Sherlock not found)
    sherlock.on('error', (error: NodeJS.ErrnoException) => {
      if (error.code === 'ENOENT') {
        // Graceful: return success with empty so scan continues
        return res.json({
          results: [],
          count: 0,
          timedOut: false,
          unavailable: true,
          hint: 'Install Sherlock with: pip install sherlock-project'
        });
      }
      return res.status(500).json({ error: error.message });
    });

    // Create readline interface to process stdout line by line
    const rl = createInterface({
      input: sherlock.stdout,
      crlfDelay: Infinity,
    });

    rl.on('line', (line: string) => {
      // Parse lines starting with "[+]"
      const match = line.match(/\[\+\] (.+?): (https?:\/\/.+)/);
      if (match) {
        results.push({
          platform: match[1].trim(),
          url: match[2].trim(),
        });
      }
    });

    // Set 30-second hard timeout
    const timeout = setTimeout(() => {
      timedOut = true;
      sherlock.kill();
      rl.close();

      res.json({
        results,
        count: results.length,
        timedOut: true,
      });
    }, 30000);

    // Handle process close
    sherlock.on('close', () => {
      clearTimeout(timeout);

      // Only send response if timeout didn't already send it
      if (!timedOut) {
        res.json({
          results,
          count: results.length,
          timedOut: false,
        });
      }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return res.status(500).json({ error: message });
  }
});

export default router;