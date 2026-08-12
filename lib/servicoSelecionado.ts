/**
 * Ponte entre a lista de serviços e o formulário de agendamento.
 *
 * O link de cada serviço aponta para `#agendamento`, então continua levando ao
 * formulário mesmo sem JavaScript; quando há JS, este evento chega antes e o
 * campo já aparece preenchido — a visitante não precisa procurar o serviço que
 * acabou de ver na lista.
 */
export const EVENTO_SERVICO = 'agendamento:servico-selecionado';

export function anunciarServicoSelecionado(nome: string): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<string>(EVENTO_SERVICO, { detail: nome }));
}

export function ouvirServicoSelecionado(
  aoSelecionar: (nome: string) => void,
): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (e: Event) => {
    const nome = (e as CustomEvent<string>).detail;
    if (typeof nome === 'string' && nome.length > 0) aoSelecionar(nome);
  };
  window.addEventListener(EVENTO_SERVICO, handler);
  return () => window.removeEventListener(EVENTO_SERVICO, handler);
}
