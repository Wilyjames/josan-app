#!/usr/bin/env node
// LOTS-RESTES · 25.12.2026 — CE QUI N'EST PAS ENCORE LU, ET OÙ L'INSCRIRE. Les trois registres de lecture (D1, D2, paie) se rouvrent à chaque train.
//  node scripts/lecture/nachtragen.mjs                    → montre chaque fichier neuf en entier, sinon le diff depuis la version inscrite. À LIRE.
//  node scripts/lecture/nachtragen.mjs <constats.json>    → { "<chemin>": "constat réel" } : range chacun dans son registre et refait les assembleurs.
//  Un constat dit ce que le code fait, pas « ok ». Un chemin qui n'attend rien est refusé ; ce qui reste non lu est nommé (code 1).
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fichiersLecture } from "../../tests/ablaeufe-1216/d2-appels.mjs";
import { manques, registreFusion } from "../../docs/ablaeufe-1216/dissection/d1-nachlesen.mjs";

const D = "docs/ablaeufe-1216/dissection/", D1 = `${D}d1-nachlesen-1218-restes.json`;
const lies = (p) => JSON.parse(readFileSync(p, "utf8")), zahl = (t) => t.split("\n").length - (t.endsWith("\n") ? 1 : 0), git = (...a) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] });
const bisVon = (e) => Math.max(0, ...((e && e.tranches) || []).map((t) => t[1]));
/** → [{ art, f, e, bis, n }] : ce que chaque registre attend encore. */
function offen() {
  const reste = lies(`${D}d1-reste.json`).registre, fusion = registreFusion(), d1 = [...new Set(manques().filter((s) => !reste.includes(s)).map((s) => s.split(" ")[0]))];
  const quellen = [["d1", fusion, d1], ["d2", lies(`${D}registre-lecture.json`).fichiers, fichiersLecture()], ["paie", lies(`${D}lohn/registre-lecture.json`).fichiers, readFileSync(`${D}lohn/perimetre.txt`, "utf8").split("\n").filter(Boolean)]];
  return quellen.flatMap(([art, R, F]) => F.map((f) => ({ art, f, e: R[f] || null, bis: bisVon(R[f]), n: zahl(readFileSync(f, "utf8")) })).filter((x) => !x.e || x.e.lignes !== x.n || x.bis < x.n));
}
function zeigen({ art, f, e, bis, n }) {
  if (!e || !bis) return `#### [${art}] NEUF ${f} (${n})\n${readFileSync(f, "utf8")}`;
  const base = git("log", "--format=%H", "-80", "--", f).trim().split("\n").find((c) => { try { return zahl(git("show", `${c}:${f}`)) === e.lignes; } catch { return false; } });
  return `#### [${art}] ${f} (inscrit jusqu'à ${bis} de ${e.lignes}, aujourd'hui ${n}) depuis ${base ? base.slice(0, 11) : "?"}\n${base ? git("diff", "-U0", base, "--", f) : readFileSync(f, "utf8")}`;
}
function schreibe(p, j) { const raw = readFileSync(p, "utf8"), ind = [1, 2].find((i) => JSON.stringify(JSON.parse(raw), null, i).trim() === raw.trim()); if (!ind) throw new Error(`${p} : mis en page à la main`); writeFileSync(p, JSON.stringify(j, null, ind) + (raw.endsWith("\n") ? "\n" : "")); }

const l = offen();
if (!process.argv[2]) { console.log(l.length ? l.map(zeigen).join("\n\n") : "Tout est lu et inscrit."); process.exit(l.length ? 1 : 0); }
const satz = lies(process.argv[2]), heute = new Date().toISOString().slice(0, 10);
for (const f of Object.keys(satz)) { if (!l.some((x) => x.f === f)) throw new Error(`${f} n'attend rien`); if (String(satz[f]).trim().length < 40) throw new Error(`${f} : le constat dit ce que le code fait`); }
const LOT = { ln: "ln1", projekte: "projekte1", projektierung: "projektierung1", tagesbericht: "tagesbericht1", dokumentation: "ln1", anschlaege: "anschlaege1" };
const wo = ({ art, f }) => {
  if (art === "d1") return D1;
  const ort = art === "d2" ? `${D}d2-lots/` : `${D}lohn/`, da = readdirSync(ort).filter((x) => (art === "d2" ? /\.json$/ : /^lot-\d\d\.registre\.json$/).test(x)).find((x) => (lies(ort + x).fichiers || {})[f]);
  if (da) return ort + da; if (art === "d2") return `${ort}${LOT[f.split("/")[2]] || "projekte1"}.json`;
  const lot = readdirSync(ort).filter((x) => /\.liste$/.test(x)).find((x) => readFileSync(ort + x, "utf8").split("\n").includes(f)); if (!lot) throw new Error(`${f} : dans aucun lot de la paie (lohn/lot-NN.liste)`); return ort + lot.replace(".liste", ".registre.json");
};
for (const x of l) if (satz[x.f]) {
if (x.bis >= x.n) {   // le fichier a rétréci : ses tranches s'arrêtent à sa dernière ligne d'aujourd'hui, le constat du changement s'ajoute à la dernière
    const p = wo(x), j = lies(p), e = j.fichiers[x.f], tr = e.tranches.filter((t) => t[0] <= x.n).map((t) => [t[0], Math.min(t[1], x.n), ...t.slice(2)]); if (x.art === "d1") throw new Error(`${x.f} : le fichier a rétréci, le registre D1 se répartit sur plusieurs parts : à la main`);
    tr[tr.length - 1][2] = `${tr[tr.length - 1][2]} · Raccourci, relu le ${heute} (diff entier) : ${satz[x.f]}`; j.fichiers[x.f] = { ...e, lignes: x.n, tranches: tr }; schreibe(p, j); console.log(`${x.f} → ${p.slice(D.length)} (raccourci)`); continue;
  }
  const p = wo(x), j = lies(p), e = j.fichiers[x.f], alt = e || (x.art === "d1" ? { tranches: [] } : null);
  j.fichiers[x.f] = { lignes: x.n, tranches: [...(alt ? alt.tranches : []), x.bis ? [x.bis + 1, x.n, `Changement depuis le registre, relu le ${heute} (diff entier) : ${satz[x.f]}`] : [1, x.n, `Neuf, lu en entier le ${heute} : ${satz[x.f]}`]] };
  schreibe(p, j); console.log(`${x.f} → ${p.slice(D.length)}`);
}
for (const s of ["lohn/zusammenfuehren.mjs", "d2-zusammenfuehren.mjs"]) if (existsSync(D + s)) execFileSync("node", [D + s], { stdio: ["ignore", "ignore", "inherit"] });
const nochOffen = l.filter((x) => !satz[x.f]); for (const x of nochOffen) console.log(`pas encore lu : ${x.f}`); process.exit(nochOffen.length ? 1 : 0);
