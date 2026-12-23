// Rauchprobe: Seite laden, Fehler zählen, ein paar Wege gehen. node rauch.mjs <datei.html> [breite]
import { createRequire } from 'node:module'; import path from 'node:path'; const { chromium } = createRequire(import.meta.url)('playwright');
const f = path.resolve(process.argv[2]), w = +(process.argv[3] || 1440), b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: w < 700 ? 844 : 900 } }); const err = [];
p.on('pageerror', e => err.push(String(e.message).slice(0, 200))); p.on('console', m => { if (m.type() === 'error') err.push('C ' + m.text().slice(0, 200)); });
if (process.env.PS_APP_URL) { const d = (await import('node:fs')).readFileSync(process.env.PS_APP_DATEN, 'utf8'); await p.addInitScript(d => { try { if (location.pathname.startsWith('/planspiel-fassung')) sessionStorage.setItem('josan-planspiel-fassung', d); } catch (e) { /* die Seite zeigt dann ihre Meldung */ } }, d); await p.goto(process.env.PS_APP_URL); } else await p.goto('file://' + f);
await p.waitForFunction('window.FERTIG===1', null, { timeout: 60000 });
const tu = async (d) => { await p.evaluate((d) => act(d), d); await p.waitForTimeout(250); };
for (const d of ['modus:2', 'sim:1', 'sim:2', 'sim:3', 'sim:4', 'sim:5', 'modus:3', 'modus:1', 'modus:0', 'live', 'live', 'tourFall', 'tourEnde', 'legende', 'zu', 'liste', 'zu', 'haus:fuhrpark', 'raus', 'folgen', 'folgenZu']) await tu(d);
console.log(path.basename(f), w, 'Fehler:', err.length, err.slice(0, 5), 'Version:', await p.evaluate('typeof VERSION==="undefined"?"-":VERSION')); await b.close();
