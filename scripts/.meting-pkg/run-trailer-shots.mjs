import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dir = dirname(fileURLToPath(import.meta.url));
const mod = await import(pathToFileURL(join(__dir, '..', 'trailer-laadstand-screenshots.mjs')).href);
const r = await mod.captureTrailerLaadstand(chromium);
console.log(JSON.stringify(r, null, 2));