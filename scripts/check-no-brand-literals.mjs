import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const DIRS = ['components', 'app', 'lib'];
const CONFIG = 'config/siteConfig.ts';

/**
 * Este guard nao mantem lista de termos da marca. Ele extrai os literais de
 * string do proprio siteConfig e exige que nenhum deles apareca em components,
 * app ou lib. Manter a lista a mao significava edita-la a cada cliente novo, e
 * uma copy acrescentada ao config sem entrada correspondente aqui passava batida.
 *
 * Trocar de cliente agora e trocar o siteConfig: os termos proibidos mudam junto.
 */

/** Literais que sao chave tecnica, nao copy: o componente precisa cita-los. */
function isTechnical(value) {
  if (value.length < 5) return true;
  // Rotas e ancoras: `#agendamento` no config, `id="agendamento"` no componente.
  if (value.startsWith('/') || value.startsWith('#')) return true;
  // Discriminadores em camelCase, como `anosDeCasa`, comparados no componente.
  if (/^[a-z][a-zA-Z0-9]*$/.test(value)) return true;
  // Slugs e ids em kebab ou snake simples: `cortes-curtos`, `hero-1`.
  if (/^[a-z0-9]+([-_][a-z0-9]+)*$/.test(value)) return true;
  // Numeros, horarios e datas.
  if (/^\d{1,7}$/.test(value)) return true;
  if (/^\d{2}:\d{2}$/.test(value)) return true;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return true;
  return false;
}

/**
 * Comentarios sao removidos antes da checagem. O codigo e comentado em
 * portugues, e uma palavra como "Antes" numa explicacao nao e vazamento de
 * copy: sem isso o guard acusaria o proprio comentario que justifica a regra.
 */
function stripComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/(^|[^:])\/\/[^\n]*/g, '$1 ');
}

/** Extrai literais de aspas simples, duplas e template sem interpolacao. */
function extractLiterals(source) {
  const out = new Set();
  const patterns = [/'((?:[^'\\\n]|\\.)*)'/g, /"((?:[^"\\\n]|\\.)*)"/g, /`([^`$\\]*)`/g];
  for (const re of patterns) {
    for (const match of source.matchAll(re)) {
      const value = match[1].replace(/\\'/g, "'").replace(/\\"/g, '"').trim();
      if (value) out.add(value);
    }
  }
  return out;
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Termo com espaco e copy inteira: basta aparecer, em qualquer caixa.
 * Termo de palavra unica exige limite de palavra e caixa exata, senao
 * "Unhas" acusaria qualquer ocorrencia de "unhas" em nome de variavel.
 */
function buildMatcher(term) {
  if (/\s/.test(term)) {
    const re = new RegExp(escapeRegExp(term), 'i');
    return (text) => text.match(re);
  }
  const re = new RegExp(`(?<![\\w-])${escapeRegExp(term)}(?![\\w-])`);
  return (text) => text.match(re);
}

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === '__tests__' || entry.name === 'node_modules') continue;
      files.push(...(await walk(full)));
    } else if (/\.(tsx?|mjs)$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

const configSource = await readFile(CONFIG, 'utf8');
const terms = [...extractLiterals(stripComments(configSource))]
  .filter((value) => !isTechnical(value))
  .map((term) => ({ term, test: buildMatcher(term) }));

if (terms.length === 0) {
  console.error(`Nenhum termo extraido de ${CONFIG} — o guard estaria passando por vacuidade.`);
  process.exit(1);
}

const violations = [];

for (const dir of DIRS) {
  for (const file of await walk(dir)) {
    const rel = file.split(path.sep).join('/');
    const content = stripComments(await readFile(file, 'utf8'));
    for (const { term, test } of terms) {
      if (test(content)) violations.push(`${rel}: "${term}"`);
    }
  }
}

if (violations.length > 0) {
  console.error(
    'Texto do siteConfig escrito à mão fora dele:\n' +
      violations.map((v) => '  ' + v).join('\n') +
      '\n\nUse o valor vindo de siteConfig em vez de repetir a string.',
  );
  process.exit(1);
}

console.log(`OK — ${terms.length} termos do siteConfig, nenhum repetido em ${DIRS.join(', ')}.`);
