// Abnahme 17 · Telefon und Tablet: Alles, was in der Tafel steht, ist mit dem Finger zu erreichen, mit und ohne Vollbild (gemeldet am 23.12.2026: im Vollbild ließ sich die Tafel nicht schieben).
// Mit dem ganzen Chromium, nicht mit der kleinen Fassung (die schiebt im Vollbild gar nichts), und mit einer echten Fingerbewegung statt „scrollIntoView“.
import path from 'node:path'; import fs from 'node:fs'; import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/josan-app/')('playwright'); import { oeffne, alsFn } from './lib.mjs';
const f = path.resolve(process.argv[2]), NUR = process.env.PS_NUR || '390', BILD = process.env.PS_BILDER || path.join(path.dirname(new URL(import.meta.url).pathname), 'bilder');
const GROESSEN = NUR === '390' ? [[390, 844], [844, 390]] : [[820, 1180], [1024, 1366]], erg = []; let ver = '';
const pruefe = (n, ok, m = '') => { erg.push([n, !!ok, m]); if (!ok) console.log('NICHT ERFÜLLT: ' + n + (m ? ' (' + m + ')' : '')); };
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
for (const [w, h] of GROESSEN) {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 }), p0 = await c.newPage(), err = []; p0.on('pageerror', e => err.push(String(e).slice(0, 140)));
  const p = await oeffne(p0, f); await p.waitForFunction(alsFn('window.FERTIG===1'), null, { timeout: 90000 }); await p.waitForTimeout(500);
  ver = await p.evaluate(() => window.VERSION || ''); const cdp = await c.newCDPSession(p0);
  /* Alle Knöpfe der Tafel: von oben nach unten mit dem Finger schieben und bei jedem Halt merken, welche frei liegen (die Mitte des Knopfs trifft ihn). Am Ende darf keiner fehlen. */
  const lage = () => p.evaluate(() => { const s = document.getElementById('seite'), r = s.getBoundingClientRect(), l = [...s.querySelectorAll('button')].filter(q => q.getClientRects().length && getComputedStyle(q).visibility !== 'hidden'); window.FREI = window.FREI || new Set();
    for (const q of l) { const u = q.getBoundingClientRect(), x = u.left + u.width / 2, y = u.top + u.height / 2; if (y <= 0 || y >= innerHeight || x <= 0 || x >= innerWidth) continue; const e = document.elementFromPoint(x, y); if (e && (e === q || q.contains(e))) window.FREI.add(q); }
    const fehlt = l.filter(q => !window.FREI.has(q)); return { n: l.length, fehlt: fehlt.length, erster: fehlt.length ? (fehlt[0].innerText || fehlt[0].getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 40) : '', sx: Math.round(Math.max(4, Math.min(innerWidth - 4, r.left + r.width / 2))), sy: Math.round(Math.max(8, Math.min(innerHeight - 24, Math.max(r.top + 40, r.top + r.height * .45)))), weg: Math.round(s.scrollTop + document.scrollingElement.scrollTop) }; });
  /* eine echte Fingerbewegung: aufsetzen, in Schritten nach oben ziehen, kurz halten (damit nichts nachrollt), loslassen */
  const zug = async (x, y, weg) => { const T = (type, yy) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: yy }] }); await T('touchStart', y); for (let k = 1; k <= 8; k++) { await T('touchMove', y - weg * k / 8); await p.waitForTimeout(12); } await p.waitForTimeout(90); await T('touchEnd', 0); await p.waitForTimeout(160); };
  const finger = async () => { await p.evaluate(() => { window.FREI = new Set(); }); let vor = -1, still = 0, q; for (let k = 0; k < 120; k++) { q = await lage(); if (!q.fehlt) return q; still = q.weg === vor ? still + 1 : 0; if (still >= 2) return q; vor = q.weg; await zug(q.sx, q.sy, Math.min(230, Math.round(h * .24), Math.max(50, q.sy - 8))); } return lage(); };
  for (const voll of [0, 1]) for (const [ort, name] of [['haus:einsatzleitung', 'Einsatzleitung'], ['haus:fuhrpark', 'Fuhrpark'], ['modus:0', 'Jetzt']]) {
    await p.evaluate(v => { S.ruhig = true; S.spielt = false; if (!!S.voll !== !!v) act('voll'); }, voll); await p.waitForTimeout(350);
    await p.evaluate(o => act(o), ort); await p.waitForTimeout(350); await p.evaluate(v => { if (v && !document.getElementById('rahmen').classList.contains('tafel')) { const k = document.querySelector('[data-do="tafel"]'); if (k) k.click(); } document.getElementById('seite').scrollTop = 0; document.scrollingElement.scrollTop = 0; }, voll); await p.waitForTimeout(300);
    const zu = await p.evaluate(() => { const e = document.getElementById('seite'); return !e.getClientRects().length; }); if (zu) { pruefe(`${w} × ${h}${voll ? ', Vollbild' : ''} · ${name}: Die Tafel ist offen`, false); continue; }
    const q = await finger(); pruefe(`${w} × ${h}${voll ? ', Vollbild' : ''} · ${name}: Jeder Knopf der Tafel ist mit dem Finger zu erreichen`, !q.fehlt, `${q.n} Knöpfe, ${q.weg} Punkte geschoben` + (q.fehlt ? `, ${q.fehlt} nie frei, zuerst „${q.erster}“` : ''));
    if (voll && ort === 'haus:einsatzleitung') await p.screenshot({ path: path.join(BILD, `test-17-${w}x${h}.png`) });
    /* die kurze Meldung bleibt im Bild, auch wenn die Seite geschoben ist */
    if (ort !== 'modus:0') { const t = await p.evaluate(async () => { act('menue0'); await new Promise(r => setTimeout(r, 120)); const e = document.getElementById('toast'); if (!e || !e.getClientRects().length) return null; const r = e.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom), innerHeight]; }); pruefe(`${w} × ${h}${voll ? ', Vollbild' : ''} · ${name}: Die kurze Meldung ist zu sehen`, !!t && t[0] >= 0 && t[1] <= t[2], t ? t.join(' / ') : 'keine Meldung'); }
  }
  pruefe(`${w} × ${h}: Kein Fehler der Seite`, !err.length, err.slice(0, 2).join(' | ')); await c.close();
}
await b.close(); const gut = erg.filter(q => q[1]).length;
const eintrag = { breite: +NUR, fassung: ver, proben: erg.length, erfuellt: gut, fehler: erg.filter(q => !q[1]).map(q => 'NICHT ERFÜLLT: ' + q[0] + (q[2] ? ' (' + q[2] + ')' : '')), liste: erg.map(q => [q[1], q[0]]) };
const bericht = l => JSON.stringify({ test: 'test-17', datei: path.basename(f), am: new Date().toISOString(), ergebnis: l }, null, 1), teil = n => path.join(BILD, 'test-17.' + n + '.teil.json'); fs.writeFileSync(teil(NUR), bericht([eintrag]));
{ const l = [1440, 390].map(n => { try { return JSON.parse(fs.readFileSync(teil(n), 'utf8')).ergebnis[0]; } catch { return null; } }); if (l.every(Boolean) && l[0].fassung === l[1].fassung) fs.writeFileSync(path.join(BILD, 'test-17.json'), bericht(l)); }
console.log('test-17', NUR, ver, gut + '/' + erg.length, gut === erg.length ? 'in Ordnung' : 'FEHLER ' + JSON.stringify(eintrag.fehler.slice(0, 6))); process.exit(gut === erg.length ? 0 : 1);
