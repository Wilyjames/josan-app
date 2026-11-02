// RECOMPTE HONNÊTE DU « RESTE À POSER », à la source.
// Trois sources croisées, aucune classe devinée :
//   ① les DÉCISIONS des trois tables de K7 (proposition + vocabulaire) ;
//   ② les CITATIONS comptées dans le Drehbuch lui-même ;
//   ③ trois LECTURES du dépôt : le relevé, les props `anker`, les ids de recette.
import fs from "node:fs";
import { codeAnker, ankerRegister, ankerPruefen } from "/home/user/josan-app/scripts/v10/lauf4/code-anker.mjs";

const D = "/home/user/josan-app/docs/AUTOPILOT/VT2609/LAUF-4";
const SRC = "/home/user/josan-app/src";

// ① les décisions « ancre-a-poser », par nom distinct
const aPoser = new Map();   // nom -> { lots:Set, voc:Set, poser:{} }
for (const tb of ["ANKER-LECTEUR-K7", "ANKER-LECTEUR-KONTROLLE", "ANKER-LECTEUR-V3"]) {
  const j = JSON.parse(fs.readFileSync(`${D}/${tb}.json`, "utf8"));
  for (const [nom, d] of Object.entries(j.decisions || {})) {
    if (d.proposition !== "ancre-a-poser") continue;
    const e = aPoser.get(nom) || { lots: new Set(), voc: new Set(), poser: null };
    e.lots.add(tb.replace("ANKER-LECTEUR-", ""));
    e.voc.add(d.vocabulaire || "(absent)");
    e.poser = e.poser || d.poser || null;
    aPoser.set(nom, e);
  }
}

// ② les citations, comptées dans le Drehbuch (rezept.anker / ankerVorschlag / lesen[].anker)
const cit = new Map();
for (const f of fs.readdirSync(`${D}/drehbuch`)) {
  if (!f.endsWith(".json")) continue;
  const j = JSON.parse(fs.readFileSync(`${D}/drehbuch/${f}`, "utf8"));
  for (const g of (j.gesten || [])) {
    const noms = [];
    if (g.rezept) noms.push(...(g.rezept.anker || []), ...(g.rezept.ankerVorschlag || []));
    for (const l of (g.lesen || [])) if (l && l.anker) noms.push(l.anker);
    for (const n of noms) cit.set(n, (cit.get(n) || 0) + 1);
  }
}

// ③ les trois lectures du dépôt
const code = codeAnker(), reg = ankerRegister();
const recettes = new Set();
for (const f of fs.readdirSync(`${SRC}/diagnose`)) {
  if (!f.endsWith(".json")) continue;
  for (const m of fs.readFileSync(`${SRC}/diagnose/${f}`, "utf8").matchAll(/"id"\s*:\s*"([a-z0-9][a-z0-9-]+)"/g)) recettes.add(m[1]);
}
const propAnker = new Set();
(function scan(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = `${d}/${e.name}`;
    if (e.isDirectory()) { if (!/__tests__|node_modules|diagnose/.test(e.name)) scan(p); continue; }
    if (!/\.(jsx?|tsx?)$/.test(e.name)) continue;
    for (const m of fs.readFileSync(p, "utf8").matchAll(/\banker=\{?"([^"]+)"\}?/g)) propAnker.add(m[1]);
  }
})(SRC);

// les dérives que `--pruefen` nomme, plus les noms à DEUX verdicts de l'extraction
const DERIVES = new Set(["objekt", "einsatzleiter-fg-fahrer-fehlt", "master-mois-reouvrir",
                         "master-personalakte-trennen"]);
// le classement : chaque nom tombe dans UNE classe, dans cet ordre
// `nom-de-vue` N'EST PAS une classe à part : c'est une vraie pose, le nom de la vue sur
// son élément racine. Preuve : `postfach` est classé `nom-de-vue` par K7, et il est posé
// et RELEVÉ à BaustellenPostfach.jsx:1045. Seuls les ids de RECETTE n'en sont pas.
const C = { deja: [], invisible: [], recette: [], derive: [], reste: [] };
for (const [nom, d] of aPoser) {
  const n = { nom, cit: cit.get(nom) || 0, lots: [...d.lots], voc: [...d.voc], poser: d.poser };
  if (ankerPruefen(nom, { code, register: reg }).anker) C.deja.push(n);
  else if (propAnker.has(nom)) C.invisible.push(n);
  else if (d.voc.has("recette-d-ecran-p5") || recettes.has(nom)) C.recette.push(n);
  else if (DERIVES.has(nom)) C.derive.push(n);
  else C.reste.push(n);
}

const som = (a) => a.reduce((s, x) => s + x.cit, 0);
const L = [];
L.push("=== RECOMPTE DU RESTE A POSER, a la source (pas depuis l extraction) ===");
L.push(`noms distincts encore decides « ancre-a-poser » dans les trois tables : ${aPoser.size}`);
L.push(`citations de ces noms, comptees dans le Drehbuch : ${som([...C.deja, ...C.invisible, ...C.recette, ...C.derive, ...C.reste])}`);
L.push("");
for (const [k, lbl] of [
  ["reste",      "RESTENT VRAIMENT A POSER            — les lots ANC"],
  ["deja",       "DEJA POSES et VUS par le releve     — table perimee, K7 re-signe"],
  ["invisible",  "DEJA POSES en prop `anker`, INVISIBLES au releve — K7, une ligne"],
  ["recette",    "ids de RECETTE d ecran P5           — pas des ancres"],
  ["derive",     "DERIVES de nommage encore ouvertes  — K7 / K4"],
]) L.push(`  ${String(C[k].length).padStart(4)} noms   ${String(som(C[k])).padStart(6)} cit.   ${lbl}`);

// le vrai reste, groupé par FICHIER de pose (ce que K7 nomme `poser.datei`)
const parFichier = new Map();
for (const n of C.reste) {
  const f = (n.poser && n.poser.datei) || "(fichier non nomme par K7)";
  const e = parFichier.get(f) || { noms: 0, cit: 0 };
  e.noms++; e.cit += n.cit; parFichier.set(f, e);
}
L.push("");
L.push(`=== LE VRAI RESTE, PAR FICHIER DE POSE (${C.reste.length} noms, ${som(C.reste)} citations, ${parFichier.size} fichiers) ===`);
for (const [f, e] of [...parFichier].sort((a, b) => b[1].cit - a[1].cit).slice(0, 20))
  L.push(`  ${String(e.cit).padStart(5)} cit.  ${String(e.noms).padStart(3)} noms  ${f}`);

console.log(L.join("\n"));

// ============================================================================
//  §2 · D'OÙ VIENT LE CHIFFRE DE CITATIONS DE L'EXTRACTION, et ce qu'il omet.
//  §3 · LES LOTS SANS TABLE : ce que le Drehbuch cite et que personne ne porte.
//  Les deux se mesurent, aucun n'est supposé.
// ============================================================================
const LOTS_T = { "ANKER-LECTEUR-K7": ["woche3", "stoerung"],
                 "ANKER-LECTEUR-KONTROLLE": ["kontrolle"], "ANKER-LECTEUR-V3": ["v3"] };
const porte = new Map();      // nom décidé « ancre-a-poser » -> lots que sa table couvre
const dansTable = new Set();  // tout nom présent dans une table, quelle que soit la décision
for (const [tb, lots] of Object.entries(LOTS_T)) {
  const j = JSON.parse(fs.readFileSync(`${D}/${tb}.json`, "utf8"));
  for (const [nom, d] of Object.entries(j.decisions || {})) {
    dansTable.add(nom);
    if (d.proposition !== "ancre-a-poser") continue;
    const s = porte.get(nom) || new Set(); for (const l of lots) s.add(l); porte.set(nom, s);
  }
}

const g2 = { lesenCouvert: 0, lesenNon: 0, geste: 0 };
const libre = new Map();      // nom hors table -> { lesen, geste, lots, schirme }
const jours = new Map();      // lot -> journées de Drehbuch
for (const f of fs.readdirSync(`${D}/drehbuch`)) {
  if (!f.endsWith(".json")) continue;
  const lotF = f.replace(/^[0-9-]+\./, "").replace(/\.json$/, "");
  jours.set(lotF, (jours.get(lotF) || 0) + 1);
  const j = JSON.parse(fs.readFileSync(`${D}/drehbuch/${f}`, "utf8"));
  for (const g of (j.gesten || [])) {
    const lot = g.quelle || lotF;
    const vu = (n, k, schirm) => {
      if (porte.has(n)) { if (k === "geste") g2.geste++; else g2[porte.get(n).has(lot) ? "lesenCouvert" : "lesenNon"]++; }
      if (dansTable.has(n)) return;
      const e = libre.get(n) || { lesen: 0, geste: 0, lots: new Set(), schirme: new Set() };
      e[k]++; e.lots.add(lot); if (schirm) e.schirme.add(schirm); libre.set(n, e);
    };
    if (g.rezept) { for (const n of (g.rezept.anker || [])) vu(n, "geste", g.rezept.schirm);
                    for (const n of (g.rezept.ankerVorschlag || [])) vu(n, "geste", g.rezept.schirm); }
    for (const l of (g.lesen || [])) if (l && l.anker) vu(l.anker, "lesen", l.schirm);
  }
}

const M = [];
M.push("");
M.push("=== §2 LES CITATIONS : le chiffre de l extraction, reproduit et decompose ===");
M.push(`  ${String(g2.lesenCouvert).padStart(5)}  cote LECTEUR, dans un lot que la table portant le nom COUVRE  <-- le chiffre de l extraction`);
M.push(`  ${String(g2.lesenNon).padStart(5)}  cote LECTEUR, dans un lot qu AUCUNE table portant le nom ne couvre`);
M.push(`  ${String(g2.geste).padStart(5)}  cote GESTE (rezept.anker + ankerVorschlag) : le tas n en compte aucune, par construction`);
M.push(`  ${String(g2.lesenCouvert + g2.lesenNon + g2.geste).padStart(5)}  poids reel des ${aPoser.size} noms dans le Drehbuch`);

M.push("");
M.push("=== §3 LES LOTS DU DREHBUCH, et celui qui n a pas de table ===");
for (const [l, n] of [...jours].sort((a, b) => b[1] - a[1])) {
  const t = Object.entries(LOTS_T).find(([, ls]) => ls.includes(l));
  M.push(`  ${String(n).padStart(3)} journees  ${l.padEnd(12)} ${t ? t[0] : "*** AUCUNE TABLE ***"}`);
}

// les noms qu'aucune table ne porte, classés par les mêmes trois lectures
const H = { releve: [], prop: [], recette: [], css: [], vueTor: [], vueNue: [], autre: [], sansEcran: [] };
let srcTxt = "";
(function lire(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = `${d}/${e.name}`;
    if (e.isDirectory()) { if (!/__tests__|node_modules/.test(e.name)) lire(p); continue; }
    if (/\.(jsx?|tsx?)$/.test(e.name)) srcTxt += fs.readFileSync(p, "utf8");
  }
})(SRC);
for (const [nom, e] of libre) {
  const x = { nom, cit: e.lesen + e.geste, lesen: e.lesen, geste: e.geste, lots: [...e.lots], schirme: [...e.schirme] };
  if (ankerPruefen(nom, { code, register: reg }).anker) H.releve.push(x);
  else if (propAnker.has(nom)) H.prop.push(x);
  else if (recettes.has(nom)) H.recette.push(x);
  else if (/^[.#[]/.test(nom)) H.css.push(x);
  else if (x.schirme.length === 0) H.sansEcran.push(x);
  else if (x.schirme.length === 1 && x.schirme[0] === nom)
    (new RegExp(`data-anker="${nom.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}\\.tor"`).test(srcTxt) ? H.vueTor : H.vueNue).push(x);
  else H.autre.push(x);
}
const somH = (a) => a.reduce((s, x) => s + x.cit, 0);
M.push("");
M.push("=== §3 CE QUE LE DREHBUCH CITE ET QU AUCUNE TABLE NE PORTE ===");
for (const [k, lbl] of [
  ["vueNue",    "NOM DE VUE, la vue ne porte RIEN           -> de VRAIES POSES, non attribuees"],
  ["autre",     "ecran != nom, candidats d ancre            -> a verser dans une table"],
  ["vueTor",    "NOM DE VUE, mais l app porte `<nom>.tor`   -> DERIVE, a redater (K4/K7)"],
  ["sansEcran", "la citation ne declare aucun ecran         -> `ohne-schirm` par citation (K4)"],
  ["css",       "selecteurs CSS bruts (.x / #x / [x])       -> pas des ancres"],
  ["recette",   "ids de RECETTE d ecran                     -> pas des ancres"],
  ["prop",      "poses en prop `anker`, invisibles au releve -> K7, une ligne"],
  ["releve",    "deja RELEVES dans le code                  -> rien a faire"],
]) M.push(`  ${String(H[k].length).padStart(4)} noms  ${String(somH(H[k])).padStart(5)} cit.  ${lbl}`);
M.push("");
M.push(`=== LE CHIFFRE DE PLANIFICATION : ${C.reste.length} signes + ${H.vueNue.length + H.autre.length} sans table = ${C.reste.length + H.vueNue.length + H.autre.length} poses ===`);
M.push(`  (et non ${aPoser.size} : l extraction compte 86 non-poses et ignore les ${H.vueNue.length + H.autre.length} que personne ne porte)`);
M.push("");
M.push("les noms de vue a poser, par poids :");
M.push("  " + H.vueNue.sort((a, b) => b.cit - a.cit).map((x) => `${x.nom}(${x.cit})`).join(" "));
console.log(M.join("\n"));
