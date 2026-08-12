import type { BusinessHours, DayHours, Weekday } from '@/config/types';

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function toHHMM(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function hoursForDate(date: Date, hours: BusinessHours): DayHours | null {
  return hours[date.getDay() as Weekday] ?? null;
}

export function isOpenOn(date: Date, hours: BusinessHours): boolean {
  return hoursForDate(date, hours) !== null;
}

export function generateTimeSlots(day: DayHours, stepMinutes: number): string[] {
  const slots: string[] = [];
  const close = toMinutes(day.close);
  for (let t = toMinutes(day.open); t < close; t += stepMinutes) {
    slots.push(toHHMM(t));
  }
  return slots;
}

export function slotsForDate(
  date: Date,
  hours: BusinessHours,
  stepMinutes: number,
): string[] {
  const day = hoursForDate(date, hours);
  return day ? generateTimeSlots(day, stepMinutes) : [];
}

export function nextOpenDate(from: Date, hours: BusinessHours): Date {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  for (let i = 0; i < 7; i += 1) {
    if (isOpenOn(d, hours)) return d;
    d.setDate(d.getDate() + 1);
  }
  return d;
}

export function toDateInputValue(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Constrói por componentes: `new Date("2026-08-11")` seria lido como UTC. */
export function parseDateInputValue(value: string): Date {
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function formatDateBR(date: Date): string {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${d}/${m}/${date.getFullYear()}`;
}

/**
 * Os próximos `quantidade` dias em que o estabelecimento abre, a partir de
 * `from` (incluindo o próprio dia, se aberto).
 *
 * Existe porque `<input type="date">` não sabe desabilitar dias específicos:
 * sem isto a visitante escolhe uma segunda-feira, recebe "estamos fechados" e
 * precisa tentar de novo às cegas.
 */
export function nextOpenDates(
  from: Date,
  hours: BusinessHours,
  quantidade: number,
): Date[] {
  const dias: Date[] = [];
  const cursor = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  // Teto de segurança: uma semana por dia procurado nunca estoura, e impede
  // laço infinito se `hours` não tiver nenhum dia aberto.
  const limite = quantidade * 7 + 7;

  for (let i = 0; i < limite && dias.length < quantidade; i += 1) {
    if (isOpenOn(cursor, hours)) {
      dias.push(new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate()));
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return dias;
}
