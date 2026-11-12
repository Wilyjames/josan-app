// =============================================================================
//  M3.audit-dispo — docs/audit-css-1111/dispo-RESUME.md à partir de dispo.json
//  node resume.mjs <dispo.json> <dispo-RESUME.md> [faux-positifs.json]
//  faux-positifs.json : { "<critère>|<sélecteur>": "raison" } — écrit à la main après
//  la vérification à l'œil des 10 défauts les plus répandus.
// =============================================================================
import fs from "node:fs";

const [src, out, fp] = process.argv.slice(2);
if (!src || !out) { console.error("usage : resume.mjs <dispo.json> <dispo-RESUME.md> [faux-positifs.json]"); process.exit(2); }
const d = JSON.parse(fs.readFileSync(src, "utf8"));
const faux = fp && fs.existsSync(fp) ? JSON.parse(fs.readFileSync(fp, "utf8")) : {};
const r = d.resume;

// DÉCISION commune aux 5 profils (M3.chef-css, 12.11) : la MESURE de « cible<44 » reste à 44 px partout
// (Wortlaut 185) ; seul le RÉSUMÉ sépare le tactile (≤ 1180) de la souris (> 1180), parce que la cible d'un
// doigt et la cible d'un curseur ne se corrigent pas de la même façon.
const critereAffiche = (x, c) => (x.critere === "cible<44" ? (c.largeur <= 1180 ? "cible<44 tactile (≤ 1180)" : "cible<44 souris (> 1180)") : x.critere);

// DÉCISION commune (2) : ces quatre variables sont DÉJÀ corrigées par m3/css-styles-1111 @e2e8eaedbb, qui
// n'est pas fondu et n'est donc pas dans la base d'audit. Elles sont marquées, pas comptées comme ouvertes.
const DEJA = { "--slate": 1, "--t-basis": 1, "--line-soft": 1, "--st-err": 1 };
const corrigeAilleurs = (x) => x.critere === "var-non-definie" && DEJA[String(x.selecteur).trim()];

// les défauts les plus répandus : une famille = (critère, sélecteur)
const fam = new Map();
for (const c of d.cases) for (const x of c.defauts || []) {
  x.critere = critereAffiche(x, c);
  if (corrigeAilleurs(x)) x.corrigeAilleurs = "m3/css-styles-1111 @e2e8eaedbb (non fondu)";
  const k = x.critere + "|" + x.selecteur;
  let f = fam.get(k);
  if (!f) fam.set(k, (f = { critere: x.critere, selecteur: x.selecteur, porteur: x.porteur || "", cases: 0, ecrans: new Set(), pire: x.mesure, pireN: -1, corrigeAilleurs: x.corrigeAilleurs || "" }));
  f.cases++; f.ecrans.add(c.ecran); if (x.porteur && !f.porteur) f.porteur = x.porteur;
  // la pire mesure : le plus grand nombre de la chaîne (px de débordement, ou le ratio le PLUS BAS pour le contraste)
  const n = (String(x.mesure).match(/-?\d+(?:[.,]\d+)?/g) || []).map((v) => +v.replace(",", ".")).filter((v) => Number.isFinite(v));
  // « pire » dépend du critère : un débordement est le PLUS GRAND nombre de px, un contraste le ratio le PLUS BAS,
  // et une cible trop petite la plus PETITE de ses deux dimensions — prendre le plus grand nombre de « 28x57 »
  // donnerait 57, c'est-à-dire la dimension qui va bien, et la pire cible du tableau n'en serait pas une.
  const wh = String(x.mesure).match(/(\d+)x(\d+)/);
  const score = x.critere.startsWith("cible<44") ? (wh ? -Math.min(+wh[1], +wh[2]) : 0)
    : x.critere === "contraste" ? (n.length ? -Math.min(...n) : 0)
      : (n.length ? Math.max(...n) : 0);
  if (score > f.pireN) { f.pireN = score; f.pire = x.mesure; }
}
const top = [...fam.values()].sort((a, b) => b.cases - a.cases);

const lignes = [];
lignes.push(`# Audit CSS — profil Dispo (Einsatzleitung)`, ``);
lignes.push(`Base d'audit : \`${d.base}\` · généré le ${d.genere}. Mesure seule.`);
lignes.push(`Matrice : ${d.matrice.ecrans.length} écrans/onglets/modales × ${d.matrice.largeurs.length} largeurs (${d.matrice.largeurs.join(", ")}) × ${d.matrice.themes.length} thèmes (${d.matrice.themes.join(", ")}). Tactile simulé jusqu'à ${d.matrice.tactileJusqua} px, souris au-delà.`, ``);
lignes.push(`## Couverture`, ``);
lignes.push(`| cases totales | passées | sans défaut | avec défaut | en erreur | manquantes |`, `|---|---|---|---|---|---|`);
lignes.push(`| ${r.cases} | ${r.passees} | ${r.sansDefaut} | ${r.avecDefaut} | ${r.erreurs} | ${r.manquantes} |`, ``);
lignes.push(`Couverture : **${r.couverture}**.`, ``);

if (r.erreurs) {
  const parErr = new Map();
  for (const c of d.cases.filter((c) => c.statut === "erreur")) { const k = c.ecran + " — " + c.erreur; parErr.set(k, (parErr.get(k) || 0) + 1); }
  lignes.push(`### Cases en erreur (${r.erreurs}), avec leur raison`, ``);
  for (const [k, n] of [...parErr.entries()].sort((a, b) => b[1] - a[1])) lignes.push(`- ${n} case(s) · ${k}`);
  lignes.push(``);
}
if (r.manquantes) {
  lignes.push(`### Cases manquantes (${r.manquantes})`, ``);
  const m = d.cases.filter((c) => c.statut === "manquante").map((c) => `${c.ecran} ${c.largeur} ${c.theme}`);
  lignes.push(m.slice(0, 60).map((x) => `- ${x}`).join("\n") + (m.length > 60 ? `\n- … et ${m.length - 60} autres` : ""), ``);
}

lignes.push(`## Défauts par critère`, ``);
lignes.push(`« cible<44 » est comptée à part en tactile (≤ 1180 px) et à la souris (> 1180 px) : la mesure reste à 44 px partout (Wortlaut 185), seule la lecture est séparée.`, ``);
lignes.push(`| critère | défauts | cases touchées | dont déjà corrigés ailleurs |`, `|---|---|---|---|`);
const parCrit = {}, casesParCritere = {}, dejaParCrit = {};
for (const c of d.cases) {
  for (const x of c.defauts || []) { parCrit[x.critere] = (parCrit[x.critere] || 0) + 1; if (x.corrigeAilleurs) dejaParCrit[x.critere] = (dejaParCrit[x.critere] || 0) + 1; }
  for (const k of new Set((c.defauts || []).map((x) => x.critere))) casesParCritere[k] = (casesParCritere[k] || 0) + 1;
}
for (const [k, n] of Object.entries(parCrit).sort((a, b) => b[1] - a[1])) lignes.push(`| ${k} | ${n} | ${casesParCritere[k] || 0} | ${dejaParCrit[k] || 0} |`);
lignes.push(``);
const dejaTotal = Object.values(dejaParCrit).reduce((a, b) => a + b, 0);
if (dejaTotal) lignes.push(`\`--slate\`, \`--t-basis\`, \`--line-soft\`, \`--st-err\` : **corrigés par \`m3/css-styles-1111\` @e2e8eaedbb (non fondu)**, donc absents de la base d'audit — ${dejaTotal} défaut(s) marqués, pas à rouvrir. Les autres \`var(--x)\` mortes restent ouvertes.`, ``);

// 12.11 (outils @ff64088383) : 44 px est le plancher du POUCE ; à la souris, WCAG 2.5.8 pose 24 px. Le défaut
// reste « cible<44 », mais on sépare ici les deux lectures : sous 24 px, c'est petit même pour un curseur.
const sous = { "tactile <24": 0, "tactile 24-43": 0, "souris <24": 0, "souris 24-43": 0 };
for (const c of d.cases) for (const x of c.defauts || []) if (String(x.critere).startsWith("cible<44")) sous[`${x.tactile ? "tactile" : "souris"} ${x.sous24 ? "<24" : "24-43"}`]++;   // critere est déjà réécrit en « cible<44 souris/tactile » plus haut
const totalCible = Object.values(sous).reduce((a, b) => a + b, 0);
if (totalCible) {
  lignes.push(`### « cible<44 » : sous le plancher de la souris, ou seulement sous celui du pouce`, ``);
  lignes.push(`44 px est le plancher du **pouce**. À la souris, WCAG 2.5.8 pose **24 px**. La mesure reste à 44 px partout ; cette lecture dit seulement lesquelles sont petites même pour un curseur.`, ``);
  lignes.push(`| | < 24 px | 24 à 43 px |`, `|---|---|---|`);
  lignes.push(`| **tactile** (≤ 1180) | ${sous["tactile <24"]} | ${sous["tactile 24-43"]} |`);
  lignes.push(`| **souris** (> 1180) | ${sous["souris <24"]} | ${sous["souris 24-43"]} |`, ``);
  lignes.push(`Les ${sous["souris <24"]} de la case « souris, < 24 px » sont les plus dures à défendre : elles ratent même le plancher du curseur. Les ${sous["souris 24-43"]} d'à côté ne manquent que le plancher du pouce, qui ne s'applique pas à cette largeur.`, ``);
}

lignes.push(`## Les 15 défauts les plus répandus`, ``);
lignes.push(`La colonne « vu à l'œil » dit **À VÉRIFIER à l'œil** tant qu'aucune photo n'a confirmé le défaut : rien n'est tenu pour confirmé par son seul rang.`, ``);
lignes.push(`| # | sélecteur | critère | pire mesure | cases | écrans | porteur probable | vu à l'œil |`, `|---|---|---|---|---|---|---|---|`);
top.slice(0, 15).forEach((f, i) => {
  const k = f.critere + "|" + f.selecteur;
  // RÈGLE COMMUNE (M3.audit-admin) : tant qu'AUCUNE photo n'a confirmé un défaut, il est « À VÉRIFIER à l'œil ».
  // On ne l'écrit « confirmé (photo) » que si le fichier des vérifications le dit, jamais par défaut de rang.
  const vu = faux[k] ? (String(faux[k]).startsWith("confirmé") ? faux[k] : `**faux positif** — ${faux[k]}`)
    : (f.corrigeAilleurs ? `corrigé par ${f.corrigeAilleurs}` : "**À VÉRIFIER à l'œil**");
  lignes.push(`| ${i + 1} | \`${f.selecteur}\` | ${f.critere} | ${String(f.pire).replace(/\|/g, "\\|")} | ${f.cases} | ${f.ecrans.size} | ${f.porteur || "—"} | ${vu} |`);
});
lignes.push(``);

const ecrans = d.matrice.ecrans;
const simple = ecrans.filter((e) => !e.includes("›") && !e.includes("⧉"));
const onglets = ecrans.filter((e) => e.includes("›"));
const modales = ecrans.filter((e) => e.includes("⧉"));
lignes.push(`## Ce qui a été mesuré`, ``);
lignes.push(`**Écrans (${simple.length})** : ${simple.join(", ")}`, ``);
lignes.push(`**Onglets internes (${onglets.length})** : ${onglets.join(", ") || "—"}`, ``);
lignes.push(`**Modales et tiroirs (${modales.length})** : ${modales.join(", ") || "—"}`, ``);

fs.writeFileSync(out, lignes.join("\n") + "\n");
console.log(`résumé écrit : ${out} (${top.length} familles de défaut)`);
