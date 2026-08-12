import { describe, it, expect } from 'vitest';
import { siteConfig } from '../siteConfig';

describe('siteConfig — TS Hair Company', () => {
  it('usa o WhatsApp informado pelo salão', () => {
    expect(siteConfig.contact.whatsapp).toBe('5516992371386');
  });

  it('usa o endereço da Vila Virgínia', () => {
    expect(siteConfig.contact.address.mapsQuery).toContain('Av. Pio XII, 1110');
    expect(siteConfig.contact.address.district).toBe('Vila Virgínia');
  });

  it('tem seis serviços de cabelo', () => {
    expect(siteConfig.services).toHaveLength(6);
    expect(siteConfig.services.map((service) => service.slug)).toEqual([
      'cachos', 'loiros', 'cortes', 'iluminacao', 'finalizacao', 'coloracao',
    ]);
  });

  it('fecha segunda e domingo, abre 09:00-18:00 de terça a sábado', () => {
    expect(siteConfig.businessHours[0]).toBeNull();
    expect(siteConfig.businessHours[1]).toBeNull();
    for (const day of [2, 3, 4, 5, 6] as const) {
      expect(siteConfig.businessHours[day]).toEqual({ open: '09:00', close: '18:00' });
    }
  });

  it('exibe a reputação pública sem arredondar a nota para cinco', () => {
    expect(siteConfig.socialProof.rating).toBe('4,7');
    expect(siteConfig.socialProof.reviewCount).toBe(100);
    expect(siteConfig.sections.socialProof.countPrefix).toBe('+ de');
  });

  it('não inventa profissionais nem depoimentos', () => {
    expect(siteConfig.professionals).toEqual([]);
    expect(siteConfig.reviews).toEqual([]);
  });

  it('tem três clipes no hero e mantém a dimensão real', () => {
    expect(siteConfig.heroClips).toHaveLength(3);
    expect(siteConfig.heroClips[0]).toMatchObject({ width: 720, height: 960 });
  });
});
