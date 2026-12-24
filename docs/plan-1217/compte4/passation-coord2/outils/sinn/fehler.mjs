// fehler.mjs <kopie> <daten> : öffnet die Seite und sagt, warum sie nicht aufgeht
import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const [, , KOPIE, DAT] = process.argv; process.env.PS_DIREKT = KOPIE + '/oeff'; process.env.PS_APP_DATEN = DAT; const { oeffne } = await import(KOPIE + '/abnahme/lib.mjs');
const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1440, height: 900 } }), p0 = await c.newPage(); p0.on('pageerror', (e) => console.log('FEHLER', String(e.stack || e.message).slice(0, 700))); p0.on('console', (m) => { if (m.type() === 'error') console.log('KONSOLE', m.text().slice(0, 300)); });
const t = setTimeout(async () => { console.log('nach 40 s nicht offen'); await b.close(); process.exit(1); }, 40000); await oeffne(p0, ''); clearTimeout(t); console.log('offen'); await b.close(); process.exit(0)
