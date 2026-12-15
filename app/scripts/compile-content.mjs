import { copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP_DIR = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(APP_DIR, '..');
const CONCEPTS_DIR = path.join(REPO_ROOT, 'content', 'concepts');
const EXERCISES_DIR = path.join(REPO_ROOT, 'content', 'exercises');
const DATASETS_SRC_DIR = path.join(REPO_ROOT, 'content', 'datasets');
const DATASETS_DST_DIR = path.join(APP_DIR, 'public', 'datasets');
const OUTPUT_FILE = path.join(APP_DIR, 'src', 'content', 'generated', 'content.json');

function parseScalar(raw) {
  const trimmed = raw.trim();
  if (trimmed === '') return '';
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  if (trimmed === 'null') return null;
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) return Number(trimmed);
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      return JSON.parse(trimmed);
    } catch {
      if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
        const inner = trimmed.slice(1, -1).trim();
        if (!inner) return [];
        return inner.split(',').map((part) => parseScalar(part));
      }
    }
  }
  return trimmed;
}

function stripInlineComment(line) {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (ch === '#' && !inSingle && !inDouble && (i === 0 || /\s/.test(line[i - 1]))) {
      return line.slice(0, i).trimEnd();
    }
  }
  return line;
}

function parseYamlFrontmatter(yamlText) {
  const lines = yamlText.replace(/\r\n/g, '\n').split('\n');
  const result = {};
  let i = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    if (!rawLine.trim() || rawLine.trim().startsWith('#')) {
      i += 1;
      continue;
    }

    const match = /^([a-zA-Z0-9_]+):\s*(.*)$/.exec(rawLine);
    if (!match) {
      i += 1;
      continue;
    }

    const key = match[1];
    const rest = stripInlineComment(match[2]).trim();

    if (rest === '|') {
      const blockLines = [];
      i += 1;
      let baseIndent = null;
      while (i < lines.length) {
        const next = lines[i];
        if (next.trim() === '') {
          blockLines.push('');
          i += 1;
          continue;
        }
        const indentMatch = /^(\s+)/.exec(next);
        if (!indentMatch) break;
        const indentLen = indentMatch[1].length;
        if (baseIndent === null) baseIndent = indentLen;
        if (indentLen < baseIndent) break;
        blockLines.push(next.slice(baseIndent));
        i += 1;
      }
      result[key] = blockLines.join('\n').trimEnd();
      continue;
    }

    if (rest === '') {
      const items = [];
      i += 1;
      while (i < lines.length) {
        const next = lines[i];
        if (!next.trim() || next.trim().startsWith('#')) {
          i += 1;
          continue;
        }
        if (!/^\s+/.test(next)) break;

        const itemMatch = /^\s+-\s*(.*)$/.exec(next);
        if (itemMatch) {
          const itemRest = stripInlineComment(itemMatch[1]).trim();
          const kvMatch = /^([a-zA-Z0-9_]+):\s*(.*)$/.exec(itemRest);
          if (kvMatch) {
            const obj = { [kvMatch[1]]: parseScalar(kvMatch[2]) };
            i += 1;
            while (i < lines.length) {
              const sub = lines[i];
              if (!sub.trim()) {
                i += 1;
                continue;
              }
              if (/^\s+-\s/.test(sub) || !/^\s+/.test(sub)) break;
              const subKv = /^\s+([a-zA-Z0-9_]+):\s*(.*)$/.exec(stripInlineComment(sub));
              if (subKv) {
                obj[subKv[1]] = parseScalar(subKv[2]);
              }
              i += 1;
            }
            items.push(obj);
          } else {
            items.push(parseScalar(itemRest));
            i += 1;
          }
        } else {
          break;
        }
      }
      result[key] = items;
      continue;
    }

    result[key] = parseScalar(rest);
    i += 1;
  }

  return result;
}

function parseMarkdownFile(raw) {
  const normalized = raw.replace(/\r\n/g, '\n');
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(normalized);
  if (!match) {
    throw new Error('Archivo Markdown sin frontmatter YAML delimitado por ---');
  }
  const meta = parseYamlFrontmatter(match[1]);
  const body = match[2].trim();
  return { meta, body };
}

function extractSections(body) {
  const enunciadoMatch = /##\s+Enunciado\s*\n([\s\S]*?)(?=\n##\s+|$)/i.exec(body);
  const explicacionMatch = /##\s+Explicaci[oó]n\s*\n([\s\S]*?)(?=\n##\s+|$)/i.exec(body);
  return {
    enunciado: enunciadoMatch ? enunciadoMatch[1].trim() : body,
    explicacion: explicacionMatch ? explicacionMatch[1].trim() : '',
  };
}

async function readMarkdownDir(dirPath) {
  const entries = await readdir(dirPath, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
    .map((entry) => entry.name)
    .sort();
}

async function compile() {
  const conceptFiles = await readMarkdownDir(CONCEPTS_DIR);
  const exerciseFiles = await readMarkdownDir(EXERCISES_DIR);

  const conceptos = [];
  for (const fileName of conceptFiles) {
    const raw = await readFile(path.join(CONCEPTS_DIR, fileName), 'utf8');
    const { meta, body } = parseMarkdownFile(raw);
    conceptos.push({
      ...meta,
      prerrequisitos: Array.isArray(meta.prerrequisitos) ? meta.prerrequisitos : [],
      cuerpo: body,
    });
  }

  const ejercicios = [];
  for (const fileName of exerciseFiles) {
    const raw = await readFile(path.join(EXERCISES_DIR, fileName), 'utf8');
    const { meta, body } = parseMarkdownFile(raw);
    const { enunciado, explicacion } = extractSections(body);
    ejercicios.push({
      ...meta,
      pistas: Array.isArray(meta.pistas) ? meta.pistas : [],
      enunciado,
      explicacion,
    });
  }

  await mkdir(path.dirname(OUTPUT_FILE), { recursive: true });
  await writeFile(
    OUTPUT_FILE,
    `${JSON.stringify({ conceptos, ejercicios }, null, 2)}\n`,
    'utf8',
  );

  for (const variant of ['visible', 'oculto']) {
    const srcVariant = path.join(DATASETS_SRC_DIR, variant);
    const dstVariant = path.join(DATASETS_DST_DIR, variant);
    await mkdir(dstVariant, { recursive: true });
    const csvFiles = (await readdir(srcVariant)).filter((f) => f.endsWith('.csv')).sort();
    for (const csvName of csvFiles) {
      await copyFile(path.join(srcVariant, csvName), path.join(dstVariant, csvName));
    }
  }

  console.log(
    `[compile-content] ${conceptos.length} conceptos, ${ejercicios.length} ejercicios + datasets -> ${path.relative(APP_DIR, OUTPUT_FILE)}`,
  );
}

compile().catch((err) => {
  console.error('[compile-content] Error:', err);
  process.exit(1);
});
