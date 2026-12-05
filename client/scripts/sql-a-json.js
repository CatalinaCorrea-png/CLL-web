import { readFileSync, writeFileSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

const sqlFiles = [
  'cll_fabricacion_murales.sql',
  'cll_fabricacion_bateas.sql',
  'cll_fabricacion_camaras.sql',
  'cll_fabricacion_congelados.sql',
  'cll_fabricacion_exhibidoras.sql',
];

const sqlDir = resolve(__dirname, '../../server/db/tables');
const outPath = resolve(__dirname, '../src/data/imagenes.json');
const publicDir = resolve(__dirname, '../public');

const insertRe =
  /values\s*\(\s*'([^']+)'\s*,\s*'([^']+)'\s*,\s*(?:'([^']+)'|null|NULL)\s*\)/i;

const grouped = {};
let globalId = 0;

for (const file of sqlFiles) {
  const content = readFileSync(resolve(sqlDir, file), 'utf-8');
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('--')) continue;
    const match = trimmed.match(insertRe);
    if (!match) continue;

    const [, producto, imageUrl, imageUrl2] = match;
    if (!grouped[producto]) grouped[producto] = [];
    grouped[producto].push({
      id: ++globalId,
      imageUrl,
      imageUrl2: imageUrl2 ?? null,
    });
  }
}

writeFileSync(outPath, JSON.stringify(grouped, null, 2) + '\n', 'utf-8');

let total = 0;
for (const [producto, items] of Object.entries(grouped)) {
  console.log(`  ${producto}: ${items.length} imágenes`);
  total += items.length;
}
console.log(`\nTotal: ${total} filas → ${outPath}\n`);

let missing = 0;
for (const [producto, items] of Object.entries(grouped)) {
  for (const item of items) {
    for (const key of ['imageUrl', 'imageUrl2']) {
      if (!item[key]) continue;
      const absPath = resolve(publicDir, item[key].replace(/^\//, ''));
      if (!existsSync(absPath)) {
        console.warn(`  FALTA: ${item[key]} (${producto}, id ${item.id})`);
        missing++;
      }
    }
  }
}
if (missing) {
  console.warn(`\n${missing} imagen(es) no encontrada(s) en client/public/`);
} else {
  console.log('Todas las imágenes existen en client/public/');
}
