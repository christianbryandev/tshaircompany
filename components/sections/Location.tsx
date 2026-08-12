import { siteConfig } from '@/config/siteConfig';
import { SectionLabel } from '@/components/ui/SectionLabel';
import type { Weekday } from '@/config/types';

const ORDER: Weekday[] = [1, 2, 3, 4, 5, 6, 0];

export function Location() {
  const { address } = siteConfig.contact;
  const { businessHours, sections } = siteConfig;
  const { location, weekdays } = sections;
  const query = encodeURIComponent(address.mapsQuery);

  return (
    <section id="localizacao" className="section-pad bg-paper">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-6 md:grid-cols-12 md:px-10">
        <div className="md:col-span-5">
          <SectionLabel className="text-grey-60">{location.label}</SectionLabel>

          <address className="mt-8 not-italic">
            <p className="text-display-sm max-w-[14ch]">{address.street}</p>
            <p className="mt-4 text-sm text-grey-60">
              {address.district}, {address.city}/{address.state}
            </p>
          </address>

          <dl className="mt-12 border-t border-line">
            {ORDER.map((day) => {
              const hours = businessHours[day];
              return (
                <div key={day} className="flex justify-between border-b border-line py-3">
                  <dt className="text-[0.65rem] uppercase tracking-[var(--tracking-label)] text-grey-60">
                    {weekdays[day]}
                  </dt>
                  <dd className="text-[0.65rem] uppercase tracking-[var(--tracking-label)]">
                    {hours ? `${hours.open} às ${hours.close}` : location.closedLabel}
                  </dd>
                </div>
              );
            })}
          </dl>

          <a
            href={`https://www.google.com/maps/search/?api=1&query=${query}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-10 inline-flex min-h-[44px] items-center border-b border-ink text-[0.65rem] uppercase tracking-[var(--tracking-label)]"
          >
            {location.directionsLabel}
          </a>
        </div>

        <div className="md:col-span-6 md:col-start-7">
          <iframe
            title={`${location.mapTitlePrefix}: ${siteConfig.brand.name}`}
            src={`https://maps.google.com/maps?q=${query}&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            /* O mapa segue em cinza: o embed do Google e colorido e brigaria
               com a paleta. Fotos e videos de trabalho ficam em cor real. */
            className="h-[420px] w-full grayscale contrast-[1.05] md:h-[560px]"
          />
        </div>
      </div>
    </section>
  );
}
