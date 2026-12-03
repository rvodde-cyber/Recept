import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dir = dirname(fileURLToPath(import.meta.url));
const mod = await import(pathToFileURL(join(__dir, '..', 'screenshot-cold-kop.mjs')).href);
await mod.captureColdKop(chromium);
console.log('Geschreven: docs/screens/mobiel/11-cold-achter-schermen-360.png');