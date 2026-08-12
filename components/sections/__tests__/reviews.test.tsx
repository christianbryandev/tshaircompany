import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Reviews } from '../Reviews';
import { siteConfig } from '@/config/siteConfig';

describe('Reviews', () => {
  it('não publica depoimentos que não foram fornecidos', () => {
    expect(siteConfig.reviews).toEqual([]);
    expect(render(<Reviews />).container.firstChild).toBeNull();
  });
});
