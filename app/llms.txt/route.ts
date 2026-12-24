import { SITE_DESCRIPTION, getSiteUrl } from '@/lib/site';

export const dynamic = 'force-static';

export function GET() {
  const baseUrl = getSiteUrl();

  const body = `# ScopeSeal

> ${SITE_DESCRIPTION}

ScopeSeal is a mobile-first change-order approval tool for US service SMBs such as HVAC, plumbing, electrical, landscaping, janitorial, commercial maintenance, IT/MSP, consulting, creative services, and events. It helps project-based teams document extra scope, send a private approval link, and keep a timestamped, hash-verified record.

## How it works

1. Write it: Add the extra scope, line items, and price from a phone or laptop. Line totals and the change-order total calculate live.
2. Send the link: Sending freezes a canonical snapshot of the change order and creates a private approval link the business can text or email. Clients do not need an account.
3. Get the yes: The customer reviews the frozen scope and total, then approves or declines from a mobile page. ScopeSeal records the decision timestamp and SHA-256 snapshot integrity check for both sides.

## Pricing

- Solo: $39/month or $390/year (two months free) for 1 user, unlimited change orders, public approval links, and audit receipts.
- Team: $99/month or $990/year (two months free) for up to 5 users, a shared workspace, dashboard totals, public approval links, and audit receipts.
- Billing is subscription revenue only. ScopeSeal does not provide payment processing, lending, interest, or late fees. No credit card is required for the pilot.

## Demo

- Live demo: ${baseUrl}/login
- Demo credentials: demo@scopeseal.app / ScopeSeal-demo-2026
- Sample approval: open the live demo workspace and copy the sent change order's approval link.

## Links

- Home: ${baseUrl}/
- Login: ${baseUrl}/login
- Sitemap: ${baseUrl}/sitemap.xml
- Robots: ${baseUrl}/robots.txt

## Notes

- Private workspaces (/dashboard/) and API routes (/api/) are not intended for indexing.
- Private client approval links are noindex and nofollow.
- ScopeSeal is Halal-aligned by design, not a religious certification, and excludes lending, interest, gambling, alcohol, tobacco, and prohibited categories.
`;

  return new Response(body, {
    headers: {
      'content-type': 'text/markdown; charset=utf-8',
      'cache-control': 'public, max-age=3600',
    },
  });
}
