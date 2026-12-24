import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import robots from '@/app/robots';
import sitemap from '@/app/sitemap';
import { GET as getLlmsTxt } from '@/app/llms.txt/route';
import { metadata as approveMetadata } from '@/app/approve/[token]/page';

const ORIGINAL_APP_URL = process.env.NEXT_PUBLIC_APP_URL;
const TEST_APP_URL = 'https://scopeseal.test';

beforeAll(() => {
  process.env.NEXT_PUBLIC_APP_URL = TEST_APP_URL;
});

afterAll(() => {
  if (ORIGINAL_APP_URL === undefined) {
    delete process.env.NEXT_PUBLIC_APP_URL;
  } else {
    process.env.NEXT_PUBLIC_APP_URL = ORIGINAL_APP_URL;
  }
});

describe('technical SEO routes', () => {
  it('serves robots.txt allowing AI and standard crawlers while blocking private paths', () => {
    const result = robots();
    const rules = Array.isArray(result.rules) ? result.rules : [result.rules];

    for (const agent of [
      'GPTBot',
      'ClaudeBot',
      'PerplexityBot',
      'Google-Extended',
      'Googlebot',
      'Bingbot',
      '*',
    ]) {
      const rule = rules.find((entry) => entry.userAgent === agent);
      expect(rule, `missing rule for ${agent}`).toBeDefined();
      expect(rule?.allow).toBe('/');
      expect(rule?.disallow).toEqual(
        expect.arrayContaining(['/api/', '/dashboard/']),
      );
    }

    expect(result.sitemap).toBe(`${TEST_APP_URL}/sitemap.xml`);
  });

  it('serves sitemap.xml with only public indexable URLs', () => {
    const entries = sitemap();
    const urls = entries.map((entry) => entry.url);

    expect(urls).toEqual([`${TEST_APP_URL}/`, `${TEST_APP_URL}/login`]);
    expect(urls.some((url) => url.includes('/dashboard'))).toBe(false);
    expect(urls.some((url) => url.includes('/approve'))).toBe(false);
    expect(urls.some((url) => url.includes('/api/'))).toBe(false);
  });

  it('serves llms.txt as structured markdown describing product, workflow, pricing, and demo', async () => {
    const response = await getLlmsTxt();

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/markdown');

    const body = await response.text();
    expect(body).toContain('# ScopeSeal');
    expect(body).toContain('## How it works');
    expect(body).toContain('## Pricing');
    expect(body).toContain('## Demo');
    expect(body).toContain('$39/month');
    expect(body).toContain('$99/month');
    expect(body).toContain(`${TEST_APP_URL}/login`);
    expect(body).not.toContain('/approve/');
  });

  it('marks private approval pages as noindex and nofollow', () => {
    expect(approveMetadata.robots).toMatchObject({
      index: false,
      follow: false,
    });
  });
});
