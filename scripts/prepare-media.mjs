import { mkdir, readdir, access, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import ffmpegPath from 'ffmpeg-static';
import ffprobeStatic from 'ffprobe-static';
import { PHOTOS, PHOTO_WIDTHS, NEW_PHOTO_DIRS, CLIPS, BEFORE_AFTER, VIDEO_WIDTHS } from './media-manifest.mjs';

const ROOT = process.cwd();
const SRC = path.join(ROOT, 'media-source');
const OUT = path.join(ROOT, 'public', 'media');

const ffprobePath = ffprobeStatic.path;

const run = promisify(execFile);

async function ffmpeg(args) {
  await run(ffmpegPath, ['-y', '-v', 'error', ...args], { maxBuffer: 1024 * 1024 * 64 });
}

/** Duração do vídeo em segundos, via ffprobe. */
async function probeDuration(file) {
  const { stdout } = await run(ffprobePath, [
    '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file,
  ]);
  return Number.parseFloat(stdout.trim());
}

async function exists(p) {
  try { await access(p); return true; } catch { return false; }
}

async function ensureDir(p) {
  await mkdir(p, { recursive: true });
}

const ALPHA_FLOOR = 12;

/**
 * A logo vem em 3 canais (sem alfa), sobre fundo branco. `.greyscale()`
 * normaliza para luminância; transforma luminância em transparência
 * (pixel branco -> alfa 0) e recorta a caixa delimitadora do conteúdo
 * opaco resultante.
 */
async function buildLogo() {
  const src = path.join(SRC, 'brand', 'logo-original.png');
  if (!(await exists(src))) {
    console.warn('logo-original.png ausente — pulando');
    return;
  }
  const dir = path.join(OUT, 'brand');
  await ensureDir(dir);

  const { data, info } = await sharp(src)
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const px = info.width * info.height;
  const black = Buffer.alloc(px * 4);
  const white = Buffer.alloc(px * 4);

  for (let i = 0; i < px; i += 1) {
    const luma = data[i * info.channels];
    let alpha = luma; // fundo preto -> 0, desenho branco -> 255
    if (alpha <= ALPHA_FLOOR) alpha = 0; // zera o véu residual antes de medir a caixa
    black.set([0x0a, 0x0a, 0x0a, alpha], i * 4);
    white.set([0xff, 0xff, 0xff, alpha], i * 4);
  }

  // A borda de 1px do canvas original carrega uma linha de artefato de
  // exportação (alfa uniforme ~89 na última linha, bem acima do floor) que
  // não é conteúdo do desenho — a arte real fica com folga da borda.
  // Zera essa moldura de 1px antes de medir a caixa, sem tocar no floor.
  for (let x = 0; x < info.width; x += 1) {
    black[(0 * info.width + x) * 4 + 3] = 0;
    white[(0 * info.width + x) * 4 + 3] = 0;
    black[((info.height - 1) * info.width + x) * 4 + 3] = 0;
    white[((info.height - 1) * info.width + x) * 4 + 3] = 0;
  }
  for (let y = 0; y < info.height; y += 1) {
    black[(y * info.width + 0) * 4 + 3] = 0;
    white[(y * info.width + 0) * 4 + 3] = 0;
    black[(y * info.width + info.width - 1) * 4 + 3] = 0;
    white[(y * info.width + info.width - 1) * 4 + 3] = 0;
  }

  // Varre o alfa (já com o véu zerado e a moldura de 1px removida) para
  // achar a caixa delimitadora real do conteúdo opaco. Não usa sharp.trim():
  // este roda sobre a luminância bruta e não enxerga a máscara de alfa que
  // acabamos de construir.
  let minX = info.width;
  let minY = info.height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < info.height; y += 1) {
    for (let x = 0; x < info.width; x += 1) {
      const alpha = black[(y * info.width + x) * 4 + 3];
      if (alpha > 0) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const boxWidth = maxX >= minX ? maxX - minX + 1 : 0;
  const boxHeight = maxY >= minY ? maxY - minY + 1 : 0;
  const boxArea = boxWidth * boxHeight;
  const srcArea = info.width * info.height;

  let opaqueCount = 0;
  if (boxArea > 0) {
    for (let y = minY; y <= maxY; y += 1) {
      for (let x = minX; x <= maxX; x += 1) {
        if (black[(y * info.width + x) * 4 + 3] > 0) opaqueCount += 1;
      }
    }
  }
  const opaqueFraction = boxArea > 0 ? opaqueCount / boxArea : 0;
  const boxFraction = boxArea / srcArea;
  // Um wordmark com margem generosa ocupa uma fatia legitimamente pequena de
  // um canvas quadrado (aqui, ~8%) — um piso de área não distingue "recorte
  // correto" de "recorte que falhou". O sintoma real do bug original era o
  // recorte não apertar em uma dimensão (ex.: largura ficou em 100% da
  // origem porque o trim só cortou linhas do topo). Por isso a checagem usa
  // largura/altura quase intocadas como sinal de falha, mais um piso mínimo
  // de área para pegar o extremo oposto (recorte degenerado a quase nada).
  const widthUntouched = boxWidth >= info.width * 0.98;
  const heightUntouched = boxHeight >= info.height * 0.98;
  const tooSmall = boxFraction < 0.001;

  if (
    boxWidth === 0 ||
    boxHeight === 0 ||
    widthUntouched ||
    heightUntouched ||
    tooSmall ||
    opaqueFraction < 0.02
  ) {
    console.error(
      `logo: caixa delimitadora implausível — origem ${info.width}x${info.height}, ` +
        `caixa ${boxWidth}x${boxHeight} em (${minX},${minY}) (${(boxFraction * 100).toFixed(2)}% da área), ` +
        `fração opaca ${(opaqueFraction * 100).toFixed(2)}%. Abortando.`,
    );
    process.exit(1);
  }

  const rawMeta = { raw: { width: info.width, height: info.height, channels: 4 } };
  const extractOpts = { left: minX, top: minY, width: boxWidth, height: boxHeight };

  await sharp(black, rawMeta)
    .extract(extractOpts)
    .png()
    .toFile(path.join(dir, 'logo-black.png'));
  await sharp(white, rawMeta)
    .extract(extractOpts)
    .png()
    .toFile(path.join(dir, 'logo-white.png'));

  console.log(
    `logo: origem ${info.width}x${info.height} -> conteudo ${boxWidth}x${boxHeight} em (${minX},${minY}) -> logo-black.png, logo-white.png`,
  );
}

/**
 * Larguras a gerar para uma imagem de largura nativa `native`.
 * Nunca faz upscale. Quando a imagem é menor que a maior largura padrão,
 * acrescenta a própria largura nativa — senão uma foto de 828px só teria a
 * variante 640 e perderia resolução sem necessidade.
 */
function widthsFor(native) {
  const widths = PHOTO_WIDTHS.filter((w) => w < native);
  const largest = PHOTO_WIDTHS[PHOTO_WIDTHS.length - 1];
  if (native < largest) widths.push(native);
  else if (!widths.includes(largest)) widths.push(largest);
  return widths;
}

async function buildPhoto(srcPath, id, outDir) {
  const meta = await sharp(srcPath).metadata();
  const widths = widthsFor(meta.width);

  for (const w of widths) {
    const base = sharp(srcPath).resize({ width: w, withoutEnlargement: true });
    await base.clone().avif({ quality: 65 }).toFile(path.join(outDir, `${id}-${w}.avif`));
    await base.clone().webp({ quality: 86 }).toFile(path.join(outDir, `${id}-${w}.webp`));
    await base.clone().jpeg({ quality: 90, mozjpeg: true }).toFile(path.join(outDir, `${id}-${w}.jpg`));
  }

  console.log(`foto: ${id} (${meta.width}x${meta.height}) -> [${widths.join(', ')}]`);
  return { id, width: meta.width, height: meta.height, widths };
}

async function buildPhotos() {
  const outDir = path.join(OUT, 'photos');
  await ensureDir(outDir);
  const results = [];

  for (const p of PHOTOS) {
    const srcPath = path.join(SRC, p.src);
    if (!(await exists(srcPath))) {
      console.warn(`ausente: ${p.src}`);
      continue;
    }
    results.push(await buildPhoto(srcPath, p.id, outDir));
  }

  // Fotos novas: varre as pastas e gera um id a partir da pasta + índice.
  for (const dirName of NEW_PHOTO_DIRS) {
    const dir = path.join(SRC, 'novas', dirName);
    if (!(await exists(dir))) {
      console.warn(`ausente: novas/${dirName}/`);
      continue;
    }
    const files = (await readdir(dir)).filter((f) =>
      /\.(jpe?g|png|webp|heic)$/i.test(f),
    );
    if (files.length === 0) {
      console.warn(`vazia: novas/${dirName}/`);
      continue;
    }
    for (const [i, file] of files.entries()) {
      const id = `${dirName}-${String(i + 1).padStart(2, '0')}`;
      results.push(await buildPhoto(path.join(dir, file), id, outDir));
    }
  }

  return results;
}

async function buildClip(clip, outDir) {
  const src = path.join(SRC, clip.src);
  if (!(await exists(src))) {
    console.warn(`ausente: ${clip.src}`);
    return;
  }

  // Um recorte que passa do fim não falha no ffmpeg — só sai curto, e o hero
  // engasga no loop. Melhor abortar e corrigir o manifesto.
  const duration = await probeDuration(src);
  if (clip.start + clip.duration > duration) {
    throw new Error(
      `recorte "${clip.id}" passa do fim de ${clip.src}: ` +
        `${clip.start}+${clip.duration}=${clip.start + clip.duration}s > ${duration.toFixed(3)}s`,
    );
  }

  const ss = ['-ss', String(clip.start), '-t', String(clip.duration)];

  for (const w of VIDEO_WIDTHS) {
    // O crop vem antes do scale: alguns fontes trazem selo ou legenda gravada
    // que precisa sair do quadro antes de redimensionar.
    // Interpola de 30 para 60 quadros reais por segundo. Duplicar quadros com
    // `fps=60` não suaviza movimento; minterpolate cria os quadros intermediários.
    const smooth60 =
      'minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1';
    const scale = clip.crop
      ? `crop=${clip.crop},${smooth60},scale=${w}:-2`
      : `${smooth60},scale=${w}:-2`;
    // -an remove o áudio. faststart move o índice para o início do arquivo.
    await ffmpeg([
      ...ss, '-i', src, '-an', '-vf', scale,
      // O hero e a primeira impressao do salao: compressao agressiva demais
      // deixa o video visivelmente sujo em tela cheia. Qualidade vem antes do
      // peso aqui, e so o primeiro clipe carrega de imediato.
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-g', '60',
      '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
      path.join(outDir, `${clip.id}-${w}.mp4`),
    ]);
    // Um crf fixo não escala para larguras menores: a 720p o VP9 perde do
    // H.264 no mesmo crf. crf maior no menor frame mantém o WebM competitivo
    // nos dois tamanhos.
    let vp9Crf = w <= 720 ? 34 : 31;
    const webmPath = path.join(outDir, `${clip.id}-${w}.webm`);
    const mp4Path = path.join(outDir, `${clip.id}-${w}.mp4`);

    // O WebM só compensa o custo de dois codecs se ficar menor que o MP4.
    // Um crf fixo não generaliza para todo material-fonte (mais detalhe/
    // movimento pode inflar o VP9 além do H.264) — em vez de caçar
    // constantes por clipe, o próprio pipeline detecta a perda e reencoda
    // com crf mais alto, até 2 tentativas extras.
    const MAX_RETRIES = 2;
    const CRF_STEP = 4;
    let attempt = 0;
    for (;;) {
      await ffmpeg([
        ...ss, '-i', src, '-an', '-vf', scale,
        '-c:v', 'libvpx-vp9', '-crf', String(vp9Crf), '-b:v', '0', '-row-mt', '1',
        '-deadline', 'good', '-cpu-used', '2', '-tile-columns', '1',
        '-auto-alt-ref', '1', '-lag-in-frames', '25',
        webmPath,
      ]);

      const [webmSize, mp4Size] = await Promise.all([
        stat(webmPath).then((s) => s.size),
        stat(mp4Path).then((s) => s.size),
      ]);

      if (webmSize <= mp4Size || attempt >= MAX_RETRIES) {
        if (webmSize > mp4Size) {
          console.warn(
            `aviso: ${clip.id}-${w}.webm (${(webmSize / 1e6).toFixed(2)}MB) ` +
              `ainda maior que o mp4 (${(mp4Size / 1e6).toFixed(2)}MB) após ${attempt} reencode(s) — mantendo mesmo assim.`,
          );
        }
        break;
      }

      console.log(
        `  ${clip.id}-${w}.webm ${(webmSize / 1e6).toFixed(2)}MB > mp4 ${(mp4Size / 1e6).toFixed(2)}MB` +
          ` -> reencode crf ${vp9Crf + CRF_STEP}`,
      );
      vp9Crf += CRF_STEP;
      attempt += 1;
    }
  }

  // Poster: primeiro frame do recorte.
  const posterTmp = path.join(outDir, `${clip.id}-poster.jpg`);
  await ffmpeg(['-ss', String(clip.start), '-i', src, '-frames:v', '1',
    '-vf', clip.crop ? `crop=${clip.crop},scale=1080:-2` : 'scale=1080:-2',
    '-q:v', '3', posterTmp]);
  await sharp(posterTmp).webp({ quality: 72 }).toFile(path.join(outDir, `${clip.id}-poster.webp`));

  console.log(`clipe: ${clip.id} (${clip.duration}s)`);
}

async function buildBeforeAfter(pair, photoOutDir) {
  const src = path.join(SRC, pair.src);
  if (!(await exists(src))) {
    console.warn(`ausente: ${pair.src}`);
    return [];
  }
  const results = [];
  for (const phase of ['before', 'after']) {
    const tmp = path.join(OUT, `.tmp-${pair.id}-${phase}.png`);
    await ffmpeg(['-ss', String(pair[phase]), '-i', src, '-frames:v', '1', tmp]);
    results.push(await buildPhoto(tmp, `${pair.id}-${phase}`, photoOutDir));
    await run(process.execPath, ['-e', `require('fs').unlinkSync(${JSON.stringify(tmp)})`]);
  }
  console.log(`antes/depois: ${pair.id}`);
  return results;
}

async function main() {
  await ensureDir(OUT);
  await buildLogo();
  const photos = await buildPhotos();

  const videoDir = path.join(OUT, 'video');
  await ensureDir(videoDir);
  for (const clip of CLIPS) await buildClip(clip, videoDir);

  const photoDir = path.join(OUT, 'photos');
  for (const pair of BEFORE_AFTER) {
    photos.push(...(await buildBeforeAfter(pair, photoDir)));
  }

  console.log(`\n${photos.length} imagens processadas.`);
  console.log('Copie estes valores para o siteConfig:');
  for (const p of photos) {
    console.log(`  ${p.id}  width: ${p.width}, height: ${p.height}, widths: [${p.widths.join(', ')}]`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
