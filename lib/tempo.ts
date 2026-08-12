/**
 * Anos completos entre `dataISO` (formato `AAAA-MM-DD`) e `hoje`.
 *
 * O config guarda a data de abertura, não o número de anos: um "13 anos"
 * escrito à mão envelhece em silêncio e ninguém lembra de corrigir.
 *
 * Considera o dia do aniversário — em 01/07 ainda são 13 anos se a casa abriu
 * em 07/07; só vira 14 no dia. Arredondar por ano daria um número errado
 * durante meses.
 */
export function anosCompletosDesde(dataISO: string, hoje: Date = new Date()): number {
  const [ano, mes, dia] = dataISO.split('-').map(Number);

  // Comparação por componentes: `new Date("2013-07-07")` é lido como UTC e
  // volta um dia em fuso negativo, o que faria o aniversário virar cedo demais.
  const mesHoje = hoje.getMonth() + 1;
  const diaHoje = hoje.getDate();
  const jaFezAniversario = mesHoje > mes || (mesHoje === mes && diaHoje >= dia);

  const anos = hoje.getFullYear() - ano - (jaFezAniversario ? 0 : 1);
  return Math.max(0, anos);
}
