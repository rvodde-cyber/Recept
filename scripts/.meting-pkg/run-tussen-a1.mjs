import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dir = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dir, '..', '..');
const mod = await import(pathToFileURL(join(ROOT, 'scripts', 'screenshot-tussen-a1.mjs')).href);
await mod.captureTussenA1(chromium);
console.log('Geschreven: docs/screens/mobiel/13-tussen-a1-360.png');