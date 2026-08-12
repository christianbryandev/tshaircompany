import { siteConfig } from '@/config/siteConfig';

interface LogoProps {
  variant: 'black' | 'white';
  className?: string;
  priority?: boolean;
}

export function Logo({ variant, className, priority = false }: LogoProps) {
  const { logo, name } = siteConfig.brand;
  return (
    <img
      src={variant === 'white' ? logo.white : logo.black}
      alt={logo.alt || name}
      className={className}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
    />
  );
}
