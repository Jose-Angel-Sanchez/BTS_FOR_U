import type { VercelRequest, VercelResponse } from '@vercel/node';
import { isAuthorizedRefresh } from '../src/auth.js';
import { scrapeBtsImages } from '../src/scraper.js';
import { dedupeByUrl, writeFeedStore } from '../src/store.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST' && req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!isAuthorizedRefresh(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const scraped = await scrapeBtsImages(260);
    const deduped = dedupeByUrl(scraped);
    const saved = await writeFeedStore(deduped);

    return res.status(saved ? 200 : 503).json({
      ok: saved,
      savedAt: new Date().toISOString(),
      count: deduped.length,
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      error: error instanceof Error ? error.message : 'refresh_failed',
    });
  }
}
