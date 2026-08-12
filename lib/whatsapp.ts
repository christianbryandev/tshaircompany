export interface BookingRequest {
  name: string;
  service: string;
  /** Já formatada em pt-BR (DD/MM/AAAA). */
  date: string;
  time: string;
  professional?: string;
}

/**
 * Substituição em passada única. Trocar token a token re-escaneia o texto já
 * substituído: um nome digitado como "{servico}" viraria o nome do serviço, e
 * um nome "{nome}" sobreviveria como placeholder literal. O callback do
 * `replace` nunca tem seu retorno re-escaneado, e também não interpreta `$&`.
 */
const TOKEN_PATTERN = /\{(nome|servico|data|horario|profissional)\}/g;

export function buildBookingMessage(
  req: BookingRequest,
  template: string,
): string {
  const professional = req.professional?.trim() ?? '';

  const values: Record<string, string> = {
    nome: req.name,
    servico: req.service,
    data: req.date,
    horario: req.time,
    profissional: professional,
  };

  return template
    .split('\n')
    // Descarta a linha inteira do profissional quando não há um selecionado.
    .filter((line) => professional !== '' || !line.includes('{profissional}'))
    .map((line) => line.replace(TOKEN_PATTERN, (_match, key: string) => values[key] ?? ''))
    .join('\n');
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
