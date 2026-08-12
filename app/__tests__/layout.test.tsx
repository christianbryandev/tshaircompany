import { describe, it, expect } from 'vitest';
import { metadata } from '../layout';
import { siteConfig } from '@/config/siteConfig';

describe('metadata', () => {
  it('usa o nome da marca vindo do config', () => {
    expect(String(metadata.title)).toContain(siteConfig.brand.name);
  });

  it('inclui a localização no título', () => {
    expect(String(metadata.title)).toContain(siteConfig.contact.address.city);
  });

  it('deriva a descrição da lista de serviços do config', () => {
    const joined = siteConfig.services.map((s) => s.name).join(', ');
    expect(String(metadata.description)).toContain(joined);
  });
});
