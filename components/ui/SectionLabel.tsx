import type { ReactNode } from 'react';

export function SectionLabel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span className={`block text-[0.65rem] uppercase tracking-[var(--tracking-label)] ${className}`}>
      {children}
    </span>
  );
}
