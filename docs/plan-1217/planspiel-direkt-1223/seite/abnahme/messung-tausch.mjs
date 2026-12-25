import fs from 'node:fs'; import zlib from 'node:zlib';
// Der echte Tausch der Seite, siebenmal, Gerät viermal gebremst: PS_NUR=390 PS_DIREKT=… node abnahme/messung-tausch.mjs → [erstes, lang, laengste] in ms. Erfundene Daten.
process.env.PS_APP_DATEN = new URL('./daten-film.json', import.meta.url).pathname; const { mitD3, probe } = await import('./lib.mjs');
const P = JSON.parse(fs.readFileSync(process.env.PS_APP_DATEN,'utf8')), aus = t => { if (t && typeof t==='object') return t; const s=String(t).trim(); return JSON.parse(s[0]==='{'?s:zlib.inflateRawSync(Buffer.from(s,'base64')).toString()); }, wo = ['d1','d2','d3'].find(k=>{const b=aus(P[k]);return b.kern&&b.kern.jetzt}), basis = aus(P[wo]);
await probe('mess', null, async T => { const { p } = T, w = ms => p.waitForTimeout(ms); mitD3.ruhe = true; mitD3.dossier1225 = true; mitD3.zeitfilm1225 = true; await p.reload(); await w(3000); const uhr0 = await T.js(() => Date.now());
 const c = await p.context().newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate',{rate:4}); const l = [];
 const d3 = () => ({ ...aus(P.d3) });
 for (let k=1;k<=7;k++) { await T.js(() => { window.KENN = 1; }); const kl = JSON.parse(JSON.stringify(basis)); kl.probe = k; if (wo === 'd3') Object.assign(kl, mitD3); const neuD = { art:'stand', quelle:'direkt', gelesen:new Date(uhr0+k*7*6e4).toISOString(), d1:P.d1,d2:P.d2,d3:P.d3,[wo]:JSON.stringify(kl), nichtGelesen:[] }; if (wo !== 'd3') neuD.d3 = JSON.stringify({ ...aus(P.d3), ...mitD3 }); await T.app(neuD, 100);
  let ok=0; for (let i=0;i<120;i++){ await w(250); const f = p.frames().find(f=>/stadt\.html/.test(f.url())&&1); let q=1; for (const f of p.frames()) { try { if (await f.evaluate(()=>window.FERTIG===1&&window.frameElement.className===''&&!window.KENN&&typeof LEBENFILM!=='undefined')) { ok=f; } } catch{} } if(ok)break; } if(!ok){l.push('kein Tausch');continue;}
  await w(4000); l.push(await ok.evaluate(async()=>{ if(!LEBENFILM.an) return 'aus'; const m=await LEBENFILM.mass(); return m&&[m.erstes,Math.round(m.lang),Math.round(m.laengste)]; })); }
 console.log('erstes,lang,laengste', JSON.stringify(l)); });
