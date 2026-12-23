// Tempo: Laden und die wichtigsten Wege, 1440x900 und 390x844 (Telefon: Rechner viermal gebremst). Grenze: 3 Sekunden.
// node abnahme/tempo.mjs <datei.html>
import { createRequire } from 'node:module'; import path from 'node:path'; const { chromium } = createRequire(import.meta.url)('playwright');
const f = path.resolve(process.argv[2]), GRENZE = 3000; let gut = true;
for (const [w, h, brems] of [[1440, 900, 1], [390, 844, 4]]) {
  const b = await chromium.launch(), lad = [];
  for (let i = 0; i < 3; i++) { const p = await b.newPage({ viewport: { width: w, height: h }, isMobile: w < 700, hasTouch: w < 700 }); if (brems > 1) { const c = await p.context().newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: brems }); }
    const t0 = Date.now(); await p.goto('file://' + f); await p.waitForFunction('window.FERTIG'); lad.push(Date.now() - t0); if (i < 2) await p.close(); else {
      const v = await p.evaluate(() => document.getElementById('version') ? document.getElementById('version').textContent : (typeof VERSION !== 'undefined' ? VERSION : ''));
      const r = await p.evaluate(async () => { S.ruhig = true; S.spielt = false; const out = [], bild = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        const miss = async (n, fn, fertig) => { const t = performance.now(); await fn(); await bild(); if (fertig) { const t1 = performance.now(); while (!fertig() && performance.now() - t1 < 20000) await new Promise(r => setTimeout(r, 30)); await bild(); } out.push([n, Math.round(performance.now() - t)]); };
        profil('gf');
        await miss('Simulation öffnen (Wege gerechnet)', () => { modus(2); act('sim:0'); }, () => typeof RF !== 'function' || RF());
        await miss('Anderen Fall wählen (Wege gerechnet)', () => { const l = faelle(); fallSetzen(l[1].id, null, false); modus(2); act('sim:0'); }, () => typeof RF !== 'function' || RF());
        await miss('Annahme setzen und neu rechnen', () => { const i = MA.findIndex((m, k) => k > 3); AN.setze('ab', i, 1); }, () => typeof RF !== 'function' || RF());
        await miss('Annahmen lösen und neu rechnen', () => { AN.leeren(); }, () => typeof RF !== 'function' || RF());
        for (let i = 1; i < 6; i++) await miss('Motor ' + i, () => act('sim:' + i), () => !document.querySelector('#tafelR .warte, #tafelR .zwart'));
        await miss('Vorschau', () => modus(3)); await miss('Verlauf', () => modus(1)); await miss('Jetzt', () => modus(0));
        await miss('Gebäude öffnen', () => oeffnen('einsatzleitung')); await miss('Raum wechseln', () => { S.raum = 2; malen({}); }); await miss('Zurück in die Stadt', () => act('raus'));
        await miss('Alle Einstellungen', () => act('einstAlle:0')); for (let i = 1; i < 8; i++) await miss('Einstellungen Reiter ' + i, () => act('eTab:' + i)); await miss('Einstellungen zu', () => act('eZu'));
        await miss('Autopilot', () => act('mauto:0')); await miss('Legende', () => act('legende')); document.getElementById('fenster').close();
        await miss('Profil wechseln', () => profil('el')); await miss('Profil zurück', () => profil('gf'));
        return out; });
      const max = r.reduce((a, q) => (q[1] > a[1] ? q : a), ['', 0]), l = lad.slice().sort((a, c) => a - c);
      const ok = l[1] <= GRENZE && max[1] <= GRENZE; gut = gut && ok;
      console.log(`tempo ${w}${brems > 1 ? ' (viermal gebremst)' : ''} ${v} · Laden ${l[1]} ms (drei Läufe: ${lad.join(', ')}) · langsamster Weg: ${max[0]} ${max[1]} ms · ${ok ? 'unter 3 Sekunden' : 'ÜBER 3 SEKUNDEN'}`);
      console.log('   ' + r.map(q => q[0] + ' ' + q[1]).join(' · '));
      await p.close(); } }
  await b.close(); }
process.exit(gut ? 0 : 1);
