// kern-vergleich.mjs <alt.js> <neu.js> <daten…> : derselbe Rechner der Seite mit zwei Fassungen des Rechenkerns, an echten Lesungen. Verglichen wird jede Antwort Zeichen für Zeichen. Ausgabe nur Zahlen, keine Namen.
import fs from 'node:fs'; import vm from 'node:vm'; import zlib from 'node:zlib'; process.env.TZ = 'Europe/Berlin';
const S = '/tmp/claude-0/s/431028195639/scratchpad', [, , ALT, NEU, ...DATEN] = process.argv, RE = fs.readFileSync(S + '/sinn/bau-eins/rechner.js', 'utf8');
const aus = t => { const s = String(t).trim(); return JSON.parse(s[0] === '{' ? s : zlib.inflateRawSync(Buffer.from(s, 'base64')).toString('utf8')); };
function lauf(kern, P) {
  const R = vm.runInThisContext('(()=>{' + fs.readFileSync(kern, 'utf8') + '\n' + RE + '\n;return RECHNER})()');   /* jeder Kern in seiner eigenen Hülle */
  const B = ['d1', 'd2', 'd3'].map(k => aus(P[k])), H = B.find(b => b.ma && b.bs), Z = B.find(b => b.kern); R.los({ kern: Z.kern, ma: H.ma.map(m => m.n), bs: H.bs.map(b => b.n) });
  const e = new Map(), A = R.AN0, frag = f => { const r = R.frage(f, A); e.set(R.schluessel(f, A), JSON.stringify(r)); return r; };
  const F = R.faelle(); for (const id of F) frag({ art: 'fall', id }); frag({ art: 'woche' }); frag({ art: 'einzeln' }); for (const id of F) frag({ art: 'gegen', id });
  const z = frag({ art: 'ziel', zid: 'woche' }); for (const q of (z.ziele || []).slice(1)) frag({ art: 'ziel', zid: q.id }); const h = frag({ art: 'halt' }); for (const p of (h.p || []).slice(0, 40)) frag({ art: 'punkt', wie: p.art, i: p.i });
  return { e, faelle: F.length };
}
for (const n of DATEN) {
  const P = JSON.parse(fs.readFileSync(`${S}/prod/abn96/${n}.json`, 'utf8')), t = Date.now(), a = lauf(ALT, P), b = lauf(NEU, P); let anders = 0; const arten = {};
  for (const [k, v] of a.e) if (b.e.get(k) !== v) { anders++; const x = JSON.parse(k)[0].art; arten[x] = (arten[x] || 0) + 1; }
  console.log(`${n}: ${a.faelle} Fälle, ${a.e.size} Fragen an den alten, ${b.e.size} an den neuen Kern · anders: ${anders}${anders ? ' ' + JSON.stringify(arten) : ''} · ${Math.round([...a.e.values()].reduce((s, x) => s + x.length, 0) / 1024)} KB Antworten · ${Math.round((Date.now() - t) / 1000)} s`);
}
