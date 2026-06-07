import { Router, Request, Response } from 'express';

const router = Router();

// Hunter.io route
// Queries Hunter's email verification and domain search APIs to give
// a quick snapshot of whether an address looks valid and what
// related public emails exist for the domain.

interface HunterVerificationResponse {
  data?: {
    status?: string;
    score?: number;
    regexp?: boolean;
    gibberish?: boolean;
    disposable?: boolean;
    webmail?: boolean;
    mx_records?: boolean;
    smtp_server?: boolean;
    smtp_check?: boolean;
    sources?: unknown[];
  };
}

interface HunterDomainEmail {
  value?: string;
  type?: string;
}

interface HunterDomainResponse {
  data?: {
    organization?: string;
    emails?: HunterDomainEmail[];
  };
}

function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function extractDomain(email: string): string | null {
  const parts = email.split('@');
  if (parts.length !== 2) {
    return null;
  }

  const domain = parts[1]?.trim().toLowerCase();
  return domain || null;
}

// GET /api/hunter
router.get('/', async (req: Request, res: Response) => {
  try {
    const email = req.query.email as string;

    if (!email || !isValidEmail(email)) {
      return res.status(400).json({ error: 'Invalid or missing email' });
    }

    const apiKey = process.env.HUNTER_API_KEY;
    if (!apiKey) {
      return res.status(503).json({ error: 'Hunter.io not configured' });
    }

    const verificationUrl = `https://api.hunter.io/v2/email-verifier?email=${encodeURIComponent(email)}&api_key=${encodeURIComponent(apiKey)}`;
    const verificationResponse = await fetch(verificationUrl);

    if (verificationResponse.status === 401) {
      return res.status(401).json({ error: 'Invalid Hunter.io API key' });
    }

    if (verificationResponse.status === 429) {
      return res.status(429).json({ error: 'Hunter.io quota exceeded' });
    }

    if (!verificationResponse.ok) {
      return res.status(500).json({ error: `Hunter.io email verifier error: ${verificationResponse.status}` });
    }

    const verificationData: HunterVerificationResponse = await verificationResponse.json();
    const extractedVerification = {
      status: verificationData.data?.status ?? null,
      score: verificationData.data?.score ?? null,
      regexp: verificationData.data?.regexp ?? null,
      gibberish: verificationData.data?.gibberish ?? null,
      disposable: verificationData.data?.disposable ?? null,
      webmail: verificationData.data?.webmail ?? null,
      mx_records: verificationData.data?.mx_records ?? null,
      smtp_server: verificationData.data?.smtp_server ?? null,
      smtp_check: verificationData.data?.smtp_check ?? null,
      sources: verificationData.data?.sources ?? [],
    };

    const domainName = extractDomain(email);

    let domainResult: {
      organization: string | null;
      emails: Array<{ value: string; type: string }>;
    } = {
      organization: null,
      emails: [],
    };

    if (domainName) {
      const domainUrl = `https://api.hunter.io/v2/domain-search?domain=${encodeURIComponent(domainName)}&api_key=${encodeURIComponent(apiKey)}&limit=5`;
      const domainResponse = await fetch(domainUrl);

      if (domainResponse.status === 401) {
        return res.status(401).json({ error: 'Invalid Hunter.io API key' });
      }

      if (domainResponse.status === 429) {
        return res.status(429).json({ error: 'Hunter.io quota exceeded' });
      }

      if (!domainResponse.ok) {
        return res.status(500).json({ error: `Hunter.io domain search error: ${domainResponse.status}` });
      }

      const domainData: HunterDomainResponse = await domainResponse.json();
      domainResult = {
        organization: domainData.data?.organization ?? null,
        emails: (domainData.data?.emails || []).map((entry) => ({
          value: entry.value || '',
          type: entry.type || '',
        })),
      };
    }

    const found = Boolean(
      extractedVerification.status ||
      extractedVerification.score !== null ||
      domainResult.emails.length > 0
    );

    return res.json({
      verification: {
        status: extractedVerification.status,
        score: extractedVerification.score,
        disposable: extractedVerification.disposable,
        webmail: extractedVerification.webmail,
        sources: extractedVerification.sources,
      },
      domain: {
        organization: domainResult.organization,
        emails: domainResult.emails,
      },
      found,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return res.status(500).json({ error: message });
  }
});

export default router;
