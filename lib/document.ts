import type { ChangeOrder, ChangeOrderItem } from './repository';

export type DocumentItem = {
  position: number;
  description: string;
  quantity: number;
  unitPriceCents: number;
  lineTotalCents: number;
};

export type DocumentData = {
  number: string;
  title: string;
  clientName: string;
  projectName: string;
  description: string;
  currency: 'USD';
  totalCents: number;
  issuedAt: string;
  items: DocumentItem[];
};

type SnapshotShape = {
  number?: string;
  title?: string;
  clientName?: string;
  projectName?: string;
  description?: string;
  currency?: 'USD';
  totalCents?: number;
  issuedAt?: string;
  items?: DocumentItem[];
};

export function resolveDocument(
  order: Pick<
    ChangeOrder,
    | 'number'
    | 'title'
    | 'clientName'
    | 'projectName'
    | 'description'
    | 'currency'
    | 'totalCents'
    | 'sentAt'
    | 'createdAt'
    | 'snapshot'
  >,
  items: ChangeOrderItem[],
): DocumentData {
  if (order.snapshot) {
    try {
      const snapshot = JSON.parse(order.snapshot) as SnapshotShape;
      if (snapshot && Array.isArray(snapshot.items)) {
        return {
          number: snapshot.number ?? order.number,
          title: snapshot.title ?? order.title,
          clientName: snapshot.clientName ?? order.clientName,
          projectName: snapshot.projectName ?? order.projectName,
          description: snapshot.description ?? '',
          currency: snapshot.currency ?? 'USD',
          totalCents: snapshot.totalCents ?? order.totalCents,
          issuedAt: snapshot.issuedAt ?? order.sentAt ?? order.createdAt,
          items: snapshot.items.map((item, index) => ({
            position: item.position ?? index + 1,
            description: item.description,
            quantity: item.quantity,
            unitPriceCents: item.unitPriceCents,
            lineTotalCents: item.lineTotalCents,
          })),
        };
      }
    } catch {
      // Fall back to live rows; integrity verification reports the mismatch.
    }
  }

  return {
    number: order.number,
    title: order.title,
    clientName: order.clientName,
    projectName: order.projectName,
    description: order.description ?? '',
    currency: order.currency,
    totalCents: order.totalCents,
    issuedAt: order.sentAt ?? order.createdAt,
    items: items
      .slice()
      .sort((a, b) => a.position - b.position)
      .map((item) => ({
        position: item.position,
        description: item.description,
        quantity: item.quantity,
        unitPriceCents: item.unitPriceCents,
        lineTotalCents: item.lineTotalCents,
      })),
  };
}
