import { useState, useCallback } from 'react';

// Hook: useFootprintScan
// This hook coordinates calling the backend scan endpoints and
// exposes the results in a friendly shape for the UI. It handles
// timeouts, collects status for each source, and returns simple
// state values so the app can render progress and results.

export interface BreachItem {
  source: string;
  password_hint: string;
  sha1: string;
  hash: string;
}

export interface BreachResult {
  breaches: BreachItem[];
  leakSources: string[];
  found: boolean;
  count: number;
}

export interface SearchResultItem {
  title: string;
  link: string;
  snippet: string;
  displayed_link: string;
}

export interface SearchKnowledgeGraph {
  title: string;
  description: string;
  image?: string;
}

export interface SearchResult {
  results: SearchResultItem[];
  knowledge_graph: SearchKnowledgeGraph | null;
  found: boolean;
}

export interface SherlockResultItem {
  platform: string;
  url: string;
}

export interface SherlockResult {
  results: SherlockResultItem[];
  count: number;
  timedOut: boolean;
}

export interface HoleheResult {
  registeredOn: string[];
  errors: string[];
  count: number;
  timedOut: boolean;
}

export interface HarvesterResult {
  emails: string[];
  hosts: string[];
  found: boolean;
  timedOut: boolean;
}

export interface GitHubCommit {
  message: string;
  url: string;
  repository: string;
}

export interface GitHubUser {
  login: string;
  url: string;
  avatar: string;
}

export interface GitHubResult {
  commits: GitHubCommit[];
  users: GitHubUser[];
  found: boolean;
  count: number;
}

export interface MaigretResultItem {
  sitename: string;
  url: string;
  tags: string[];
  ids: Record<string, unknown>;
  raw: Record<string, unknown>;
}

export interface MaigretResult {
  results: MaigretResultItem[];
  count: number;
  found: boolean;
  timedOut: boolean;
  stderr: string | null;
  mode: 'fast' | 'slow';
}

export interface H8mailFinding {
  source: string;
  value: string;
}

export interface H8mailTargetResult {
  target: string;
  pwn_num: number;
  data: Record<string, string[]>;
}

export interface H8mailResult {
  targets: H8mailTargetResult[];
  findings: H8mailFinding[];
  count: number;
  found: boolean;
  timedOut: boolean;
  stderr: string | null;
  mode: 'fast' | 'slow';
}

export interface PhoneInfogaFinding {
  section: string;
  label: string;
  value: string;
}

export interface PhoneInfogaResult {
  findings: PhoneInfogaFinding[];
  count: number;
  found: boolean;
  timedOut: boolean;
  stderr: string | null;
  mode: 'fast' | 'slow';
}

type ScanType = 'email' | 'phone' | 'name';
type ScanMode = 'fast' | 'slow';

interface UseFootprintScanReturn {
  isScanning: boolean;
  breachData: BreachResult | null;
  searchData: SearchResult | null;
  sherlockData: SherlockResult | null;
  holeheData: HoleheResult | null;
  harvesterData: HarvesterResult | null;
  githubData: GitHubResult | null;
  maigretData: MaigretResult | null;
  h8mailData: H8mailResult | null;
  phoneinfogaData: PhoneInfogaResult | null;
  error: string | null;
  hasScanned: boolean;
  sourceStatuses: Record<string, 'success' | 'error' | 'timeout'>;
  scan: () => Promise<void>;
}

interface LabeledResult {
  label: string;
  data: unknown;
}

interface LabeledRequest {
  label: string;
  promise: Promise<LabeledResult>;
}

// Request timeouts: fast mode is short to give a quick, best-effort
// result; slow mode gives tools more time to complete.
const FAST_REQUEST_TIMEOUT_MS = 90000; // 1.5 minutes — reliable on Windows + slower networks
const SLOW_REQUEST_TIMEOUT_MS = 300000; // 5 minutes for deep Slow Search
function buildApiUrl(path: string): string {
  const baseUrl = import.meta.env.VITE_API_BASE_URL?.trim() ?? '';

  if (!baseUrl) {
    return path;
  }

  return `${baseUrl.replace(/\/$/, '')}${path}`;
}

async function fetchJson(label: string, url: string, timeoutMs: number): Promise<LabeledResult> {
  // Perform a fetch with abort support and a user-friendly error
  // message. We intentionally return the raw payload (when possible)
  // so the UI layer can decide how to present the data.
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(buildApiUrl(url), { signal: controller.signal });
    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      const message = payload && typeof payload === 'object' && 'error' in payload
        ? String((payload as { error?: unknown }).error ?? `${label} API returned ${response.status}`)
        : `${label} API returned ${response.status}`;
      throw new Error(message);
    }

    return { label, data: payload };
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error(`${label} timed out after ${Math.round(timeoutMs / 1000)}s`);
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export function useFootprintScan(input: string, type: 'email' | 'phone' | 'name', mode: ScanMode): UseFootprintScanReturn {
  const [isScanning, setIsScanning] = useState(false);
  const [breachData, setBreachData] = useState<BreachResult | null>(null);
  const [searchData, setSearchData] = useState<SearchResult | null>(null);
  const [sherlockData, setSherlockData] = useState<SherlockResult | null>(null);
  const [holeheData, setHoleheData] = useState<HoleheResult | null>(null);
  const [harvesterData, setHarvesterData] = useState<HarvesterResult | null>(null);
  const [githubData, setGithubData] = useState<GitHubResult | null>(null);
  const [maigretData, setMaigretData] = useState<MaigretResult | null>(null);
  const [h8mailData, setH8mailData] = useState<H8mailResult | null>(null);
  const [phoneinfogaData, setPhoneinfogaData] = useState<PhoneInfogaResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasScanned, setHasScanned] = useState(false);
  const [sourceStatuses, setSourceStatuses] = useState<Record<string, 'success' | 'error' | 'timeout'>>({});

  const scan = useCallback(async () => {
    const encoded = encodeURIComponent(input.trim());
    const timeoutMs = mode === 'slow' ? SLOW_REQUEST_TIMEOUT_MS : FAST_REQUEST_TIMEOUT_MS;

    setIsScanning(true);
    setError(null);
    setBreachData(null);
    setSearchData(null);
    setSherlockData(null);
    setHoleheData(null);
    setHarvesterData(null);
    setGithubData(null);
    setMaigretData(null);
    setH8mailData(null);
    setPhoneinfogaData(null);

    const requests: LabeledRequest[] = [];

    if (type === 'email') {
      requests.push({ label: 'breaches', promise: fetchJson('breaches', `/api/breaches?email=${encoded}&mode=${mode}`, timeoutMs) });
    }

    requests.push({ label: 'search', promise: fetchJson('search', `/api/search?query=${encoded}&type=${type}&mode=${mode}`, timeoutMs) });

    if (type === 'name') {
      requests.push({ label: 'sherlock', promise: fetchJson('sherlock', `/api/sherlock?username=${encoded}&mode=${mode}`, timeoutMs) });
      requests.push({ label: 'maigret', promise: fetchJson('maigret', `/api/maigret?query=${encoded}&type=${type}&mode=${mode}`, timeoutMs) });
    }

    if (type === 'email') {
      requests.push({ label: 'holehe', promise: fetchJson('holehe', `/api/holehe?email=${encoded}&mode=${mode}`, timeoutMs) });
      requests.push({ label: 'h8mail', promise: fetchJson('h8mail', `/api/h8mail?email=${encoded}&mode=${mode}`, timeoutMs) });
      requests.push({ label: 'maigret', promise: fetchJson('maigret', `/api/maigret?query=${encoded}&type=${type}&mode=${mode}`, timeoutMs) });
    }

    requests.push({ label: 'harvester', promise: fetchJson('harvester', `/api/harvester?query=${encoded}&type=${type}&mode=${mode}`, timeoutMs) });

    if (type === 'phone') {
      requests.push({ label: 'phoneinfoga', promise: fetchJson('phoneinfoga', `/api/phoneinfoga?phone=${encoded}&mode=${mode}`, timeoutMs) });
    }

    if (type === 'email') {
      requests.push({ label: 'github', promise: fetchJson('github', `/api/github?email=${encoded}&mode=${mode}`, timeoutMs) });
    }

    const settled = await Promise.allSettled(requests.map((request) => request.promise));
    const errors: string[] = [];
    const newStatuses: Record<string, 'success' | 'error' | 'timeout'> = {};

    for (const [index, result] of settled.entries()) {
      const label = requests[index]?.label ?? 'unknown';

      if (result.status === 'fulfilled') {
        const { label, data } = result.value;
        newStatuses[label] = 'success';

        if (label === 'breaches') {
          setBreachData(data as BreachResult);
        } else if (label === 'search') {
          setSearchData(data as SearchResult);
        } else if (label === 'sherlock') {
          setSherlockData(data as SherlockResult);
        } else if (label === 'holehe') {
          setHoleheData(data as HoleheResult);
        } else if (label === 'harvester') {
          setHarvesterData(data as HarvesterResult);
        } else if (label === 'github') {
          setGithubData(data as GitHubResult);
        } else if (label === 'maigret') {
          setMaigretData(data as MaigretResult);
        } else if (label === 'h8mail') {
          setH8mailData(data as H8mailResult);
        } else if (label === 'phoneinfoga') {
          setPhoneinfogaData(data as PhoneInfogaResult);
        }
      } else {
        const message = result.reason instanceof Error ? result.reason.message : String(result.reason);
        errors.push(message);

        newStatuses[label] = message.includes('timeout') ? 'timeout' : 'error';
      }
    }

    setSourceStatuses(newStatuses);
    setError(errors.length > 0 ? errors.join(' | ') : null);
    setHasScanned(true);
    setIsScanning(false);
  }, [input, type, mode]);

  return {
    isScanning,
    breachData,
    searchData,
    sherlockData,
    holeheData,
    harvesterData,
    githubData,
    maigretData,
    h8mailData,
    phoneinfogaData,
    error,
    hasScanned,
    sourceStatuses,
    scan,
  };
}
