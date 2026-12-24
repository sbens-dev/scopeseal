import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import {
  buildSnapshot,
  canonicalizeSnapshot,
  canTransition,
  computeTotals,
  evaluateSend,
  formatChangeOrderNumber,
  generatePublicToken,
  hashIpAddress,
  hashSnapshot,
  isValidPublicToken,
  truncateUserAgent,
  validateDecision,
  validateDraft,
  verifySnapshot,
  type ChangeOrderStatus,
  type DraftInput,
  type Snapshot,
} from './change-orders';

const validDraft: DraftInput = {
  title: 'Additional return-air drop',
  clientName: 'Dana Whitfield',
  clientEmail: 'dana@example.com',
  projectName: 'Whitfield kitchen remodel',
  description: 'Install before drywall closes.',
  items: [
    {
      description: 'Additional return-air plenum and 8-inch duct run',
      quantity: 1,
      unitPriceCents: 64000,
    },
    {
      description: 'Drywall patch and paint after install',
      quantity: 1,
      unitPriceCents: 18500,
    },
  ],
};

const snapshotInput = {
  changeOrderId: '7a2e91c4-1111-4222-8333-1234567890ab',
  number: 'CO-7A2E91C4',
  title: 'Additional return-air drop',
  clientName: 'Dana Whitfield',
  projectName: 'Whitfield kitchen remodel',
  description: 'Install before drywall closes.',
  items: [
    {
      description: 'Additional return-air plenum and 8-inch duct run',
      quantity: 1,
      unitPriceCents: 64000,
    },
    {
      description: 'Drywall patch and paint after install',
      quantity: 1,
      unitPriceCents: 18500,
    },
    { description: 'Permit amendment filing', quantity: 1, unitPriceCents: 9500 },
  ],
  issuedAt: '2026-01-01T12:00:00.000Z',
};

describe('computeTotals', () => {
  it('sums line items in integer cents (AC1)', () => {
    const result = computeTotals([
      { quantity: 1, unitPriceCents: 64000 },
      { quantity: 1, unitPriceCents: 18500 },
    ]);

    expect(result).toEqual({
      lineTotalsCents: [64000, 18500],
      totalCents: 82500,
    });
  });

  it('multiplies quantity and supports zero-dollar lines', () => {
    const result = computeTotals([
      { quantity: 3, unitPriceCents: 1250 },
      { quantity: 1, unitPriceCents: 0 },
    ]);

    expect(result.lineTotalsCents).toEqual([3750, 0]);
    expect(result.totalCents).toBe(3750);
  });

  it('rejects zero, negative, fractional, or out-of-range quantities', () => {
    for (const quantity of [0, -1, 1.5, 1000, Number.NaN]) {
      expect(() => computeTotals([{ quantity, unitPriceCents: 100 }])).toThrow();
    }
  });

  it('rejects negative, fractional, or out-of-range unit prices', () => {
    for (const unitPriceCents of [-1, 1.5, 10_000_000, Number.NaN]) {
      expect(() => computeTotals([{ quantity: 1, unitPriceCents }])).toThrow();
    }
  });
});

describe('validateDraft', () => {
  it('accepts a valid payload and trims text fields', () => {
    const result = validateDraft({
      ...validDraft,
      title: '  Additional return-air drop  ',
      clientName: '  Dana Whitfield  ',
      projectName: '  Whitfield kitchen remodel  ',
      clientEmail: '  dana@example.com  ',
      description: '  Install before drywall closes.  ',
      items: [
        {
          description: '  Additional return-air plenum  ',
          quantity: 1,
          unitPriceCents: 64000,
        },
      ],
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.title).toBe('Additional return-air drop');
      expect(result.data.clientName).toBe('Dana Whitfield');
      expect(result.data.projectName).toBe('Whitfield kitchen remodel');
      expect(result.data.clientEmail).toBe('dana@example.com');
      expect(result.data.description).toBe('Install before drywall closes.');
      expect(result.data.items[0].description).toBe('Additional return-air plenum');
    }
  });

  it('normalizes empty optional fields to undefined', () => {
    const result = validateDraft({
      ...validDraft,
      clientEmail: '   ',
      description: '',
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.clientEmail).toBeUndefined();
      expect(result.data.description).toBeUndefined();
    }
  });

  it('reports missing required fields by path', () => {
    const result = validateDraft({
      title: '',
      clientName: '',
      projectName: '',
      items: [],
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      const paths = result.errors.map((error) => error.path);
      expect(paths).toContain('title');
      expect(paths).toContain('clientName');
      expect(paths).toContain('projectName');
      expect(paths).toContain('items');
    }
  });

  it('enforces title, client, project, email, description, and item limits', () => {
    const result = validateDraft({
      title: 'ab',
      clientName: 'x'.repeat(121),
      clientEmail: 'not-an-email',
      projectName: 'p'.repeat(121),
      description: 'd'.repeat(2001),
      items: [
        {
          description: 'i'.repeat(201),
          quantity: 1000,
          unitPriceCents: 10_000_000,
        },
      ],
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      const paths = new Set(result.errors.map((error) => error.path));
      expect(paths).toContain('title');
      expect(paths).toContain('clientName');
      expect(paths).toContain('clientEmail');
      expect(paths).toContain('projectName');
      expect(paths).toContain('description');
      expect(paths).toContain('items.0.description');
      expect(paths).toContain('items.0.quantity');
      expect(paths).toContain('items.0.unitPriceCents');
    }
  });

  it('rejects more than 25 line items', () => {
    const items = Array.from({ length: 26 }, () => ({
      description: 'Extra task',
      quantity: 1,
      unitPriceCents: 1000,
    }));

    const result = validateDraft({ ...validDraft, items });
    expect(result.ok).toBe(false);
  });

  it('accepts a zero total draft but blocks it from being sent', () => {
    const zeroDraft = {
      ...validDraft,
      items: [{ description: 'Warranty adjustment', quantity: 1, unitPriceCents: 0 }],
    };

    const draftResult = validateDraft(zeroDraft);
    expect(draftResult.ok).toBe(true);

    const sendResult = validateDraft(zeroDraft, { requirePositiveTotal: true });
    expect(sendResult.ok).toBe(false);
    if (!sendResult.ok) {
      expect(sendResult.errors.map((error) => error.path)).toContain('items');
    }

    const validSend = validateDraft(validDraft, { requirePositiveTotal: true });
    expect(validSend.ok).toBe(true);
  });
});

describe('validateDecision', () => {
  it('accepts a valid approval with consent', () => {
    const result = validateDecision({
      decision: 'approved',
      name: '  Dana Whitfield  ',
      consent: true,
      comment: '  Go ahead.  ',
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data).toEqual({
        decision: 'approved',
        name: 'Dana Whitfield',
        consent: true,
        comment: 'Go ahead.',
      });
    }
  });

  it('requires exactly true consent for approval', () => {
    for (const consent of [false, undefined]) {
      const result = validateDecision({
        decision: 'approved',
        name: 'Dana Whitfield',
        consent,
      });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.errors.map((error) => error.path)).toContain('consent');
      }
    }
  });

  it('requires a trimmed 2-120 character name for approval and decline', () => {
    for (const name of ['', ' A ', 'x'.repeat(121)]) {
      expect(validateDecision({ decision: 'approved', name, consent: true }).ok).toBe(false);
      expect(validateDecision({ decision: 'declined', name }).ok).toBe(false);
    }
  });

  it('accepts a decline without consent and with an optional comment', () => {
    const result = validateDecision({
      decision: 'declined',
      name: 'Dana Whitfield',
      comment: 'Need to compare with another quote.',
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.decision).toBe('declined');
      expect(result.data.comment).toBe('Need to compare with another quote.');
    }
  });

  it('rejects comments over 1,000 characters', () => {
    const result = validateDecision({
      decision: 'approved',
      name: 'Dana Whitfield',
      consent: true,
      comment: 'x'.repeat(1001),
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.map((error) => error.path)).toContain('comment');
    }
  });
});

describe('canTransition', () => {
  it('allows only the MVP state-machine transitions', () => {
    const allowed: Array<[ChangeOrderStatus, ChangeOrderStatus]> = [
      ['draft', 'sent'],
      ['sent', 'approved'],
      ['sent', 'declined'],
      ['sent', 'void'],
    ];

    for (const [from, to] of allowed) {
      expect(canTransition(from, to)).toBe(true);
    }

    const statuses: ChangeOrderStatus[] = [
      'draft',
      'sent',
      'approved',
      'declined',
      'void',
    ];
    for (const from of statuses) {
      for (const to of statuses) {
        if (!allowed.some(([a, b]) => a === from && b === to)) {
          expect(canTransition(from, to)).toBe(false);
        }
      }
    }
  });

  it('locks terminal states', () => {
    for (const terminal of ['approved', 'declined', 'void'] as const) {
      for (const next of ['draft', 'sent', 'approved', 'declined', 'void'] as const) {
        expect(canTransition(terminal, next)).toBe(false);
      }
    }
  });

  it('treats repeated sends as idempotent rather than a transition', () => {
    expect(evaluateSend('draft')).toBe('send');
    expect(evaluateSend('sent')).toBe('idempotent');
    expect(evaluateSend('approved')).toBe('reject');
    expect(evaluateSend('declined')).toBe('reject');
    expect(evaluateSend('void')).toBe('reject');
  });
});

describe('public tokens', () => {
  it('generates 43-character base64url tokens from 32 random bytes', () => {
    const token = generatePublicToken();

    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(Buffer.from(token, 'base64url')).toHaveLength(32);
    expect(isValidPublicToken(token)).toBe(true);
    expect(generatePublicToken()).not.toBe(token);
  });

  it('rejects malformed tokens', () => {
    expect(isValidPublicToken('')).toBe(false);
    expect(isValidPublicToken('short')).toBe(false);
    expect(isValidPublicToken(`${generatePublicToken()}A`)).toBe(false);
    expect(isValidPublicToken('not+base64url/slash='.repeat(3))).toBe(false);
  });
});

describe('numbering and audit helpers', () => {
  it('derives the change order number from the first 8 uppercase UUID hex chars', () => {
    expect(formatChangeOrderNumber('7a2e91c4-1111-4222-8333-1234567890ab')).toBe(
      'CO-7A2E91C4',
    );
  });

  it('hashes the IP with the salt and never returns the raw IP', () => {
    const hash = hashIpAddress('203.0.113.9', 'test-salt');

    expect(hash).toBe(
      createHash('sha256').update('203.0.113.9test-salt').digest('hex'),
    );
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(hash).not.toContain('203.0.113.9');
  });

  it('truncates user agents to 300 characters', () => {
    expect(truncateUserAgent('x'.repeat(400))).toHaveLength(300);
    expect(truncateUserAgent('Mozilla/5.0')).toBe('Mozilla/5.0');
  });
});

describe('buildSnapshot and canonical JSON', () => {
  it('builds the canonical snapshot shape with 1-based positions', () => {
    const built = buildSnapshot(snapshotInput);

    expect(Object.keys(built.snapshot)).toEqual([
      'version',
      'changeOrderId',
      'number',
      'title',
      'clientName',
      'projectName',
      'description',
      'currency',
      'items',
      'totalCents',
      'issuedAt',
    ]);
    expect(built.snapshot.version).toBe(1);
    expect(built.snapshot.currency).toBe('USD');
    expect(built.snapshot.totalCents).toBe(92000);
    expect(built.snapshot.items).toEqual([
      {
        position: 1,
        description: 'Additional return-air plenum and 8-inch duct run',
        quantity: 1,
        unitPriceCents: 64000,
        lineTotalCents: 64000,
      },
      {
        position: 2,
        description: 'Drywall patch and paint after install',
        quantity: 1,
        unitPriceCents: 18500,
        lineTotalCents: 18500,
      },
      {
        position: 3,
        description: 'Permit amendment filing',
        quantity: 1,
        unitPriceCents: 9500,
        lineTotalCents: 9500,
      },
    ]);
    expect(built.canonicalJson).toBe(
      '{"version":1,"changeOrderId":"7a2e91c4-1111-4222-8333-1234567890ab","number":"CO-7A2E91C4","title":"Additional return-air drop","clientName":"Dana Whitfield","projectName":"Whitfield kitchen remodel","description":"Install before drywall closes.","currency":"USD","items":[{"position":1,"description":"Additional return-air plenum and 8-inch duct run","quantity":1,"unitPriceCents":64000,"lineTotalCents":64000},{"position":2,"description":"Drywall patch and paint after install","quantity":1,"unitPriceCents":18500,"lineTotalCents":18500},{"position":3,"description":"Permit amendment filing","quantity":1,"unitPriceCents":9500,"lineTotalCents":9500}],"totalCents":92000,"issuedAt":"2026-01-01T12:00:00.000Z"}',
    );
    expect(built.snapshotSha256).toBe(
      createHash('sha256').update(built.canonicalJson, 'utf8').digest('hex'),
    );
  });

  it('is stable for identical input and ignores object key insertion order', () => {
    const first = buildSnapshot(snapshotInput);
    const second = buildSnapshot({ ...snapshotInput });
    const reordered = {
      issuedAt: snapshotInput.issuedAt,
      items: snapshotInput.items,
      description: snapshotInput.description,
      projectName: snapshotInput.projectName,
      clientName: snapshotInput.clientName,
      title: snapshotInput.title,
      number: snapshotInput.number,
      changeOrderId: snapshotInput.changeOrderId,
    };
    const third = buildSnapshot(reordered);

    expect(second.snapshotSha256).toBe(first.snapshotSha256);
    expect(third.snapshotSha256).toBe(first.snapshotSha256);
    expect(hashSnapshot(first.snapshot)).toBe(first.snapshotSha256);
  });

  it('changes the hash when any amount, item, description, or metadata changes', () => {
    const base = buildSnapshot(snapshotInput).snapshotSha256;

    const amountChanged = buildSnapshot({
      ...snapshotInput,
      items: [
        { ...snapshotInput.items[0], unitPriceCents: 64001 },
        ...snapshotInput.items.slice(1),
      ],
    }).snapshotSha256;
    const descriptionChanged = buildSnapshot({
      ...snapshotInput,
      description: 'Different scope note',
    }).snapshotSha256;
    const itemChanged = buildSnapshot({
      ...snapshotInput,
      items: snapshotInput.items.slice(0, 2),
    }).snapshotSha256;
    const issuedChanged = buildSnapshot({
      ...snapshotInput,
      issuedAt: '2026-01-01T12:00:01.000Z',
    }).snapshotSha256;

    for (const changed of [amountChanged, descriptionChanged, itemChanged, issuedChanged]) {
      expect(changed).not.toBe(base);
    }
  });

  it('canonicalizes a parsed snapshot back to the same bytes', () => {
    const built = buildSnapshot(snapshotInput);
    const parsed = JSON.parse(built.canonicalJson) as Snapshot;

    expect(canonicalizeSnapshot(parsed)).toBe(built.canonicalJson);
    expect(verifySnapshot(parsed, built.snapshotSha256)).toEqual({
      ok: true,
      actualSha256: built.snapshotSha256,
    });
  });
});

describe('verifySnapshot', () => {
  it('passes for a matching snapshot and hash', () => {
    const built = buildSnapshot(snapshotInput);

    expect(verifySnapshot(built.snapshot, built.snapshotSha256).ok).toBe(true);
    expect(verifySnapshot(built.canonicalJson, built.snapshotSha256).ok).toBe(true);
  });

  it('fails for tampered snapshot content or a wrong hash', () => {
    const built = buildSnapshot(snapshotInput);
    const tampered = {
      ...built.snapshot,
      totalCents: built.snapshot.totalCents + 1,
    };
    const tamperedItems = {
      ...built.snapshot,
      items: built.snapshot.items.map((item, index) =>
        index === 0 ? { ...item, description: 'Tampered scope' } : item,
      ),
    };

    expect(verifySnapshot(tampered, built.snapshotSha256).ok).toBe(false);
    expect(verifySnapshot(tamperedItems, built.snapshotSha256).ok).toBe(false);
    expect(verifySnapshot(built.snapshot, '0'.repeat(64)).ok).toBe(false);
    expect(verifySnapshot('not-json', built.snapshotSha256).ok).toBe(false);
    expect(verifySnapshot(null, built.snapshotSha256).ok).toBe(false);
  });
});
