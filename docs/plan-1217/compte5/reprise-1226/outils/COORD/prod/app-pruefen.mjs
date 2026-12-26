// Die Fassung der App, ihre eigenen Zusagen: Daten nur aus der Ablage, Rechenkern als Worker, kein Kreis beim Laden, keine Verletzung der Regeln.
//   node app-pruefen.mjs <url> <daten.json>
import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium } = createRequire('/tmp/claude-0/s/982755148180/scratchpad/final/abnahme/lib.mjs')('playwright');
const [,, url, datenPfad] = process.argv, daten = fs.readFileSync(datenPfad, 'utf8'), code = JSON.parse(daten).code;
const b = await chromium.launch(); const erg = []; const sag = (ok, was, mehr = '') => { erg.push(ok); console.log((ok ? 'ja   ' : 'NEIN ') + was + (mehr ? ' · ' + mehr : '')); };
const neu = async (setz) => { const c = await b.newContext({ viewport: { width: 1440, height: 900 } }), p = await c.newPage(), fehler = [];
  p.on('pageerror', e => fehler.push(String(e.message).slice(0, 160))); p.on('console', m => { if (m.type() === 'error') fehler.push(m.text().slice(0, 160)); });
  if (setz != null) await p.addInitScript(d => { try { if (location.pathname.startsWith('/planspiel-fassung') && !sessionStorage.getItem('gelegt')) { sessionStorage.setItem('josan-planspiel-fassung', d); sessionStorage.setItem('gelegt', '1'); } } catch (e) {} }, setz);
  return { c, p, fehler }; };
{ // 1 mit Daten: lädt, Worker läuft, Adresse sauber, Ablage geleert
  const { c, p, fehler } = await neu(daten); await p.goto(url + '?von=laden'); await p.waitForFunction('window.FERTIG===1', null, { timeout: 60000 }); await p.waitForTimeout(1500);
  sag(fehler.length === 0, 'mit Daten: keine Fehlermeldung, keine verletzte Regel', fehler.slice(0, 2).join(' | '));
  sag(p.workers().length >= 1, 'der Rechenkern läuft als Worker über seine Adresse', p.workers().map(w => w.url().replace(/^.*\//, '')).join(', '));
  sag(new URL(p.url()).pathname === '/planspiel-fassung/' && !new URL(p.url()).search, 'die Adresse ist nach dem Laden sauber', new URL(p.url()).pathname + new URL(p.url()).search);
  sag(await p.evaluate(() => sessionStorage.getItem('josan-planspiel-fassung') === null), 'die Daten liegen nach dem Lesen nicht mehr in der Ablage');
  sag(await p.evaluate(() => !document.querySelector('script:not([src])')), 'kein Skript steht im HTML');
  await p.evaluate(() => R.woche()); await p.waitForFunction('R.laeuft===0', null, { timeout: 120000 }); const w = await p.evaluate(() => { const x = R.woche(); return x && x.gelesen ? x.opt.length : -1; });
  sag(w > 0, 'die Woche ist gerechnet', w + ' Pläne');
  // 2 neu laden: geht über die App (Ladeweg), nicht aus einem Rest
  await p.reload(); await p.waitForURL(/planspiel-fassung-laden\?code=/, { timeout: 15000 }).catch(() => {});
  sag(new URL(p.url()).pathname === '/planspiel-fassung-laden' && new URL(p.url()).searchParams.get('code') === code, 'neu geladen: geht zum Ladeweg der App, mit der Kennung des Programms', new URL(p.url()).pathname);
  await c.close(); }
{ // 3 ohne Daten: zum Ladeweg
  const { c, p } = await neu(null); await p.goto(url); await p.waitForURL(/planspiel-fassung-laden/, { timeout: 15000 }).catch(() => {});
  sag(new URL(p.url()).pathname === '/planspiel-fassung-laden', 'ohne Daten: geht zum Ladeweg der App'); await c.close(); }
{ // 4 ohne Daten, vom Ladeweg zurück: Meldung, kein Kreis
  const { c, p } = await neu(null); await p.goto(url + '?von=laden'); await p.waitForTimeout(1500);
  const t = await p.evaluate(() => (document.getElementById('laden') || {}).textContent || '');
  sag(new URL(p.url()).pathname === '/planspiel-fassung/' && /konnten nicht geladen werden/.test(t), 'vom Ladeweg zurück und nichts da: Meldung, kein Kreis', t.slice(0, 60)); await c.close(); }
{ // 5 Daten einer anderen Fassung: nicht benutzt
  const { c, p } = await neu(JSON.stringify({ ...JSON.parse(daten), code: '00000000' })); await p.goto(url); await p.waitForURL(/planspiel-fassung-laden/, { timeout: 15000 }).catch(() => {});
  sag(new URL(p.url()).pathname === '/planspiel-fassung-laden', 'Daten einer anderen Fassung: werden nicht benutzt'); await c.close(); }
await b.close(); console.log(erg.filter(Boolean).length + ' von ' + erg.length + ' erfüllt'); process.exit(erg.every(Boolean) ? 0 : 1);
