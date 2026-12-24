import { alt, saetze } from './saetze-probe.mjs'; import fs from 'fs'; import zlib from 'node:zlib'; const aus = t => { const s = String(t).trim(); return JSON.parse(s[0] === '{' ? s : zlib.inflateRawSync(Buffer.from(s, 'base64')).toString('utf8')); };
let n=0,d=0,mehr=0; const geh=x=>{ if(typeof x==='string'){ n++; const a=alt(x),b=saetze(x); if(a.length>1)mehr++; if(JSON.stringify(a)!==JSON.stringify(b)) d++; } else if(x&&typeof x==='object') for(const k in x) geh(x[k]); };
for(const f of process.argv.slice(2)) { const P = JSON.parse(fs.readFileSync(f,'utf8')); for (const k of ['d1','d2','d3']) geh(aus(P[k])); }
const eigen=['Bis 27.12. Ohne ihn fällt es aus. 48 Std. aus.','5 Std. 3 Schichten offen. 2 davon heute.','Nr. 4 fehlt. Nr. 5 auch.','ca. 5 Std. aus. Dazu 2.','So. Ab. „Zitat.“ Dann. (so) . Ende','A. B. c. D','12. Dazu 3. Seit 4. Ohne 5.','Läuft? Ja! Nein.  Doppelt.  Leer','x.','',' ','Öl. Über. 3','(ok). 5 weitere','ab. 5 cd. Ef'];
let e=0; for(const t of eigen) if(JSON.stringify(alt(t))!==JSON.stringify(saetze(t))) e++;
console.log('Texte',n,'· davon mit mehreren Sätzen',mehr,'· Unterschiede',d,'· eigene Fälle',eigen.length,'· Unterschiede',e);
