import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Transformations } from '../Transformations';
import { siteConfig } from '@/config/siteConfig';

describe('Transformations', () => {
  it('não renderiza a seção sem pares de antes e depois fornecidos', () => {
    expect(siteConfig.transformations).toEqual([]);
    expect(render(<Transformations />).container.firstChild).toBeNull();
  });
});
