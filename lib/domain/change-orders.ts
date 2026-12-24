import { createHash, randomBytes } from 'node:crypto';
import { z } from 'zod';

export type ChangeOrderStatus =
  | 'draft'
  | 'sent'
  | 'approved'
  | 'declined'
  | 'void';

export type DraftItemInput = {
  description: string;
  quantity: number;
  unitPriceCents: number;
};

export type DraftInput = {
  title: string;
  clientName: string;
  clientEmail?: string | null;
  projectName: string;
  description?: string | null;
  items: DraftItemInput[];
};

export type ValidatedDraft = {
  title: string;
  clientName: string;
  clientEmail?: string;
  projectName: string;
  description?: string;
  items: DraftItemInput[];
  totalCents: number;
};

export type DecisionInput = {
  decision: 'approved' | 'declined';
  name: string;
  consent?: boolean;
  comment?: string | null;
};

export type ValidatedDecision = {
  decision: 'approved' | 'declined';
  name: string;
  consent?: boolean;
  comment?: string;
};

export type ValidationIssue = {
  path: string;
  message: string;
};

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; errors: ValidationIssue[] };

export type Totals = {
  lineTotalsCents: number[];
  totalCents: number;
};

export const MAX_QUANTITY = 999;
export const MAX_UNIT_PRICE_CENTS = 9_999_999;

export function computeTotals(
  items: ReadonlyArray<{ quantity: number; unitPriceCents: number }>,
): Totals {
  let totalCents = 0;
  const lineTotalsCents = items.map((item, index) => {
    if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > MAX_QUANTITY) {
      throw new RangeError(`Line ${index + 1}: quantity must be an integer from 1 to ${MAX_QUANTITY}`);
    }
    if (
      !Number.isInteger(item.unitPriceCents) ||
      item.unitPriceCents < 0 ||
      item.unitPriceCents > MAX_UNIT_PRICE_CENTS
    ) {
      throw new RangeError(
        `Line ${index + 1}: unit price must be an integer from 0 to ${MAX_UNIT_PRICE_CENTS} cents`,
      );
    }
    const lineTotalCents = item.quantity * item.unitPriceCents;
    totalCents += lineTotalCents;
    return lineTotalCents;
  });

  return { lineTotalsCents, totalCents };
}

function formatZodIssues(error: z.ZodError): ValidationIssue[] {
  return error.issues.map((issue) => ({
    path: issue.path.map(String).join('.'),
    message: issue.message,
  }));
}

function optionalTrimmed(maxLength: number) {
  return z.preprocess(
    (value) => {
      if (value === undefined || value === null) return undefined;
      if (typeof value === 'string') {
        const trimmed = value.trim();
        return trimmed === '' ? undefined : trimmed;
      }
      return value;
    },
    z.string().max(maxLength).optional(),
  );
}

const optionalEmail = z.preprocess(
  (value) => {
    if (value === undefined || value === null) return undefined;
    if (typeof value === 'string') {
      const trimmed = value.trim();
      return trimmed === '' ? undefined : trimmed;
    }
    return value;
  },
  z
    .string()
    .max(254)
    .refine(
      (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
      'Invalid email address',
    )
    .optional(),
);

const draftItemSchema = z.object({
  description: z.string().trim().min(1).max(200),
  quantity: z.number().int().min(1).max(MAX_QUANTITY),
  unitPriceCents: z.number().int().min(0).max(MAX_UNIT_PRICE_CENTS),
});

const draftSchema = z.object({
  title: z.string().trim().min(3).max(120),
  clientName: z.string().trim().min(1).max(120),
  clientEmail: optionalEmail,
  projectName: z.string().trim().min(1).max(120),
  description: optionalTrimmed(2000),
  items: z.array(draftItemSchema).min(1).max(25),
});

export function validateDraft(
  input: unknown,
  options: { requirePositiveTotal?: boolean } = {},
): ValidationResult<ValidatedDraft> {
  const parsed = draftSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, errors: formatZodIssues(parsed.error) };
  }

  const { items, ...rest } = parsed.data;
  const totals = computeTotals(items);
  if (options.requirePositiveTotal && totals.totalCents <= 0) {
    return {
      ok: false,
      errors: [{ path: 'items', message: 'Total must be greater than $0 before sending' }],
    };
  }

  return {
    ok: true,
    data: {
      ...rest,
      items,
      totalCents: totals.totalCents,
    } as ValidatedDraft,
  };
}

const decisionSchema = z
  .object({
    decision: z.enum(['approved', 'declined']),
    name: z.string().trim().min(2).max(120),
    consent: z.boolean().optional(),
    comment: optionalTrimmed(1000),
  })
  .superRefine((value, ctx) => {
    if (value.decision === 'approved' && value.consent !== true) {
      ctx.addIssue({
        code: 'custom',
        path: ['consent'],
        message: 'Consent is required to approve this change order',
      });
    }
  });

export function validateDecision(input: unknown): ValidationResult<ValidatedDecision> {
  const parsed = decisionSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, errors: formatZodIssues(parsed.error) };
  }
  return { ok: true, data: parsed.data as ValidatedDecision };
}

const ALLOWED_TRANSITIONS: Record<ChangeOrderStatus, readonly ChangeOrderStatus[]> = {
  draft: ['sent'],
  sent: ['approved', 'declined', 'void'],
  approved: [],
  declined: [],
  void: [],
};

export function canTransition(from: ChangeOrderStatus, to: ChangeOrderStatus): boolean {
  return ALLOWED_TRANSITIONS[from]?.includes(to) ?? false;
}

export function evaluateSend(
  status: ChangeOrderStatus,
): 'send' | 'idempotent' | 'reject' {
  if (status === 'draft') return 'send';
  if (status === 'sent') return 'idempotent';
  return 'reject';
}

export function generatePublicToken(): string {
  return randomBytes(32).toString('base64url');
}

export function isValidPublicToken(token: unknown): token is string {
  return typeof token === 'string' && /^[A-Za-z0-9_-]{43}$/.test(token);
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function formatChangeOrderNumber(uuid: string): string {
  if (!UUID_PATTERN.test(uuid)) {
    throw new Error('Cannot derive a change order number from an invalid UUID');
  }
  return `CO-${uuid.slice(0, 8).toUpperCase()}`;
}

export function hashIpAddress(ip: string, salt: string): string {
  return createHash('sha256').update(`${ip}${salt}`, 'utf8').digest('hex');
}

export function truncateUserAgent(userAgent: string | null | undefined): string {
  return (userAgent ?? '').slice(0, 300);
}

export type SnapshotItem = {
  position: number;
  description: string;
  quantity: number;
  unitPriceCents: number;
  lineTotalCents: number;
};

export type Snapshot = {
  version: 1;
  changeOrderId: string;
  number: string;
  title: string;
  clientName: string;
  projectName: string;
  description: string;
  currency: 'USD';
  items: SnapshotItem[];
  totalCents: number;
  issuedAt: string;
};

export type BuildSnapshotInput = {
  changeOrderId: string;
  number: string;
  title: string;
  clientName: string;
  projectName: string;
  description?: string | null;
  items: ReadonlyArray<DraftItemInput>;
  issuedAt: string | Date;
};

export type BuiltSnapshot = {
  snapshot: Snapshot;
  canonicalJson: string;
  snapshotSha256: string;
};

export function canonicalizeSnapshot(snapshot: Snapshot): string {
  return JSON.stringify({
    version: snapshot.version,
    changeOrderId: snapshot.changeOrderId,
    number: snapshot.number,
    title: snapshot.title,
    clientName: snapshot.clientName,
    projectName: snapshot.projectName,
    description: snapshot.description,
    currency: snapshot.currency,
    items: snapshot.items.map((item) => ({
      position: item.position,
      description: item.description,
      quantity: item.quantity,
      unitPriceCents: item.unitPriceCents,
      lineTotalCents: item.lineTotalCents,
    })),
    totalCents: snapshot.totalCents,
    issuedAt: snapshot.issuedAt,
  });
}

export function buildSnapshot(input: BuildSnapshotInput): BuiltSnapshot {
  const totals = computeTotals(input.items);
  const snapshot: Snapshot = {
    version: 1,
    changeOrderId: input.changeOrderId,
    number: input.number,
    title: input.title,
    clientName: input.clientName,
    projectName: input.projectName,
    description: input.description?.trim() ?? '',
    currency: 'USD',
    items: input.items.map((item, index) => ({
      position: index + 1,
      description: item.description,
      quantity: item.quantity,
      unitPriceCents: item.unitPriceCents,
      lineTotalCents: totals.lineTotalsCents[index],
    })),
    totalCents: totals.totalCents,
    issuedAt: input.issuedAt instanceof Date ? input.issuedAt.toISOString() : input.issuedAt,
  };
  const canonicalJson = canonicalizeSnapshot(snapshot);
  const snapshotSha256 = createHash('sha256').update(canonicalJson, 'utf8').digest('hex');
  return { snapshot, canonicalJson, snapshotSha256 };
}

export function hashSnapshot(snapshot: Snapshot): string {
  return createHash('sha256').update(canonicalizeSnapshot(snapshot), 'utf8').digest('hex');
}

export function verifySnapshot(
  input: unknown,
  expectedSha256: string,
): { ok: boolean; actualSha256: string } {
  let snapshot: Snapshot;
  if (typeof input === 'string') {
    try {
      snapshot = JSON.parse(input) as Snapshot;
    } catch {
      return { ok: false, actualSha256: '' };
    }
  } else {
    snapshot = input as Snapshot;
  }

  if (
    snapshot === null ||
    typeof snapshot !== 'object' ||
    !Array.isArray(snapshot.items)
  ) {
    return { ok: false, actualSha256: '' };
  }

  try {
    const actualSha256 = createHash('sha256')
      .update(canonicalizeSnapshot(snapshot), 'utf8')
      .digest('hex');
    return { ok: actualSha256 === expectedSha256, actualSha256 };
  } catch {
    return { ok: false, actualSha256: '' };
  }
}
