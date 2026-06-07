import express, { Router, Request, Response } from 'express';
import { normalizeScanMode } from './toolkit.js';

const router = Router();

// Search route
// Uses SerpAPI to retrieve organic search results and a knowledge
// graph (when available). The route builds a simple search query
// based on the requested type and returns a deduplicated list of
// results for the frontend to display.

type SearchType = 'name' | 'email' | 'phone';

// SerpAPI response types
interface SerpAPIOrganicResult {
  title: string;
  link: string;
  snippet: string;
  displayed_link: string;
}

interface SerpAPIKnowledgeGraph {
  title: string;
  description: string;
  image?: string;
}

interface SerpAPIResponse {
  organic_results?: SerpAPIOrganicResult[];
  knowledge_graph?: SerpAPIKnowledgeGraph;
}

interface MappedResult {
  title: string;
  link: string;
  snippet: string;
  displayed_link: string;
}

async function fetchSerpPage(apiKey: string, searchQuery: string, resultCount: string, start?: number): Promise<SerpAPIResponse> {
  const params = new URLSearchParams({
    api_key: apiKey,
    engine: 'google',
    num: resultCount,
    q: searchQuery,
  });

  if (start !== undefined) {
    params.set('start', String(start));
  }

  const response = await fetch(`https://serpapi.com/search.json?${params.toString()}`);

  if (response.status === 401) {
    throw new Error('Invalid SerpAPI key');
  }

  if (response.status === 429) {
    throw new Error('SerpAPI quota exceeded — try again later');
  }

  if (response.status !== 200) {
    throw new Error(`Unexpected status from SerpAPI: ${response.status}`);
  }

  return response.json() as Promise<SerpAPIResponse>;
}

// Build search query based on type
function buildSearchQuery(query: string, type: SearchType): string {
  const escapedQuery = `"${query}"`;

  switch (type) {
    case 'name':
      return `${escapedQuery} site:instagram.com OR site:linkedin.com OR site:tiktok.com OR site:facebook.com OR site:twitter.com OR site:reddit.com`;
    case 'email':
      return `${escapedQuery} -site:haveibeenpwned.com -site:google.com`;
    case 'phone':
      return `${escapedQuery} (phone OR contact OR whatsapp OR telegram OR "phone number" OR mobile)`;
    default:
      return escapedQuery;
  }
}

// GET /api/search
router.get('/', async (req: Request, res: Response) => {
  try {
    const query = req.query.query as string;
    const type = req.query.type as string;
    const mode = normalizeScanMode(req.query.mode);

    // Validate query
    if (!query || query.trim().length === 0) {
      return res.status(400).json({ error: 'Query parameter is required' });
    }

    if (query.length > 100) {
      return res.status(400).json({ error: 'Query must be 100 characters or less' });
    }

    // Validate type
    if (!type || !['name', 'email', 'phone'].includes(type)) {
      return res.status(400).json({ error: 'Type must be "name", "email", or "phone"' });
    }

    const apiKey = process.env.SERP_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'SerpAPI key not configured' });
    }

    // Build search query
    const searchQuery = buildSearchQuery(query, type as SearchType);

    // Slow Search asks SerpAPI for more results so the scan returns a broader report.
    const resultCount = mode === 'slow' ? '20' : '10';

    const firstPage = await fetchSerpPage(apiKey, searchQuery, resultCount);
    const secondPage = mode === 'slow' ? await fetchSerpPage(apiKey, searchQuery, resultCount, 20) : null;

    const mappedResults: MappedResult[] = [
      ...(firstPage.organic_results || []),
      ...(secondPage?.organic_results || []),
    ].map((result) => ({
      title: result.title,
      link: result.link,
      snippet: result.snippet,
      displayed_link: result.displayed_link,
    }));

    const uniqueResults = Array.from(new Map(mappedResults.map((result) => [result.link, result])).values());
    const knowledgeGraph = firstPage.knowledge_graph || secondPage?.knowledge_graph || null;

    return res.json({
      results: uniqueResults,
      knowledge_graph: knowledgeGraph,
      found: uniqueResults.length > 0 || knowledgeGraph !== null,
      mode,
      requested_results: Number(resultCount) * (mode === 'slow' ? 2 : 1),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    if (message === 'Invalid SerpAPI key') {
      return res.status(401).json({ error: message });
    }

    if (message === 'SerpAPI quota exceeded — try again later') {
      return res.status(429).json({ error: message });
    }

    return res.status(500).json({ error: message });
  }
});

export default router;
