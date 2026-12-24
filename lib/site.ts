export const SITE_NAME = 'ScopeSeal';
export const SITE_TAGLINE = 'Change order approval for service SMBs';
export const SITE_DESCRIPTION =
  'ScopeSeal turns scope creep into a clear, timestamped change-order approval your customer can sign from their phone — no account required.';

export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  const base = configured && configured.length > 0 ? configured : 'https://scopeseal.app';
  return base.replace(/\/+$/, '');
}
