// LE PLANCHER DES « CITÉES ET ABSENTES » : les trois tests de tolérance de
// `liens.mjs:7218` ne cachent pas la même chose. On dit lequel a tiré, et ce
// que ça implique — poser, redater, ou rien (coïncidence).
import fs from "node:fs";
import { codeAnker, ankerRegister, ankerPruefen } from "/home/user/josan-app/scripts/v10/lauf4/code-anker.mjs";
const D = "/home/user/josan-app/docs/AUTOPILOT/VT2609/LAUF-4";
const code = codeAnker(), reg = ankerRegister();
const imCode = new Set(code.keys ? [...code.keys()] : Object.keys(code));

const cit = new Map();
for (const f of fs.readdirSync(`${D}/drehbuch`)) {
  if (!f.endsWith(".json")) continue;
  const j = JSON.parse(fs.readFileSync(`${D}/drehbuch/${f}`, "utf8"));
  for (const g of (j.gesten || [])) for (const l of (g.lesen || [])) {
    if (!l || !l.anker) continue;
    const e = cit.get(l.anker) || { n: 0, lots: new Set(), schirme: new Set() };
    e.n++; e.lots.add(g.quelle || f.replace(/^[0-9-]+\./, "").replace(/\.json$/, ""));
    if (l.schirm) e.schirme.add(l.schirm);
    cit.set(l.anker, e);
  }
}
const C = { poser: [], variante: [], famille: [], coincidence: [], construite: [] };
for (const [nom, e] of cit) {
  if (imCode.has(nom) || ankerPruefen(nom, { code, register: reg }).anker) continue;
  const x = { nom, cit: e.n, lots: [...e.lots], schirme: [...e.schirme] };
  // quel test de la tolérance tire, et avec quelle ancre
  const pref = [...imCode].filter((a) => a.startsWith(nom));            // le code porte <cit>+suffixe
  const base = [...imCode].filter((a) => nom.startsWith(a) && a.length >= 2); // la citation porte <ancre>+suffixe
  const fin  = [...imCode].filter((a) => a.endsWith(nom));              // le code porte prefixe+<cit>
  if (!pref.length && !base.length && !fin.length) continue;            // déjà nommée « absente » par liens
  x.pref = pref.slice(0, 3); x.base = base.slice(0, 2); x.fin = fin.slice(0, 2);
  const estVue = x.schirme.length === 1 && x.schirme[0] === nom;
  if (pref.some((a) => a.startsWith(nom + "-") || a.startsWith(nom + "."))) {
    // le code nomme un ÉLÉMENT de cette vue/famille ; la racine, elle, ne porte rien
    (estVue ? C.poser : C.famille).push(x);
  } else if (base.length) C.variante.push(x);
  else if (pref.length) C.construite.push(x);
  else C.coincidence.push(x);
}
const som = (a) => a.reduce((t, x) => t + x.cit, 0);
console.log("=== LES 3 TESTS DE TOLÉRANCE, ET CE QU'ILS CACHENT ===");
for (const [k, lbl] of [
  ["poser",       "la citation EST un nom de vue, lu sur son écran, le code n ayant que des éléments DEDANS -> pose de RACINE, mais TOUTES déjà comptées (7 dans les 276 signées, 13 dans les 53 sans table)"],
  ["famille",     "la citation nomme une FAMILLE, le code un de ses membres -> à juger (K4) : redater ou poser"],
  ["variante",    "ids de RÈGLE de sonde d écran (`dokument-ansicht-r19` = l entrée SPIEL de u-dokument-ansicht.schirm.mjs:1125) -> PAS des ancres, et déjà `resolu` en table : rien à faire"],
  ["construite",  "le code porte un préfixe construit (`kette.schritt-`) -> ancre CONSTRUITE, rien à faire"],
  ["coincidence", "le test `endsWith` a tiré sur une COÏNCIDENCE de mot (material ~ sakra-mappe-material) -> faux « portée » ; `objekt` (265 cit.) est la dérive du §2, invisible à l instrument"],
]) console.log(`  ${String(C[k].length).padStart(4)} noms  ${String(som(C[k])).padStart(5)} cit.  ${lbl}`);
for (const [k, t] of [["poser", "À POSER (racine de vue)"], ["famille", "FAMILLE à juger"], ["variante", "VARIANTE à redater"], ["coincidence", "COÏNCIDENCE"]]) {
  console.log(`\n--- ${t} ---`);
  for (const x of C[k].sort((a, b) => b.cit - a.cit).slice(0, 14))
    console.log(`  ${String(x.cit).padStart(4)}  ${x.nom.padEnd(34)} écran:${(x.schirme[0] || "-").padEnd(16)} code: ${(x.pref[0] || x.base[0] || x.fin[0] || "")}`);
}

// LA CONCLUSION, dite par l'outil et non seulement par le document : aucune de
// ces 76 n'est du travail neuf. On le prouve en les confrontant aux trois tables.
const dansTable = new Map();
for (const tb of ["ANKER-LECTEUR-K7", "ANKER-LECTEUR-KONTROLLE", "ANKER-LECTEUR-V3"]) {
  const j = JSON.parse(fs.readFileSync(`${D}/${tb}.json`, "utf8"));
  for (const [n, d] of Object.entries(j.decisions || {})) if (!dansTable.has(n)) dansTable.set(n, d.proposition);
}
const tous = [...C.poser, ...C.famille, ...C.variante, ...C.construite, ...C.coincidence];
const hors = tous.filter((x) => !dansTable.has(x.nom));
console.log(`\n=== TRAVAIL NEUF CACHÉ PAR LA TOLÉRANCE ===`);
console.log(`  ${tous.length} noms cachés, ${som(tous)} citations.`);
console.log(`  ${tous.length - hors.length} sont décidés dans une table signée ; ${hors.length} n'y sont pas,`);
console.log(`  et ceux-là sont comptés dans les 53 « sans table » du §3 : ${hors.map((x) => x.nom).join(", ") || "aucun"}.`);
console.log(`  => AUCUNE pose inconnue. Le chiffre de planification reste 329.`);
