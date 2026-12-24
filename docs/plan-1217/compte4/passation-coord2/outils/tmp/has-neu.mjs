import fs from 'node:fs'; import path from 'node:path';
const w = process.argv[2]; process.chdir(w);
const m = await import(path.resolve(w, process.argv[3] || 'src/lib/cssHasEben.js')).catch((e) => { console.log(String(e).slice(0,200)); process.exit(1) });
