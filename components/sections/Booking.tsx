'use client';

import { useEffect, useMemo, useState } from 'react';
import { siteConfig } from '@/config/siteConfig';
import { buildBookingMessage, buildWhatsAppUrl } from '@/lib/whatsapp';
import {
  slotsForDate, isOpenOn, nextOpenDate, nextOpenDates,
  parseDateInputValue, formatDateBR, toDateInputValue,
} from '@/lib/schedule';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { ouvirServicoSelecionado } from '@/lib/servicoSelecionado';

/*
  `appearance-none` some com o icone de calendario do input[type=date] e com a
  seta do select: sem eles nao ha o que clicar, e o campo parece quebrado.
  `[color-scheme:dark]` faz o browser desenhar esses controles nativos em tema
  escuro, entao o icone fica claro sobre o fundo preto e o calendario abre
  legivel. As options do select sao pintadas pelo sistema, nao pelo CSS do
  pai — sem cor explicita nelas, texto branco cai em fundo branco e a lista
  abre vazia.
*/
const FIELD =
  'w-full min-h-[52px] border-0 border-b border-grey-20 bg-transparent pb-3 ' +
  'text-paper placeholder:text-grey-20 focus:border-paper focus:outline-none ' +
  'rounded-none [color-scheme:dark] disabled:opacity-50';

/** Cor explicita nas options: o dropdown nao herda o tema do <select>. */
const OPTION = 'bg-ink text-paper';

const LABEL =
  'block text-[0.6rem] uppercase tracking-[var(--tracking-label)] text-grey-20 mb-3';

export function Booking() {
  const { services, professionals, businessHours, slotStepMinutes, booking, contact } = siteConfig;
  const copy = siteConfig.sections.booking;

  const [service, setService] = useState('');
  const [date, setDate] = useState(() => toDateInputValue(nextOpenDate(new Date(), businessHours)));
  const [time, setTime] = useState('');
  const [name, setName] = useState('');
  const [professional, setProfessional] = useState('');
  const [error, setError] = useState('');

  // A visitante clicou em "agendar" a partir de um serviço da lista: o campo
  // já vem preenchido para ela não ter que procurar de novo.
  useEffect(() => ouvirServicoSelecionado((nome) => {
    setService(nome);
    setError('');
  }), []);

  const parsedDate = useMemo(() => (date ? parseDateInputValue(date) : null), [date]);
  const closed = parsedDate !== null && !isOpenOn(parsedDate, businessHours);
  const slots = useMemo(
    () => (parsedDate ? slotsForDate(parsedDate, businessHours, slotStepMinutes) : []),
    [parsedDate, businessHours, slotStepMinutes],
  );

  const today = useMemo(() => parseDateInputValue(toDateInputValue(new Date())), []);
  const isPast = parsedDate !== null && parsedDate < today;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!service || !name.trim() || !time || !parsedDate || closed || isPast) {
      setError(copy.errorMessage);
      return;
    }
    setError('');

    const message = buildBookingMessage(
      {
        name: name.trim(),
        service,
        date: formatDateBR(parsedDate),
        time,
        professional: professional || undefined,
      },
      booking.messageTemplate,
    );

    window.open(buildWhatsAppUrl(contact.whatsapp, message), '_blank', 'noopener');
  };

  const todayValue = toDateInputValue(new Date());

  // O seletor nativo de data não desabilita segundas e domingos, então oferece
  // os próximos dias abertos direto — um clique em vez de tentativa e erro.
  const proximosDias = useMemo(
    () => nextOpenDates(new Date(), businessHours, 6),
    [businessHours],
  );

  const clearError = () => {
    if (error) setError('');
  };

  return (
    <section id="agendamento" className="section-pad bg-ink text-paper">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        <div className="grid gap-16 md:grid-cols-12">
          <div className="md:col-span-5">
            <SectionLabel className="text-grey-20">{copy.label}</SectionLabel>
            <h2 className="text-display-sm mt-6 max-w-[12ch]">{copy.headline}</h2>
            <p className="mt-8 max-w-[34ch] text-sm leading-relaxed text-grey-20">
              {booking.disclaimer}
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="md:col-span-6 md:col-start-7">
            <div className="space-y-10">
              <div>
                <label htmlFor="service" className={LABEL}>{copy.serviceLabel}</label>
                <select
                  id="service"
                  className={FIELD}
                  value={service}
                  onChange={(e) => { setService(e.target.value); clearError(); }}
                >
                  <option className={OPTION} value="">{copy.selectPlaceholder}</option>
                  {services.map((s) => (
                    <option className={OPTION} key={s.slug} value={s.name}>{s.name}</option>
                  ))}
                </select>
              </div>

              {professionals.length > 0 && (
                <div>
                  <label htmlFor="professional" className={LABEL}>{copy.professionalLabel}</label>
                  <select
                    id="professional"
                    className={FIELD}
                    value={professional}
                    onChange={(e) => { setProfessional(e.target.value); clearError(); }}
                  >
                    <option className={OPTION} value="">{copy.professionalEmpty}</option>
                    {professionals.map((p) => (
                      <option className={OPTION} key={p.id} value={p.name}>{p.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <span className={LABEL}>{copy.quickDatesLabel}</span>
                <div className="-mt-1 mb-8 flex flex-wrap gap-2">
                  {proximosDias.map((d) => {
                    const valor = toDateInputValue(d);
                    const selecionado = valor === date;
                    return (
                      <button
                        key={valor}
                        type="button"
                        onClick={() => { setDate(valor); setTime(''); clearError(); }}
                        aria-pressed={selecionado}
                        className={`inline-flex min-h-[44px] items-center border px-4 text-[0.65rem] uppercase tracking-[var(--tracking-label)] transition-colors ${
                          selecionado
                            ? 'border-paper bg-paper text-ink'
                            : 'border-grey-20/50 text-paper hover:border-paper'
                        }`}
                      >
                        {siteConfig.sections.weekdays[d.getDay()].slice(0, 3)} {d.getDate()}
                      </button>
                    );
                  })}
                </div>

                <label htmlFor="date" className={LABEL}>{copy.dateLabel}</label>
                <input
                  id="date"
                  type="date"
                  className={FIELD}
                  min={todayValue}
                  value={date}
                  onChange={(e) => { setDate(e.target.value); setTime(''); clearError(); }}
                />
                {closed && (
                  <p className="mt-3 text-xs text-grey-20">
                    {copy.closedMessage}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="time" className={LABEL}>{copy.timeLabel}</label>
                <select
                  id="time"
                  className={FIELD}
                  value={time}
                  disabled={slots.length === 0}
                  onChange={(e) => { setTime(e.target.value); clearError(); }}
                >
                  <option className={OPTION} value="">{copy.selectPlaceholder}</option>
                  {slots.map((slot) => (
                    <option className={OPTION} key={slot} value={slot}>{slot}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="name" className={LABEL}>{copy.nameLabel}</label>
                <input
                  id="name"
                  type="text"
                  className={FIELD}
                  value={name}
                  onChange={(e) => { setName(e.target.value); clearError(); }}
                  placeholder={copy.namePlaceholder}
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="mt-8 text-xs text-paper">{error}</p>
            )}

            <button
              type="submit"
              className="mt-12 min-h-[56px] w-full bg-paper px-10 text-[0.7rem] uppercase tracking-[var(--tracking-label)] text-ink transition-colors duration-500 hover:bg-transparent hover:text-paper hover:outline hover:outline-1 hover:outline-paper"
            >
              {copy.submitLabel}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
