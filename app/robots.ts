import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/site';

const PRIVATE_PATHS = ['/api/', '/dashboard/'];

function allowPublicWithPrivateBlocked() {
  return {
    allow: '/',
    disallow: PRIVATE_PATHS,
  };
}

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl();

  return {
    rules: [
      { userAgent: 'GPTBot', ...allowPublicWithPrivateBlocked() },
      { userAgent: 'ClaudeBot', ...allowPublicWithPrivateBlocked() },
      { userAgent: 'PerplexityBot', ...allowPublicWithPrivateBlocked() },
      { userAgent: 'Google-Extended', ...allowPublicWithPrivateBlocked() },
      { userAgent: 'Googlebot', ...allowPublicWithPrivateBlocked() },
      { userAgent: 'Bingbot', ...allowPublicWithPrivateBlocked() },
      { userAgent: '*', ...allowPublicWithPrivateBlocked() },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
