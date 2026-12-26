import { probe } from './lib.mjs';
await probe('zz-frist-' + process.env.WIE, process.argv[2], async T => { await T.rechnet(); const r = await T.js(() => OBJ.map((o, i) => [o, i]).filter(([o]) => o.a === 'uhr' && o.ab == null && (o.z === 'w' || o.z === 'x')).map(([o, i]) => [(STAU.von(i) || {}).u, o.n, o.u, o.z]));
 const z = {}; r.forEach(x => { (z[x[0]] = z[x[0]] || []).push(x[1] + ' | ' + x[2]); }); for (const k in z) console.log(process.env.WIE, k, z[k].length, z[k].slice(0, 4)); });
