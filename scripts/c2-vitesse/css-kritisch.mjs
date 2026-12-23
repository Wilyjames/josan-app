// ============================================================
//  C2-VITESSE P4 (22.12.2026) — la feuille critique (perf:css_kritisch_1221) : scripts/lib/css-kritisch-1221.gen.json.
//
//  Écrire la liste depuis la couverture Chromium des premiers écrans (banc app.mjs --css-nutzung), puis le texte :
//    node scripts/c2-vitesse/app.mjs --dist <dist> --cles <clés> --rollen <Büro> --breiten 390,820,1280 --css-nutzung <dossier>/c.json
//    node scripts/c2-vitesse/css-kritisch.mjs --abdeckung <dossier>
//  La feuille a changé (styles.js ou un de ses imports) : même liste de règles, texte et empreinte recalculés :
//    node scripts/c2-vitesse/css-kritisch.mjs --erneuern
//  Compléter la liste avec des règles relevées ailleurs (écrans de démarrage : start-schirme.mjs --sammeln f.json) :
//    node scripts/c2-vitesse/css-kritisch.mjs --dazu <f.json>
//  Vérifier (sans navigateur) : 0 = à jour ; 1 = à renouveler (règles disparues, texte ou empreinte d'une autre feuille) :
//    node scripts/c2-vitesse/css-kritisch.mjs --pruefen
//  Une liste périmée ne casse rien : au build, le plugin le voit (empreinte) et sert la feuille entière, comme AUS.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { PFADE, quellenHash, quellenDateien } from "../lib/css-kritisch-1221.mjs";
import { regelSchluessel, alleSchluessel, teilmenge, stilLaden, jetonsPruefen } from "./css-teilmenge.mjs";

const arg = (n) => { const i = process.argv.indexOf("--" + n); return i < 0 ? null : (process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : true); };
const postcss = createRequire(import.meta.url)("postcss");
const DOC = "GÉNÉRÉ par scripts/c2-vitesse/css-kritisch.mjs — ne pas éditer. perf:css_kritisch_1221 (interrupteur de BUILD VITE_PERF_CSS_KRITISCH_1221) : "
  + "`regeln` = les règles de la feuille de l'app employées par les premiers écrans (banc app.mjs --css-nutzung : règles qui touchent un élément, et couverture Chromium) ; "
  + "`css` = ces règles, tirées de la feuille d'aujourd'hui dans son ordre (la feuille critique) ; `jetons` = les noms que styles.js exporte hors `css` ; "
  + "`hash` = empreinte de styles.js et de ses imports. Lu au build par scripts/lib/css-kritisch-1221.mjs. Contrôle : --pruefen ; feuille changée : --erneuern.";

function ausAbdeckung(dir) {
  const dateien = fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
  if (!dateien.length) throw new Error("aucune couverture dans " + dir);
  const benutzt = new Set(); let text0 = null; const quellen = [];
  for (const f of dateien) {
    const j = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    if (!j.text) { quellen.push(f.replace(/\.json$/, "") + " : sans feuille de l'app (écran MA : feuille à part)"); continue; }
    if (text0 === null) text0 = j.text; else if (j.text !== text0) throw new Error("feuilles différentes entre les couvertures (" + f + ")");
    // deux sources : la couverture de Chromium (`benutzt`, début de règle) et les règles qui touchent un élément (`treffer`)
    const start = new Set([...j.benutzt.map(([a]) => a), ...(j.treffer || [])]);
    const zeilen = [0]; for (let i = 0; i < j.text.length; i++) if (j.text[i] === "\n") zeilen.push(i + 1);
    const pos = (p) => zeilen[p.line - 1] + p.column - 1;
    const anf = new Map();
    postcss.parse(j.text).walkRules((r) => { if (!(r.parent && r.parent.type === "atrule" && /keyframes$/i.test(r.parent.name))) anf.set(pos(r.source.start), r); });
    let n = 0, ohne = 0; const vorher = benutzt.size;
    for (const o of start) { const r = anf.get(o); if (r) { benutzt.add(regelSchluessel(r)); n++; } else ohne++; }
    quellen.push(f.replace(/\.json$/, "") + ` : ${n} règles (${(j.treffer || []).length} touchant un élément), +${benutzt.size - vorher} nouvelles` + (ohne ? ` ; ${ohne} positions de @media` : ""));
  }
  const ordnung = []; const da = new Set();
  for (const k of alleSchluessel(text0)) if (benutzt.has(k) && !da.has(k)) { da.add(k); ordnung.push(k); }
  return { regeln: ordnung, quellen };
}

/** Le contenu complet du fichier généré pour une liste de règles, sur la feuille d'aujourd'hui. */
async function bauen(regeln, quelle) {
  const stil = await stilLaden();
  const jetons = jetonsPruefen(stil);
  const da = new Set(alleSchluessel(stil.m.css));
  const fehlt = regeln.filter((k) => !da.has(k));
  const { css, behalten } = teilmenge(stil.m.css, regeln);
  const dateien = quellenDateien();
  return { fehlt, inhalt: { _doc: DOC, quelle, regeln_zahl: regeln.length, behalten, css_zeichen: css.length, voll_zeichen: stil.m.css.length, dateien, hash: quellenHash(dateien), jetons, regeln, css } };
}
const schreiben = (inhalt) => fs.writeFileSync(PFADE.gen, JSON.stringify(inhalt, null, 1) + "\n");

if (arg("pruefen")) {
  let alt; try { alt = JSON.parse(fs.readFileSync(PFADE.gen, "utf8")); } catch { console.log("css-kritisch-1221 : liste absente"); process.exit(1); }
  const { fehlt, inhalt } = await bauen(alt.regeln || [], alt.quelle);
  const gleich = JSON.stringify(inhalt) === JSON.stringify(alt);
  console.log(`css-kritisch-1221 : ${(alt.regeln || []).length} règles, ${fehlt.length} disparues ; texte ${inhalt.css === alt.css ? "à jour" : "PÉRIMÉ"} ; empreinte ${inhalt.hash === alt.hash ? "à jour" : "PÉRIMÉE"} ; fichier ${gleich ? "à jour" : "À RENOUVELER (--erneuern)"}`);
  for (const k of fehlt.slice(0, 20)) console.log("  disparue : " + k.slice(0, 160));
  process.exit(gleich && !fehlt.length ? 0 : 1);
}
if (arg("erneuern")) {
  const alt = JSON.parse(fs.readFileSync(PFADE.gen, "utf8"));
  let regeln = (alt.regeln || []).filter(Boolean);
  let { fehlt, inhalt } = await bauen(regeln, alt.quelle);
  if (fehlt.length) { console.log(`${fehlt.length} règles disparues de la feuille, retirées de la liste`); regeln = regeln.filter((k) => !fehlt.includes(k)); ({ inhalt } = await bauen(regeln, alt.quelle)); }
  schreiben(inhalt);
  console.log(`css-kritisch-1221 : renouvelé (${inhalt.regeln.length} règles, ${inhalt.css_zeichen} car.)`);
  process.exit(0);
}
if (arg("dazu")) {
  const alt = JSON.parse(fs.readFileSync(PFADE.gen, "utf8")), neu = JSON.parse(fs.readFileSync(arg("dazu"), "utf8")), stil = await stilLaden();
  const will = new Set([...(alt.regeln || []), ...neu]), da = new Set(), regeln = [];
  for (const k of alleSchluessel(stil.m.css)) if (will.has(k) && !da.has(k)) { da.add(k); regeln.push(k); }   // dans l'ordre de la feuille
  const name = path.basename(arg("dazu")).replace(/\.json$/, ""), mehr = regeln.length - (alt.regeln || []).length;
  const { inhalt } = await bauen(regeln, { ...alt.quelle, dazu: { ...((alt.quelle && alt.quelle.dazu) || {}), [name]: `${neu.length} règles relevées, +${mehr} nouvelles` } });
  schreiben(inhalt); console.log(`css-kritisch-1221 : +${mehr} règles (${regeln.length}, ${inhalt.css_zeichen} car.)`); process.exit(0);
}
const dir = arg("abdeckung");
if (!dir || dir === true) { console.error("usage : --abdeckung <dossier> | --erneuern | --pruefen"); process.exit(2); }
const r = ausAbdeckung(dir);
const { fehlt, inhalt } = await bauen(r.regeln, { couvertures: r.quellen });
if (fehlt.length) { console.error(`${fehlt.length} règles couvertes absentes de la feuille d'aujourd'hui (couverture prise sur un autre build ?)`); for (const k of fehlt.slice(0, 10)) console.error("  " + k.slice(0, 160)); process.exit(1); }
schreiben(inhalt);
console.log(`css-kritisch-1221 : ${r.regeln.length} règles, ${inhalt.css_zeichen} car. (feuille entière ${inhalt.voll_zeichen}) → ${path.relative(process.cwd(), PFADE.gen)}`);
