/**
 * build-food-db.ts
 *
 * Downloads the Open Food Facts JSONL dump, filters for completeness and
 * popularity, and writes public/foods.json + public/db-meta.json.
 *
 * Run via: npm run build:db
 * Uses only Node.js built-ins — no extra npm packages.
 */

import https from 'https';
import zlib from 'zlib';
import fs from 'fs';
import readline from 'readline';
import path from 'path';

// ── Types ────────────────────────────────────────────────────────────────────

interface ProcessedProduct {
  id: string;
  name: string;
  brand?: string;
  imageUrl?: string;
  servingQty?: number;
  // per 100g macros
  cal: number;
  prot: number;
  fat: number;
  satFat?: number;
  transFat?: number;
  carbs: number;
  fiber?: number;
  sugar?: number;
  sodium?: number; // mg
  chol?: number;
  // vitamins
  vitA?: number; vitC?: number; vitD?: number; vitE?: number; vitK?: number;
  b1?: number; b2?: number; b3?: number; b5?: number;
  b6?: number; b12?: number; folate?: number;
  // minerals
  ca?: number; fe?: number; mg?: number; ph?: number;
  k?: number; zn?: number; se?: number;
}

// ── Config ───────────────────────────────────────────────────────────────────

const DUMP_URL = 'https://static.openfoodfacts.org/data/openfoodfacts-products.jsonl.gz';
const MAX_PRODUCTS = 80_000;
const PROGRESS_INTERVAL = 50_000;
const DB_VERSION = 1;

const OUT_DIR = path.resolve(process.cwd(), 'public');
const FOODS_OUT = path.join(OUT_DIR, 'foods.json');
const META_OUT = path.join(OUT_DIR, 'db-meta.json');

// ── Helper: extract optional number ─────────────────────────────────────────

function num(v: unknown): number | undefined {
  if (typeof v === 'number' && isFinite(v)) return v;
  return undefined;
}

// ── Filter & extract ─────────────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function processLine(raw: string): ProcessedProduct | null {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let p: any;
  try {
    p = JSON.parse(raw);
  } catch {
    return null;
  }

  const n = p.nutriments ?? {};

  const cal = num(n['energy-kcal_100g']);
  const prot = num(n['proteins_100g']);
  const fat = num(n['fat_100g']);
  const carbs = num(n['carbohydrates_100g']);

  // All four macros must be present
  if (cal === undefined || prot === undefined || fat === undefined || carbs === undefined) {
    return null;
  }

  const completeness: number = typeof p.completeness === 'number' ? p.completeness : 0;
  const scans: number = typeof p.unique_scans_n === 'number' ? p.unique_scans_n : 0;

  // Completeness or popularity filter
  if (completeness < 0.5 && scans < 10) {
    return null;
  }

  const name: string = (p.product_name ?? '').trim();
  if (!name) return null;

  const brandsRaw: string = p.brands ?? '';
  const brand = brandsRaw.split(',')[0].trim() || undefined;

  const sodiumG = num(n['sodium_100g']);
  const sodium = sodiumG !== undefined ? sodiumG * 1000 : undefined; // g → mg

  const product: ProcessedProduct = {
    id: String(p._id ?? ''),
    name,
    brand: brand || undefined,
    imageUrl: p.image_front_small_url || undefined,
    servingQty: num(p.serving_quantity),
    cal,
    prot,
    fat,
    carbs,
    satFat: num(n['saturated-fat_100g']),
    transFat: num(n['trans-fat_100g']),
    fiber: num(n['fiber_100g']),
    sugar: num(n['sugars_100g']),
    sodium,
    chol: num(n['cholesterol_100g']),
    vitA: num(n['vitamin-a_100g']),
    vitC: num(n['vitamin-c_100g']),
    vitD: num(n['vitamin-d_100g']),
    vitE: num(n['vitamin-e_100g']),
    vitK: num(n['vitamin-k_100g']),
    b1: num(n['vitamin-b1_100g']),
    b2: num(n['vitamin-b2_100g']),
    b3: num(n['vitamin-pp_100g']),
    b5: num(n['vitamin-b5_100g']),
    b6: num(n['vitamin-b6_100g']),
    b12: num(n['vitamin-b12_100g']),
    folate: num(n['vitamin-b9_100g']),
    ca: num(n['calcium_100g']),
    fe: num(n['iron_100g']),
    mg: num(n['magnesium_100g']),
    ph: num(n['phosphorus_100g']),
    k: num(n['potassium_100g']),
    zn: num(n['zinc_100g']),
    se: num(n['selenium_100g']),
  };

  return product;
}

// ── Main ─────────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  // Ensure public/ exists
  if (!fs.existsSync(OUT_DIR)) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
  }

  console.log('Downloading OFF JSONL dump (streaming)...');
  console.log(`URL: ${DUMP_URL}`);
  console.log('');

  const products: ProcessedProduct[] = [];
  let linesProcessed = 0;
  let done = false;

  await new Promise<void>((resolve, reject) => {
    const request = https.get(DUMP_URL, (res) => {
      if (res.statusCode !== 200) {
        reject(new Error(`HTTP ${res.statusCode}: ${res.statusMessage}`));
        return;
      }

      const gunzip = zlib.createGunzip();
      const rl = readline.createInterface({ input: gunzip, crlfDelay: Infinity });

      res.pipe(gunzip);

      rl.on('line', (line) => {
        if (done) return;

        linesProcessed++;
        if (linesProcessed % PROGRESS_INTERVAL === 0) {
          console.log(
            `  Processed ${linesProcessed.toLocaleString()} lines — kept ${products.length.toLocaleString()} products`
          );
        }

        if (!line.trim()) return;

        try {
          const p = processLine(line);
          if (p) {
            products.push(p);
            if (products.length >= MAX_PRODUCTS) {
              done = true;
              rl.close();
              res.destroy();
              console.log(`\nReached ${MAX_PRODUCTS.toLocaleString()} product limit — stopping early.`);
            }
          }
        } catch {
          // Skip malformed lines
        }
      });

      rl.on('close', () => resolve());
      rl.on('error', reject);
      gunzip.on('error', reject);
    });

    request.on('error', reject);
  });

  console.log('');
  console.log(`Total lines processed : ${linesProcessed.toLocaleString()}`);
  console.log(`Products kept         : ${products.length.toLocaleString()}`);
  console.log('');
  console.log(`Writing ${FOODS_OUT}...`);
  fs.writeFileSync(FOODS_OUT, JSON.stringify(products));

  const meta = {
    count: products.length,
    builtAt: new Date().toISOString(),
    version: DB_VERSION,
  };
  console.log(`Writing ${META_OUT}...`);
  fs.writeFileSync(META_OUT, JSON.stringify(meta, null, 2));

  console.log('');
  console.log('Done.');
}

main().catch((err) => {
  console.error('build-food-db failed:', err);
  process.exit(1);
});
