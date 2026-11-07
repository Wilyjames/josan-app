// usage: node regress.mjs <worktree> > out.json  — fautes du juge par geste
import path from "node:path";
const wt = process.argv[2]; process.chdir(wt);
const m = await import(path.join(wt, "scripts/v10/lauf4/ecran/pruefen.mjs"));
const rz = await import(path.join(wt, "scripts/v10/lauf4/ecran/rezepte.mjs"));
const kat = rz.katalogLesen();
const r = m.pruefeFenster(undefined, { katalog: kat.rezepte });
const out = {};
for (const t of r.tage) for (const e of t.fehler) out[`${t.tag}|${e.id}`] = e.fehler.join(" ¦ ");
console.log(JSON.stringify({ nKat: kat.rezepte.size, kf: kat.fehler, spielbar: r.spielbar, fehler: out }));
