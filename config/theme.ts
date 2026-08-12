export interface Theme {
  colors: {
    ink: string;
    paper: string;
    grey60: string;
    grey20: string;
    line: string;
    /** Exceção deliberada: só as estrelas da nota. Ver globals.css. */
    star: string;
  };
  fonts: { display: string; body: string };
  tracking: { label: string };
}

export const theme: Theme = {
  colors: {
    ink: '#0A0A0A',
    paper: '#FAF9F7',
    grey60: '#6B6B6B',
    grey20: '#C9C7C4',
    line: '#E8E6E3',
    star: '#E0B44A',
  },
  fonts: {
    display: 'var(--font-display)',
    body: 'var(--font-body)',
  },
  tracking: { label: '0.18em' },
};

export function themeToCssVars(t: Theme): Record<string, string> {
  return {
    '--color-ink': t.colors.ink,
    '--color-paper': t.colors.paper,
    '--color-grey-60': t.colors.grey60,
    '--color-grey-20': t.colors.grey20,
    '--color-line': t.colors.line,
    '--color-star': t.colors.star,
    '--tracking-label': t.tracking.label,
  };
}
