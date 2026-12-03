import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dir = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dir, '..', '..');

const mod = await import(pathToFileURL(join(ROOT, 'scripts', 'meting-4g.mjs')).href);
const results = await mod.runMeasurement(chromium);
writeFileSync(join(ROOT, 'scripts', 'meting-4g-output.json'), JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));