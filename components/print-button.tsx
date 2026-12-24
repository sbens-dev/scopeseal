'use client';

type PrintButtonProps = {
  className?: string;
};

export function PrintButton({ className = '' }: PrintButtonProps) {
  return (
    <button
      type="button"
      className={`btn btn-secondary ${className}`}
      onClick={() => window.print()}
    >
      Print
    </button>
  );
}
