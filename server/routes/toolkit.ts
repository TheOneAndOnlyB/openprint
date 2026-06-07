import { spawn } from 'child_process';

// Small helper utilities for running local CLI tools used by the
// backend (e.g., theHarvester, Maigret, PhoneInfoga). These helpers
// try candidates in order and return captured stdout/stderr in a
// stable shape for the route handlers to parse. Errors are kept
// explicit so the caller can decide whether to treat missing tools
// as a fatal error or a recoverable condition.

export type ScanMode = 'fast' | 'slow';

export interface CommandCandidate {
  command: string;
  args: string[];
}

export interface CommandRunResult {
  command: string;
  args: string[];
  stdout: string;
  stderr: string;
  exitCode: number | null;
  signal: NodeJS.Signals | null;
  timedOut: boolean;
}

export function normalizeScanMode(value: unknown): ScanMode {
  return value === 'slow' ? 'slow' : 'fast';
}

export function getTimeoutMs(mode: ScanMode, fastMs: number, slowMs: number): number {
  return mode === 'slow' ? slowMs : fastMs;
}

function runSingleCandidate(candidate: CommandCandidate, timeoutMs: number): Promise<CommandRunResult> {
  return new Promise((resolve, reject) => {
    let settled = false;
    let timedOut = false;
    let stdout = '';
    let stderr = '';

    const child = spawn(candidate.command, candidate.args, {
      shell: false,
      windowsHide: true,
    });

    const finish = (result: CommandRunResult) => {
      if (settled) {
        return;
      }

      settled = true;
      clearTimeout(timeout);
      resolve(result);
    };

    const fail = (error: unknown) => {
      if (settled) {
        return;
      }

      settled = true;
      clearTimeout(timeout);
      reject(error);
    };

    child.stdout.on('data', (chunk: Buffer) => {
      stdout += chunk.toString();
    });

    child.stderr.on('data', (chunk: Buffer) => {
      stderr += chunk.toString();
    });

    child.once('error', (error: NodeJS.ErrnoException) => {
      if (error.code === 'ENOENT') {
        fail(error);
        return;
      }

      fail(error);
    });

    child.once('close', (exitCode, signal) => {
      finish({
        command: candidate.command,
        args: candidate.args,
        stdout,
        stderr,
        exitCode,
        signal,
        timedOut,
      });
    });

    const timeout = setTimeout(() => {
      timedOut = true;
      child.kill();
      finish({
        command: candidate.command,
        args: candidate.args,
        stdout,
        stderr,
        exitCode: null,
        signal: null,
        timedOut,
      });
    }, timeoutMs);
  });
}

export async function runWithFallback(candidates: CommandCandidate[], timeoutMs: number): Promise<CommandRunResult> {
  let lastError: unknown = null;

  for (const candidate of candidates) {
    try {
      return await runSingleCandidate(candidate, timeoutMs);
    } catch (error) {
      lastError = error;
      const errno = error as NodeJS.ErrnoException;
      if (errno?.code !== 'ENOENT') {
        throw error;
      }
    }
  }

  if (lastError instanceof Error) {
    throw lastError;
  }

  throw new Error('Command not available');
}
