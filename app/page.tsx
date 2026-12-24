import type { Metadata } from 'next';
import Link from 'next/link';
import { getDb, getSampleApprovalToken } from '@/lib/repository';
import { DEMO_WORKSPACE_ID } from '@/lib/seed';
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, getSiteUrl } from '@/lib/site';
import { LiveApprovalPreview } from '@/components/live-approval-preview';

export const dynamic = 'force-dynamic';

const HOME_TITLE = `${SITE_NAME} — ${SITE_TAGLINE}`;

export const metadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: SITE_DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    siteName: SITE_NAME,
    title: HOME_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: 'summary_large_image',
    title: HOME_TITLE,
    description: SITE_DESCRIPTION,
  },
};

const FAQ_ITEMS = [
  {
    question: 'What is ScopeSeal?',
    answer:
      'ScopeSeal is a mobile-first change-order approval tool for US service SMBs such as HVAC, plumbing, electrical, and landscaping businesses. It turns extra scope into a clear, timestamped record your customer can approve from their phone.',
  },
  {
    question: 'How does change-order approval work?',
    answer:
      'Write the extra scope and price, send a private approval link by text or email, and your customer approves or declines without creating an account. Sending freezes a canonical snapshot, and ScopeSeal verifies its SHA-256 hash when recording the decision.',
  },
  {
    question: 'Do clients need an account to approve a change order?',
    answer:
      'No. Clients open a private approval link, review the frozen scope and total, and approve or decline from their mobile browser. Only the business owner signs in to ScopeSeal.',
  },
  {
    question: 'How much does ScopeSeal cost?',
    answer:
      'Solo is $39/month ($390/year) for 1 user and unlimited change orders. Team is $99/month ($990/year) for up to 5 users, a shared workspace, and dashboard totals. Annual billing is two months free, and no credit card is required for the pilot.',
  },
  {
    question: 'Does ScopeSeal process payments or charge interest?',
    answer:
      'No. ScopeSeal revenue comes from subscriptions only. It does not provide payment processing, lending, interest, or late fees.',
  },
];

export default function HomePage() {
  const token = getSampleApprovalToken(getDb(), DEMO_WORKSPACE_ID);
  const sampleHref = token ? `/approve/${token}` : '/login';
  const siteUrl = getSiteUrl();

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: SITE_NAME,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web, iOS, Android',
        url: `${siteUrl}/`,
        description: SITE_DESCRIPTION,
        featureList: [
          'Mobile-first change order creation',
          'Private approval links with no client account',
          'Frozen document snapshot with SHA-256 integrity verification',
          'Timestamped approval and decline receipts',
          'Owner dashboard with totals and average approval time',
        ],
        offers: [
          {
            '@type': 'Offer',
            name: 'Solo',
            price: '39',
            priceCurrency: 'USD',
            url: `${siteUrl}/#pricing`,
            description:
              '1 user, unlimited change orders, public approval links, and audit receipts. $390/year with two months free.',
          },
          {
            '@type': 'Offer',
            name: 'Team',
            price: '99',
            priceCurrency: 'USD',
            url: `${siteUrl}/#pricing`,
            description:
              'Up to 5 users, shared workspace, dashboard totals, public approval links, and audit receipts. $990/year with two months free.',
          },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: FAQ_ITEMS.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      },
    ],
  };

  return (
    <div className="min-h-screen bg-paper text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
        }}
      />

      <header className="sticky top-0 z-30 border-b border-line-strong bg-surface/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="group inline-flex min-h-11 items-center gap-2.5 font-serif text-2xl leading-none tracking-tight"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-7 w-7 items-center justify-center border border-ink bg-accent font-mono text-[11px] font-bold text-paper"
            >
              S
            </span>
            ScopeSeal
          </Link>
          <nav
            aria-label="Primary"
            className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-medium sm:gap-x-6"
          >
            <a href="#how-it-works" className="link inline-flex min-h-11 items-center">
              How it works
            </a>
            <a href="#pricing" className="link inline-flex min-h-11 items-center">
              Pricing
            </a>
            <a href="#faq" className="link inline-flex min-h-11 items-center">
              FAQ
            </a>
            <Link href="/login" className="btn btn-secondary min-h-11 px-3 py-2">
              Live demo
            </Link>
          </nav>
        </div>
      </header>

      <main id="main-content">
        <section className="blueprint-grid relative border-b border-line-strong">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-px bg-line-strong/60 lg:block"
          />
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-12 sm:px-6 sm:py-20 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14">
            <div>
              <div className="meta-strip">
                <span>Change-order approval</span>
                <span aria-hidden="true">/</span>
                <span>Service SMBs</span>
              </div>
              <h1 className="mt-5 max-w-2xl font-serif text-5xl leading-[0.98] tracking-[-0.02em] sm:text-7xl">
                Get change orders signed before the extra work starts.
              </h1>
              <div className="mt-6 h-px w-24 bg-accent" aria-hidden="true" />
              <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
                ScopeSeal is a mobile-first change-order approval tool for service
                SMBs. It turns scope creep into a clear, timestamped approval your
                customer can sign from their phone — no account required.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link href="/login" className="btn btn-primary w-full sm:w-auto">
                  Open live demo
                </Link>
                <Link href={sampleHref} className="btn btn-secondary w-full sm:w-auto">
                  See a sample approval
                </Link>
              </div>
              <ul className="mt-8 grid max-w-xl gap-2 border-t border-line-strong pt-5 text-sm text-muted sm:grid-cols-2">
                <li className="flex gap-2">
                  <span aria-hidden="true" className="font-mono text-accent">—</span>
                  No client login
                </li>
                <li className="flex gap-2">
                  <span aria-hidden="true" className="font-mono text-accent">—</span>
                  Frozen approval record
                </li>
                <li className="flex gap-2">
                  <span aria-hidden="true" className="font-mono text-accent">—</span>
                  SHA-256 integrity check
                </li>
                <li className="flex gap-2">
                  <span aria-hidden="true" className="font-mono text-accent">—</span>
                  No payments or interest
                </li>
              </ul>
            </div>

            <LiveApprovalPreview />
          </div>
        </section>

        <section id="how-it-works" className="border-b border-line-strong bg-surface">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
            <div className="flex flex-col gap-4 border-b border-line-strong pb-8 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <p className="eyebrow">The sequence</p>
                <h2 className="mt-2 font-serif text-4xl leading-[1.05] tracking-tight sm:text-5xl">
                  Write it → Send the link → Get the yes
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-muted sm:text-base">
                ScopeSeal works in three steps: document the extra scope, send a
                private approval link, and record the customer&rsquo;s decision
                with a timestamped, hash-verified receipt.
              </p>
            </div>

            <div className="mt-8 grid gap-px overflow-hidden border border-line-strong bg-line-strong md:grid-cols-3">
              <article className="bg-surface p-6">
                <p className="font-mono text-xs font-semibold tracking-[0.12em] text-accent">
                  01
                </p>
                <h3 className="mt-3 font-serif text-3xl leading-none">Write it</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  Add the extra scope and price in about two minutes from your
                  phone or laptop. Line items and the total calculate as you type.
                </p>
              </article>
              <article className="bg-surface p-6">
                <p className="font-mono text-xs font-semibold tracking-[0.12em] text-accent">
                  02
                </p>
                <h3 className="mt-3 font-serif text-3xl leading-none">Send the link</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  Sending freezes the document snapshot and gives you a private
                  approval link to text or email. No client account needed.
                </p>
              </article>
              <article className="bg-surface p-6">
                <p className="font-mono text-xs font-semibold tracking-[0.12em] text-accent">
                  03
                </p>
                <h3 className="mt-3 font-serif text-3xl leading-none">Get the yes</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  Your customer approves or declines from a mobile page. Both
                  sides keep a timestamped, hash-verified record.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section id="pricing" className="border-b border-line-strong">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
            <div className="max-w-2xl">
              <p className="eyebrow">Plans</p>
              <h2 className="mt-2 font-serif text-4xl leading-[1.05] tracking-tight sm:text-5xl">
                Simple pricing for project-based teams
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
                Annual billing is two months free. No credit card required for
                pilot. Subscription revenue only — no payment processing, lending,
                interest, or late fees.
              </p>
            </div>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              <article className="card p-6 sm:p-8">
                <div className="flex items-baseline justify-between gap-4 border-b border-line-strong pb-4">
                  <h3 className="font-serif text-3xl leading-none">Solo</h3>
                  <span className="font-mono text-xs uppercase tracking-[0.12em] text-muted">
                    1 user
                  </span>
                </div>
                <p className="mt-5 font-mono text-4xl font-semibold tabular-nums tracking-tight">
                  $39<span className="text-base font-normal text-muted">/mo</span>
                </p>
                <p className="mt-4 text-sm leading-relaxed text-muted">
                  1 user, unlimited change orders, public approval links, and audit
                  receipts. Annual billing $390/year — 2 months free.
                </p>
              </article>
              <article className="card relative border-accent p-6 sm:p-8">
                <div className="flex items-baseline justify-between gap-4 border-b border-line-strong pb-4">
                  <h3 className="font-serif text-3xl leading-none">Team</h3>
                  <span className="font-mono text-xs uppercase tracking-[0.12em] text-accent">
                    Up to 5 users
                  </span>
                </div>
                <p className="mt-5 font-mono text-4xl font-semibold tabular-nums tracking-tight">
                  $99<span className="text-base font-normal text-muted">/mo</span>
                </p>
                <p className="mt-4 text-sm leading-relaxed text-muted">
                  Up to 5 users, shared workspace, dashboard totals, public
                  approval links, and audit receipts. Annual billing $990/year — 2
                  months free.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section id="faq" className="border-b border-line-strong bg-surface">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
            <p className="eyebrow">Questions</p>
            <h2 className="mt-2 font-serif text-4xl leading-[1.05] tracking-tight sm:text-5xl">
              Frequently asked questions
            </h2>
            <dl className="mt-8 grid gap-px overflow-hidden border border-line-strong bg-line-strong md:grid-cols-2">
              {FAQ_ITEMS.map((item) => (
                <div key={item.question} className="bg-surface p-6">
                  <dt className="font-semibold leading-snug text-ink">
                    {item.question}
                  </dt>
                  <dd className="mt-2 text-sm leading-relaxed text-muted">
                    {item.answer}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>

      <footer className="bg-surface">
        <div className="mx-auto grid max-w-6xl gap-4 px-4 py-8 text-sm leading-relaxed text-muted sm:px-6">
          <p>
            <strong className="text-ink">Acceptable use:</strong> built for
            permissible service verticals such as HVAC, plumbing, electrical,
            landscaping, janitorial, commercial maintenance, IT/MSP, consulting,
            creative services, and events. Halal-aligned by design, not a religious
            certification. No lending, interest, gambling, alcohol, tobacco, or
            prohibited categories.
          </p>
          <p>
            <strong className="text-ink">Demo credentials:</strong>{' '}
            <code className="font-mono text-xs">demo@scopeseal.app</code> /{' '}
            <code className="font-mono text-xs">ScopeSeal-demo-2026</code>
          </p>
          <p>Built as a 30-minute flagship build.</p>
        </div>
      </footer>
    </div>
  );
}
