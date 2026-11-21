// resume.mjs <fichier.json> : liste dédoublonnée des constats
import fs from "node:fs";
const d = JSON.parse(fs.readFileSync(process.argv[2]));
for (const z of d.aus) { if (z.light.querscroll || z.dark.querscroll) console.log(`${z.wo} QUERSCROLL clair ${z.light.querscroll} sombre ${z.dark.querscroll}`);
  for (const t of ["light", "dark"]) { const m = z[t]; for (const k of ["ausbruch", "kontrast", "schnitt", "ueberlapp"]) { const seen = new Map(); for (const f of m[k]) { const key = f.was + "|" + f.wie.replace(/\d+/g, "#"); if (!seen.has(key)) seen.set(key, [f, 0]); seen.get(key)[1]++; }
    for (const [, [f, n]] of [...seen].slice(0, 8)) console.log(`${z.wo} [${t === "light" ? "clair" : "sombre"}] ${k} x${n}: ${f.was} «${f.text}» ${f.wie}`); } } }
