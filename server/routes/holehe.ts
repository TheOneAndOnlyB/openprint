import { Router, Request, Response } from 'express';
import { spawn } from 'child_process';
import { createInterface } from 'readline';

const router = Router();

// Holehe route
// Executes the `holehe` Python module (if installed) to check whether
// an email address is registered on common sites. The route tolerates
// missing local tools and returns a helpful hint when the tool is not
// available.

function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

interface HoleheExecutionResult {
  registeredOn: string[];
  errors: string[];
  timedOut: boolean;
}

function runHolehe(email: string, pythonCommand: 'python3' | 'python'): Promise<HoleheExecutionResult> {
  return new Promise((resolve, reject) => {
    const registeredOn = new Set<string>();
    const errors = new Set<string>();

    const process = spawn(pythonCommand, ['-m', 'holehe', email, '--only-used', '--no-color']);

    process.once('error', (error: NodeJS.ErrnoException) => {
      reject(error);
    });

    const stdoutReader = createInterface({
      input: process.stdout,
      crlfDelay: Infinity,
    });

    stdoutReader.on('line', (line: string) => {
      const positiveMatch = line.match(/\[\+\] (.+)/);
      if (positiveMatch) {
        registeredOn.add(positiveMatch[1].trim());
        return;
      }

      const errorMatch = line.match(/\[!\] (.+)/);
      if (errorMatch) {
        errors.add(errorMatch[1].trim());
      }
    });

    const timeout = setTimeout(() => {
      process.kill();
      stdoutReader.close();

      resolve({
        registeredOn: Array.from(registeredOn),
        errors: Array.from(errors),
        timedOut: true,
      });
    }, 60000);

    process.once('close', () => {
      clearTimeout(timeout);
      stdoutReader.close();

      resolve({
        registeredOn: Array.from(registeredOn),
        errors: Array.from(errors),
        timedOut: false,
      });
    });
  });
}

// GET /api/holehe
router.get('/', async (req: Request, res: Response) => {
  try {
    const email = req.query.email as string;

    if (!email || !isValidEmail(email)) {
      return res.status(400).json({ error: 'Invalid or missing email' });
    }

    let result: HoleheExecutionResult;

    try {
      result = await runHolehe(email, 'python3');
    } catch (error) {
      const err = error as NodeJS.ErrnoException;

      if (err?.code === 'ENOENT') {
        try {
          result = await runHolehe(email, 'python');
        } catch (fallbackError) {
          const fallbackErr = fallbackError as NodeJS.ErrnoException;
          if (fallbackErr?.code === 'ENOENT') {
            return res.status(503).json({ error: 'Holehe not installed', hint: 'pip install holehe' });
          }
          throw fallbackError;
        }
      } else {
        throw error;
      }
    }

    return res.json({
      registeredOn: result.registeredOn,
      errors: result.errors,
      count: result.registeredOn.length,
      timedOut: result.timedOut,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    // Return 200 + empty so scan completes cleanly (UI shows 0 instead of broken)
    return res.json({
      registeredOn: [],
      errors: [message],
      count: 0,
      timedOut: false,
      unavailable: true,
      hint: 'Install holehe with: pip install holehe'
    });
  }
});
export default router;
