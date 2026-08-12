import type { ReactNode } from 'react';

interface ButtonProps {
  href: string;
  children: ReactNode;
  variant?: 'light' | 'dark';
  className?: string;
}

export function Button({ href, children, variant = 'light', className = '' }: ButtonProps) {
  const base =
    'group relative inline-flex min-h-[52px] items-center justify-center overflow-hidden ' +
    'px-10 text-[0.7rem] uppercase tracking-[var(--tracking-label)] transition-colors duration-500';
  const skin =
    variant === 'light'
      ? 'bg-paper text-ink hover:bg-ink hover:text-paper'
      : 'bg-ink text-paper hover:bg-paper hover:text-ink';

  return (
    <a href={href} className={`${base} ${skin} ${className}`}>
      {children}
    </a>
  );
}
