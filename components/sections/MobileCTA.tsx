'use client';

import { useEffect, useState } from 'react';
import { siteConfig } from '@/config/siteConfig';

export function MobileCTA() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const past = window.scrollY > window.innerHeight * 0.9;
      const booking = document.getElementById('agendamento');
      // Recolhe ao chegar no formulário — evita dois CTAs na mesma tela.
      const atBooking = booking
        ? booking.getBoundingClientRect().top < window.innerHeight * 0.9
        : false;
      setVisible(past && !atBooking);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <a
      href="#agendamento"
      className={`fixed inset-x-0 bottom-0 z-40 flex min-h-[52px] items-center justify-center bg-ink text-[0.7rem] uppercase tracking-[var(--tracking-label)] text-paper transition-transform duration-500 md:hidden ${
        visible ? 'translate-y-0' : 'translate-y-full'
      }`}
    >
      {siteConfig.sections.ctaLabelShort}
    </a>
  );
}
