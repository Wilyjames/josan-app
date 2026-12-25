// Neue Daten, dieselbe Sache (e1-direkt.js, loesen.js ; JUMEAU-3, 25.12.2026): Manche Sachen heißen gleich (Signale, Fahrzeuge, Baustellen). Die offene Tafel bleibt bei ihrer Nummer, und „Rückgängig“ bleibt stehen, auch wenn die Sache anders heißt oder weg ist.
//   PS_NUR=390 PS_DIREKT=… PS_APP_DATEN=… node abnahme/test-75-dieselbe-sache.mjs
import { mitD3, probe } from './lib.mjs';
if (!process.env.PS_DIREKT) { console.log('Diese Probe läuft an der direkten Seite: PS_DIREKT und PS_APP_DATEN setzen'); process.exit(2); }
const ok = await probe('test-75-dieselbe-sache', null, async T => {
  const { p, js, pruefe } = T; mitD3.ruhe = true; mitD3.dossier1225 = true; await p.reload(); await p.waitForTimeout(1500);
  const r = await js(async () => {
    const warte = ms => new Promise(f => setTimeout(f, ms)), nr = () => { const m = /^(\d+):(\d+)$/.exec(S.ding || ''); return m && HAUS[S.haus] ? HAUS[S.haus].r[m[1]][3][m[2]] : S.karte; }, je = new Map(), o = { paare: 0, falsch: [], alt: 0 };
    if (!ZUSATZ.loesen) ZUSATZ.loesen = { i: {} }; OBJ.forEach((q, d) => { if (ZUSATZ.loesen.i[d] == null) ZUSATZ.loesen.i[d] = 'probe:' + d; });   /* die Nummern der App, wo die Probe keine hat */
    OBJ.forEach((q, d) => { const n = LOESEN.nummern(d); if (!n.length) return; const k = q.a + '|' + q.n + '|' + q.u; if (!je.has(k)) je.set(k, []); je.get(k).push(d); });
    for (const l of [...je.values()].filter(l => l.length > 1 && LOESEN.nummern(l[0])[0] !== LOESEN.nummern(l[1])[0]).slice(0, 12)) {
      act('dingX:' + l[0]); await warte(5); const a = nr(), v = PSDIREKT.sicht(); act('dingX:' + l[1]); await warte(5); const b = PSDIREKT.sicht(); if (a !== l[0] || !(v.ding && b.ding || v.karte && b.karte)) continue; o.paare++;
      v.ding = v.ding && b.ding; v.karte = v.karte && b.karte; PSDIREKT.zeig(v); await warte(5); const n = nr(); if (n == null || n < 0 || LOESEN.nummern(n).join() !== LOESEN.nummern(a).join()) o.falsch.push(OBJ[a].a);   /* die Zeilen haben getauscht: Der Name führt zur anderen, die Nummer nicht */
      const w = PSDIREKT.sicht(); if (w.dn && w.dn.length) { w.dn = ['gibtsnicht:1']; w.dz = null; PSDIREKT.zeig(w); await warte(5); if (S.ding) o.alt++; }   /* die Sache ist weg: keine andere geht an ihrer Stelle auf */
    } return o; });
  pruefe('gleicher Name, andere Zeile: Die Tafel bleibt bei ihrer Sache', r.paare > 0 && !r.falsch.length, JSON.stringify(r)); pruefe('ist die Sache weg, geht keine gleichnamige auf', !r.alt, r.alt);
  delete mitD3.ruhe; delete mitD3.dossier1225;
});
process.exit(ok ? 0 : 1);
