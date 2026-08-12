import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Location } from '../Location';
import { InstagramStrip } from '../InstagramStrip';
import { Footer } from '../Footer';
import { siteConfig } from '@/config/siteConfig';

describe('Location', () => {
  it('mostra o endereço completo', () => {
    render(<Location />);
    expect(screen.getByText(siteConfig.contact.address.street)).toBeInTheDocument();
    expect(screen.getByText(/Vila Virgínia/)).toBeInTheDocument();
  });

  it('carrega o mapa em lazy e em escala de cinza', () => {
    const { container } = render(<Location />);
    const iframe = container.querySelector('iframe')!;
    expect(iframe).toHaveAttribute('loading', 'lazy');
    expect(iframe.className).toContain('grayscale');
  });

  it('mostra o horário certo ao lado de cada dia', () => {
    const { container } = render(<Location />);
    const { weekdays } = siteConfig.sections;
    const { closedLabel } = siteConfig.sections.location;

    for (let day = 0; day < 7; day += 1) {
      const hours = siteConfig.businessHours[day as 0 | 1 | 2 | 3 | 4 | 5 | 6];
      const esperado = hours ? `${hours.open} às ${hours.close}` : closedLabel;

      const dt = Array.from(container.querySelectorAll('dt')).find(
        (el) => el.textContent?.trim() === weekdays[day],
      );
      expect(dt, `linha ausente para ${weekdays[day]}`).toBeTruthy();
      expect(dt!.nextElementSibling?.textContent?.trim()).toBe(esperado);
    }
  });
});

describe('InstagramStrip', () => {
  it('linka para o perfil real', () => {
    render(<InstagramStrip />);
    const link = screen.getByRole('link', { name: new RegExp(siteConfig.contact.instagram) });
    expect(link).toHaveAttribute(
      'href',
      `https://instagram.com/${siteConfig.contact.instagram}`,
    );
  });
});

describe('Footer', () => {
  it('mostra WhatsApp com link wa.me', () => {
    render(<Footer />);
    const link = screen.getByRole('link', { name: siteConfig.contact.whatsappDisplay });
    expect(link.getAttribute('href')).toContain(`wa.me/${siteConfig.contact.whatsapp}`);
  });

  it('não inventa direitos autorais de outra marca', () => {
    const { container } = render(<Footer />);
    expect(container.textContent).toContain(siteConfig.brand.name);
  });
});
