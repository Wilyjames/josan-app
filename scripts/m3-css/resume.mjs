// =============================================================================
//  M3.audit-admin · 12.11.2026 — docs/audit-css-1111/admin.json → admin-RESUME.md
//  Couverture, cases avec défaut, défauts par critère, les 15 défauts les plus
//  répandus (sélecteur, critère, pire mesure, nb de cases, porteur probable),
//  et la liste des écrans / onglets / modales mesurés.
//  12.11 — DÉCISIONS COMMUNES AUX 5 PROFILS (M3.chef-css) :
//   (1) « cible<44 » : la MESURE reste à 44 px partout (Wortlaut 185) ; le RÉSUMÉ compte à part
//       « cible<44 tactile (≤ 1180) » et « cible<44 souris (> 1180) ».
//   (2) --slate, --t-basis, --line-soft, --st-err sont DÉJÀ corrigés par m3/css-styles-1111
//       @e2e8eaedbb (non fondu, donc absent de la base d'audit) : marqués comme tels, pas rouverts.
//       Les autres var(--x) mortes restent ouvertes.
//  node resume.mjs <admin.json> <admin-RESUME.md> [faux-positifs.json]
// =============================================================================
import fs from "node:fs";

const [src, out, fp, vf] = process.argv.slice(2);
if (!src || !out) { console.error("usage : resume.mjs <admin.json> <admin-RESUME.md> [faux-positifs.json] [voiles-non-atteints.json]"); process.exit(2); }
const d = JSON.parse(fs.readFileSync(src, "utf8"));
// Verdicts de la vérification à l'œil, un fichier à part : { "critère|sélecteur": "faux positif : <raison>" | "défaut réel" }.
// Tant qu'une entrée manque, le résumé écrit « À VÉRIFIER » — jamais « vérifié » avant de l'avoir été.
const faux = fp && fs.existsSync(fp) ? JSON.parse(fs.readFileSync(fp, "utf8")) : {};
const DEJA = new Set(["--slate", "--t-basis", "--line-soft", "--st-err"]);             // corrigées par m3/css-styles-1111 @e2e8eaedbb (non fondu)
const DEJA_NOTE = "corrigé par m3/css-styles-1111 (non fondu)";
// (1) le critère tel qu'il est COMPTÉ dans le résumé : « cible<44 » se scinde selon le pointeur.
const critereDe = (x, c) => (x.critere === "cible<44" ? (c.tactile ? "cible<44 tactile (≤ 1180)" : "cible<44 souris (> 1180)") : x.critere);

const r = d.resume;
const nombre = (x) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
// pire mesure : la plus grande valeur chiffrée que porte la mesure (px, ratio, CLS)
const pire = (critere, a, b) => {
  const n = (s) => { const m = String(s).match(/-?\d+(?:[.,]\d+)?/g); if (!m) return 0; const v = m.map((x) => +x.replace(",", ".")); return critere === "contraste" ? -Math.min(...v) : Math.max(...v); };
  return n(a) >= n(b) ? a : b;
};

const grp = new Map();
const ecrans = new Map();
const parCritere = {};
for (const c of d.cases) {
  const e = ecrans.get(c.ecran) || { ok: 0, def: 0, err: 0, manq: 0 };
  e[c.statut === "ok" ? "ok" : c.statut === "defauts" ? "def" : c.statut === "erreur" ? "err" : "manq"]++;
  ecrans.set(c.ecran, e);
  for (const x of c.defauts || []) {
    const crit = critereDe(x, c);
    parCritere[crit] = (parCritere[crit] || 0) + 1;
    // 12.11 (décision du chef sur mon constat) : 44 px est le plancher du POUCE ; à la souris le
    // plancher WCAG 2.5.8 est 24. Le défaut RESTE « cible<44 » (ordre du propriétaire) — on ne
    // change donc PAS `crit`, sinon les verdicts de la vérification à l'œil, indexés sur le
    // critère, cesseraient de correspondre et le résumé repasserait en « À VÉRIFIER » sans le dire.
    // La scission se lit à côté, dans le tableau des critères.
    if (x.critere === "cible<44" && typeof x.sous24 === "boolean") {
      const k = `  ↳ ${c.tactile ? "tactile" : "souris"} ${x.sous24 ? "< 24 px (vrai aussi à la souris)" : "24 à 43 px (seuil tactile)"}`;
      parCritere[k] = (parCritere[k] || 0) + 1;
    }
    const k = crit + "|" + x.selecteur;
    const g = grp.get(k) || { critere: crit, selecteur: x.selecteur, cases: 0, ecrans: new Set(), largeurs: new Set(), themes: new Set(), mesure: x.mesure, porteur: x.porteur || "" };
    g.cases++; g.ecrans.add(c.ecran); g.largeurs.add(c.largeur); g.themes.add(c.theme);
    g.mesure = pire(x.critere, g.mesure, x.mesure);
    if (!g.porteur && x.porteur) g.porteur = x.porteur;
    grp.set(k, g);
  }
}
const top = [...grp.values()].sort((a, b) => b.cases - a.cases || a.critere.localeCompare(b.critere)).slice(0, 15);

const genre = (n) => (n.includes("⧉") ? "modale" : n.includes("›") ? "onglet" : "écran");
const l = [];
l.push(`# Audit CSS 1111 — profil Admin (Administrator) — RÉSUMÉ`, "");
l.push(`Base d'audit : \`${d.base}\` (prod 33 @8ccb1e3112 + corrections livrées, fusion locale) · généré ${d.genere}.`, "");
l.push(`## Couverture`, "");
l.push(`| | |`, `|---|---|`);
l.push(`| Cases totales | **${nombre(r.cases)}** (${d.matrice.ecrans.length} écrans/onglets/modales × ${d.matrice.largeurs.length} largeurs × ${d.matrice.themes.length} thèmes) |`);
l.push(`| Cases passées | **${nombre(r.passees)} / ${nombre(r.cases)}** |`);
l.push(`| Cases en erreur | **${r.erreurs}** |`);
l.push(`| Cases manquantes | **${r.manquantes}** |`);
l.push(`| Cases avec défaut | **${nombre(r.avecDefaut)}** |`);
l.push(`| Cases sans défaut | **${nombre(r.sansDefaut)}** |`);
l.push(`| Largeurs | ${d.matrice.largeurs.join(", ")} (tactile simulé ≤ ${d.matrice.tactileJusqua} px, souris au-delà) |`);
l.push(`| Thèmes | ${d.matrice.themes.join(", ")} |`, "");
l.push(`## Défauts par critère`, "");
l.push(`| Critère | Occurrences |`, `|---|---|`);
for (const [k, v] of Object.entries(parCritere).sort((a, b) => b[1] - a[1])) l.push(`| ${k} | ${nombre(v)} |`);
l.push("", `La mesure du critère « cible<44 » reste à 44 px aux deux pointeurs (Wortlaut 185) ; seul`,
  `le comptage ci-dessus sépare le tactile (≤ ${d.matrice.tactileJusqua} px) de la souris.`, "",
  `**Comment lire « var-non-definie ».** La sonde ne relève les \`var(--x)\` qu'à la PREMIÈRE largeur de`,
  `chaque passe : le compte vaut donc *variables distinctes × passes*, et non une propagation à toutes`,
  `les cases. Une même variable morte compte autant de fois qu'il y a de passes où elle a été vue ; le`,
  `nombre de variables RÉELLEMENT en cause est celui du tableau des quinze défauts les plus répandus,`,
  `une ligne par variable.`);
l.push("", `## Les 15 défauts les plus répandus`, "");
l.push(`| # | Critère | Sélecteur | Pire mesure | Cases | Écrans | Porteur probable | Note |`, `|---|---|---|---|---|---|---|---|`);
top.forEach((g, i) => {
  const f = faux[g.critere + "|" + g.selecteur];
  const deja = g.critere === "var-non-definie" && DEJA.has(g.selecteur);
  // 12.11 : le test doit être ANCRÉ. Sans ancre, un verdict nuancé (« 268 cas réels, 536 faux positifs »)
  // est étiqueté « faux positif » tout entier — le résumé dirait le contraire de la vérification.
  const note = f ? (/^faux positif/i.test(f) ? "**faux positif** — " + f.replace(/^faux positif\s*:?\s*/i, "") : "vérifié à l'œil : " + f)
    : deja ? DEJA_NOTE
    : i < 10 ? "**À VÉRIFIER à l'œil**" : "—";
  l.push(`| ${i + 1} | ${g.critere} | \`${g.selecteur}\` | ${g.mesure} | ${g.cases} | ${g.ecrans.size} | ${g.porteur || "—"} | ${note} |`);
});
const dejaVues = [...grp.values()].filter((g) => g.critere === "var-non-definie" && DEJA.has(g.selecteur));
if (dejaVues.length) {
  l.push("", `### var(--x) déjà corrigées ailleurs`, "",
    `Ces variables sont corrigées par \`m3/css-styles-1111\` @e2e8eaedbb, branche NON FONDUE, donc absente`,
    `de la base d'audit : elles ressortent ici, elles ne sont pas à rouvrir.`, "",
    `| Variable | Cases | Écrans |`, `|---|---|---|`);
  for (const g of dejaVues.sort((a, b) => b.cases - a.cases)) l.push(`| \`${g.selecteur}\` | ${g.cases} | ${g.ecrans.size} |`);
  l.push("", `Les autres \`var(--x)\` sans définition restent ouvertes.`);
}
l.push("", `## Écrans, onglets et modales mesurés (${ecrans.size})`, "");
l.push(`| Écran / onglet / modale | Genre | ok | avec défaut | erreur | manquante |`, `|---|---|---|---|---|---|`);
for (const [n, e] of [...ecrans.entries()].sort((a, b) => a[0].localeCompare(b[0]))) l.push(`| \`${n}\` | ${genre(n)} | ${e.ok} | ${e.def} | ${e.err} | ${e.manq} |`);
l.push("", `> Les textes relevés sur les écrans de paie (lohn, lohnauto, lohnmonat, loehne) et tout nom de`,
  `> personne sont remplacés par « [masqué] » dans \`admin.json\` : sélecteurs et mesures restent intacts.`, "");
// 12.11 (demande M3.chef-css) : ce qui N'A PAS été mesuré se dit dans le résumé, pas seulement dans
// le rapport. Un lecteur qui ne lit que le résumé doit savoir où s'arrête la couverture. La liste
// vit dans un fichier à part ; si le fichier manque, on l'ÉCRIT QUAND MÊME, en disant qu'il manque —
// un silence se lirait comme « tout est mesuré ».
l.push("", "## Voiles relevés dans le code et NON mesurés", "");
if (vf && fs.existsSync(vf)) {
  const v = JSON.parse(fs.readFileSync(vf, "utf8"));
  l.push(v.note, "", `| Écran | Voile | Source | Chemin qu'il faudrait |`, `|---|---|---|---|`);
  for (const x of v.voiles) l.push(`| ${x.ecran} | ${x.voile} | \`${x.source}\` | ${x.chemin} |`);
  l.push("", `**${v.voiles.length} voiles non mesurés, et chacun pour une raison mesurée** — non pour un`,
    `chemin qui aurait manqué. Deux d'entre eux ne s'atteignent qu'en AGISSANT sur les données`,
    `(créer une vacation, déclencher une suppression) : un audit qui mesure et ne corrige rien`,
    `ne les ouvre pas. Un troisième n'est pas une modale, un quatrième appartient à un autre profil.`);
} else {
  l.push("**Liste non renseignée** : le générateur a été lancé sans fichier de voiles. La couverture",
    "des modales est donc INCONNUE dans ce résumé — ne pas la lire comme nulle ni comme complète.");
}

fs.writeFileSync(out, l.join("\n"));
console.log(`résumé écrit : ${out} (${ecrans.size} écrans/onglets/modales, ${top.length} défauts en tête)`);
