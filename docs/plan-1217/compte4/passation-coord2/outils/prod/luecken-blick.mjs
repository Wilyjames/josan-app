import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
await p.goto('file://' + process.argv[2]); await p.waitForFunction(() => window.FERTIG === 1, null, { timeout: 60000 });
console.log(await p.evaluate(() => { const zu = (l, f) => { const m = {}; l.forEach(o => { const k = f(o); m[k] = (m[k] || 0) + 1; }); return m; }; const alle = OBJ.map((o, d) => ({ ...o, d }));
  const inH = new Map(); for (const [k, h] of Object.entries(HAUS)) h.r.forEach(r => (r[3] || []).forEach(d => { if (!inH.has(d)) inH.set(d, k.replace(/^(bs|ma|bed)\..*/, '$1')); }));
  const nF = alle.filter(o => !o.f), nFh = nF.filter(o => (o.h || []).length), q = alle.filter(o => o.q && o.q.some(x => !x)), offen = alle.filter(o => ['warn', 'rot', 'w', 'r', 'wartet', 'block'].includes(o.z)), ohneGriff = offen.filter(o => !(o.h || []).length);
  return JSON.stringify({ n: alle.length, z: zu(alle, o => o.z), mitFrist: zu(alle.filter(o => o.f), o => /ohne Frist/i.test(o.f) ? 'ohne Frist' : /^Frist: /.test(o.f) ? 'Frist: ' : 'anders'), ohneF: nF.length, ohneF_a: zu(nF, o => o.a + '/' + o.z), ohneF_mitGriff: zu(nFh, o => (inH.get(o.d) || '-') + '/' + o.a + '/' + o.z), qLuecken: q.length, qWelche: zu(q, o => (inH.get(o.d) || '-') + '/' + o.a + ':' + o.q.map((x, i) => x ? '' : i).join('')), offen: offen.length, ohneGriff: zu(ohneGriff, o => (inH.get(o.d) || '-') + '/' + o.a + '/' + o.z) }, null, 1); }));
await b.close();
