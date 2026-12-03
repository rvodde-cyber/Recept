import { chromium } from 'playwright';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dir = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dir, '..', '..');

const shots = await import(pathToFileURL(join(ROOT, 'scripts', 'screenshot-onderstroom.mjs')).href);
await shots.captureOnderstroomScreens(chromium);