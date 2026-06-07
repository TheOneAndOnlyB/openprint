import { Router, Request, Response } from 'express';

const router = Router();

// GitHub route
// Searches commits and users for an email address and returns a
// compact list of results. This endpoint is a convenience wrapper
// around GitHub's search APIs — it keeps the frontend code simple
// by returning only the fields the UI needs.

interface GitHubCommitItem {
  commit?: {
    message?: string;
  };
  html_url?: string;
  repository?: {
    full_name?: string;
  };
}

interface GitHubUserItem {
  login?: string;
  html_url?: string;
  avatar_url?: string;
}

interface GitHubCommitsResponse {
  items?: GitHubCommitItem[];
}

interface GitHubUsersResponse {
  items?: GitHubUserItem[];
}

function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// GET /api/github
router.get('/', async (req: Request, res: Response) => {
  try {
    const email = req.query.email as string;

    if (!email || !isValidEmail(email)) {
      return res.status(400).json({ error: 'Invalid or missing email' });
    }

    const token = process.env.GITHUB_TOKEN;

    const baseHeaders: Record<string, string> = {
      'User-Agent': 'OpenPrint',
    };

    if (token) {
      baseHeaders.Authorization = `Bearer ${token}`;
    }

    const commitUrl = `https://api.github.com/search/commits?q=${encodeURIComponent(email)}&per_page=5`;
    const userUrl = `https://api.github.com/search/users?q=${encodeURIComponent(email)}&per_page=5`;

    const [commitsResponse, usersResponse] = await Promise.all([
      fetch(commitUrl, {
        headers: {
          ...baseHeaders,
          Accept: 'application/vnd.github.cloak-preview+json',
        },
      }),
      fetch(userUrl, {
        headers: {
          ...baseHeaders,
          Accept: 'application/vnd.github.v3+json',
        },
      }),
    ]);

    if (commitsResponse.status === 403 || usersResponse.status === 403) {
      return res.status(429).json({ error: 'GitHub rate limit reached' });
    }

    if (commitsResponse.status === 422 || usersResponse.status === 422) {
      return res.status(400).json({ error: 'Invalid GitHub query' });
    }

    if (!commitsResponse.ok || !usersResponse.ok) {
      const status = !commitsResponse.ok ? commitsResponse.status : usersResponse.status;
      
      if (status === 401) {
        return res.status(401).json({ error: 'Invalid or expired GitHub token' });
      }
      if (status === 403) {
        return res.status(429).json({ error: 'GitHub rate limit reached. Try again later or use a token with higher limits.' });
      }
      
      return res.status(500).json({
        error: `GitHub API error (status ${status}). Check your token or try without one.`,
      });
    }

    const commitsData: GitHubCommitsResponse = await commitsResponse.json();
    const usersData: GitHubUsersResponse = await usersResponse.json();

    const commits = (commitsData.items || []).map((item) => ({
      message: item.commit?.message || '',
      url: item.html_url || '',
      repository: item.repository?.full_name || '',
    }));

    const users = (usersData.items || []).map((item) => ({
      login: item.login || '',
      url: item.html_url || '',
      avatar: item.avatar_url || '',
    }));

    const count = commits.length + users.length;

    if (count === 0) {
      return res.json({
        commits: [],
        users: [],
        found: false,
        count: 0,
      });
    }

    return res.json({
      commits,
      users,
      found: true,
      count,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return res.status(500).json({ error: message });
  }
});

export default router;
