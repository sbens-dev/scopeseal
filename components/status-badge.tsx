import { statusLabel } from '@/lib/format';

type StatusBadgeProps = {
  status: string;
  className?: string;
};

export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const tone =
    status === 'draft'
      ? 'badge-draft'
      : status === 'sent'
        ? 'badge-sent'
        : status === 'approved'
          ? 'badge-approved'
          : status === 'declined'
            ? 'badge-declined'
            : status === 'void'
              ? 'badge-void'
              : 'badge-draft';

  return <span className={`badge ${tone} ${className}`}>{statusLabel(status)}</span>;
}
