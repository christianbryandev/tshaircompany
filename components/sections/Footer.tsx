import { siteConfig } from '@/config/siteConfig';
import { Logo } from '@/components/ui/Logo';

export function Footer() {
  const { brand, contact } = siteConfig;
  const { address } = contact;

  return (
    <footer className="bg-ink px-6 py-16 text-paper md:px-10">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-10 border-b border-paper/15 pb-12 md:grid-cols-3">
          <Logo variant="white" className="h-7 w-auto" />

          <address className="not-italic text-sm leading-relaxed text-grey-20">
            {address.street}
            <br />
            {address.district}, {address.city}/{address.state}
          </address>

          <div className="flex flex-col gap-2 text-sm text-grey-20">
            <a
              href={`https://wa.me/${contact.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center transition-colors hover:text-paper"
            >
              {contact.whatsappDisplay}
            </a>
            <a
              href={`https://instagram.com/${contact.instagram}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center transition-colors hover:text-paper"
            >
              @{contact.instagram}
            </a>
          </div>
        </div>

        <p className="pt-8 text-[0.6rem] uppercase tracking-[var(--tracking-label)] text-grey-20">
          {brand.name}
        </p>
      </div>
    </footer>
  );
}
