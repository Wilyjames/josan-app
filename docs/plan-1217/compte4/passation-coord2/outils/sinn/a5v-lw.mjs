import fs from 'fs'; import zlib from 'zlib';
const d = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), h = JSON.parse(zlib.inflateRawSync(Buffer.from(d.d1, 'base64')).toString()), RE = h.RE || h.re || h;
const mask = s => String(s).replace(/\p{Lu}[\p{L}-]+,? \p{Lu}[\p{L}-]+/gu, 'X X').replace(/\d+,\d+/g, 'n,n');
const m = (RE.m || {}).kommt || {}; const k = m.k || {}; console.log(Object.keys(k)); console.log((k.lw || []).map(q => [q[0], typeof q[1], typeof q[2], mask(q[3])]));
console.log((k.h || []).map(x => ({ k: x.k, bis: x.bis, ve: mask(x.ve), gr: mask(x.gr).slice(0, 160) })));
