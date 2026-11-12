// ============================================================
//  LAUF 4 · PHASE D — INSTRUIRE LES GROUPES DE M3 PAR LA CASCADE.
//
//    node scripts/lauf4-m6/instruire-groupes.mjs <GROUPES.jsonl> [--art=contraste_faible]
//
//  POURQUOI CET OUTIL EXISTE. le propriétaire : « corrige les tous, que rien ne
//  reste ». 277 groupes ne s'instruisent pas à la main sans que la main
//  fatigue et se mette à supposer. Celui-ci fait pour chacun ce que j'ai fait
//  à la main pour les six premiers : il reconstruit la pile d'ancêtres depuis
//  le chemin DOM mesuré, demande au résolveur de cascade la valeur ET LE
//  SÉLECTEUR GAGNANTS dans les deux thèmes, PUIS REMONTE la chaîne jusqu'au
//  premier ancêtre qui PEINT un fond, et calcule le contraste vrai.
//
//  CE QU'IL CORRIGE DANS LA MESURE DE M3. Son champ `fond` vaut
//  rgba(0, 0, 0, 0) sur la plupart des groupes : sa recette ne remonte pas
//  jusqu'au fond peint. Mesuré sur les premiers lots, cela va dans les deux
//  sens : au Wochenplan ses ratios tombaient juste par chance, sur span.mono
//  son 1,54 était le contraste d'un doré clair sur du BLANC alors que le vrai
//  fond sombre donne 10,37, et un texte foncé sur fond non remonté passerait
//  pour conforme contre un blanc supposé. Ici le fond est remonté, donc le
//  ratio est un fait.
//
//  CE QU'IL NE FAIT PAS, ET CE N'EST PAS UN DÉTAIL. Il ne corrige rien et ne
//  décide rien. Il TRIE pour que je lise : « sous le seuil, et voici la règle
//  gagnante à reprendre », « au-dessus du seuil, donc faux positif à écrire »,
//  ou « je n'ai pas pu établir » — et ce dernier cas se montre au lieu de se
//  ranger. Une pile reconstruite n'est pas le vrai DOM : elle ignore les
//  frères (le résolveur le dit lui-même), donc une règle en `+` ou `~` lui
//  échappe. Un groupe « pas pu établir » se reprend à la main.
// ============================================================
import { readFileSync } from "node:fs";
import { resolveur, kontrast } from "../../src/__tests__/_kaskade.js";
import { feuilleJetzt, HTML, HTML_DUNKEL, INHALT, el } from "../../src/__tests__/lauf4/_harmonie.js";

const AA = 4.5;
const AA_GRAND = 3;          // texte >= 24px, ou >= 18,66px et gras (WCAG 2.1)
const BREITE = 1366;

/** Un morceau de chemin DOM (`div.wm-dh.wm-kopf`, `[data-anker="x"]`, `b`)
 *  rendu dans la forme que le résolveur attend. */
function morceau(txt) {
  const s = String(txt).trim();
  if (!s) return null;
  const attrs = {};
  // Les crochets d'abord : ils peuvent porter un point dans leur valeur, et
  // un découpage naïf sur « . » en ferait une classe ([[un-point-dans-une-ancre-se-lit-comme-une-classe]]).
  const sansAttrs = s.replace(/\[([\w-]+)(?:=("?)([^\]"]*)\2)?\]/g, (_, k, __, v) => {
    attrs[k] = v == null ? "" : v; return "";
  });
  const [tagEtClasses] = sansAttrs.split(":");           // :hover et consorts : hors de portée
  const parts = tagEtClasses.split(".");
  const tag = parts[0] || "div";
  const classes = parts.slice(1).filter(Boolean);
  return el(tag, classes, [], attrs);
}

/** La pile complète, coque comprise, depuis le chemin mesuré par M3. */
function pileDe(chemin, thema) {
  const els = String(chemin || "").split(">").map((x) => morceau(x)).filter(Boolean);
  if (!els.length) return null;
  // La coque n'est jamais dans le chemin de M3 (il part d'un conteneur) :
  // sans elle, aucune règle de thème ne matcherait.
  const tetes = [thema === "dunkel" ? HTML_DUNKEL : HTML];
  if (!els.some((e) => e.classes.includes("content"))) tetes.push(INHALT);
  return [...tetes, ...els];
}

/** Le premier ancêtre qui PEINT un fond opaque, en remontant. */
function fondPeint(R, pile, thema) {
  for (let i = pile.length - 1; i >= 0; i -= 1) {
    const g = R.rechnen(pile.slice(0, i + 1), { thema, breite: BREITE });
    for (const prop of ["background-color", "background"]) {
      const v = R.wert(g, prop, thema);
      const m = /^#[0-9a-fA-F]{6}$/.exec(String(v || "").trim());
      if (m) return { fond: m[0], par: R.durch(g, prop), niveau: pile.length - 1 - i };
    }
  }
  return { fond: null, par: null, niveau: null };
}

const [, , fichier, ...rest] = process.argv;
if (!fichier) { console.error("usage: instruire-groupes.mjs <GROUPES.jsonl> [--art=…]"); process.exit(1); }
const artVoulu = (rest.find((a) => a.startsWith("--art=")) || "--art=contraste_faible").slice(6);

const css = await feuilleJetzt();
const R = resolveur(css);

const lignes = readFileSync(fichier, "utf8").trim().split(/\r?\n/)
  .filter(Boolean).map((s) => JSON.parse(s))
  .filter((z) => !artVoulu || z.art === artVoulu);

const out = [];
for (const z of lignes) {
  const d = z.detail_exemple || {};
  const chemin = z.chemin || d.chemin;
  const px = Number(d.px) || null;
  const seuil = px && px >= 24 ? AA_GRAND : AA;
  const fiche = { sel: z.sel || "?", occurrences: z.occurrences || 0, ratioM3: Number(d.ratio) || null,
    px, seuil, vu: String(d.vu || "").slice(0, 28), chemin, themes: {} };
  for (const thema of ["hell", "dunkel"]) {
    const p = chemin ? pileDe(chemin, thema) : null;
    if (!p) { fiche.themes[thema] = { erreur: "chemin absent" }; continue; }
    const g = R.rechnen(p, { thema, breite: BREITE });
    const couleur = R.wert(g, "color", thema);
    const durch = R.durch(g, "color");
    const { fond, par } = fondPeint(R, p, thema);
    fiche.themes[thema] = {
      couleur, durch, fond, fondPar: par,
      ratio: couleur && fond ? Number(kontrast(couleur, fond).toFixed(2)) : null,
    };
  }
  const sous = Object.entries(fiche.themes)
    .filter(([, t]) => t.ratio != null && t.ratio < fiche.seuil).map(([n]) => n);
  const mesure = Object.values(fiche.themes).some((t) => t.ratio != null);
  fiche.verdict = !mesure ? "PAS-PU-ETABLIR" : sous.length ? "SOUS-LE-SEUIL" : "AU-DESSUS-DU-SEUIL";
  fiche.themesFautifs = sous;
  out.push(fiche);
}

// Le tri qui sert le travail : ce qui est fautif d'abord, le plus gros en tête.
const rang = { "SOUS-LE-SEUIL": 0, "PAS-PU-ETABLIR": 1, "AU-DESSUS-DU-SEUIL": 2 };
out.sort((a, b) => rang[a.verdict] - rang[b.verdict] || b.occurrences - a.occurrences);

const compte = {};
for (const f of out) compte[f.verdict] = (compte[f.verdict] || 0) + 1;
const occ = {};
for (const f of out) occ[f.verdict] = (occ[f.verdict] || 0) + f.occurrences;
console.log(`\n${out.length} groupes « ${artVoulu} » instruits par la cascade`);
for (const v of Object.keys(rang)) {
  if (!compte[v]) continue;
  console.log(`   ${String(compte[v]).padStart(3)} groupes · ${String(occ[v]).padStart(4)} occurrences · ${v}`);
}

console.log("\n── À CORRIGER, par taille ──");
for (const f of out.filter((x) => x.verdict === "SOUS-LE-SEUIL")) {
  const t = f.themesFautifs.map((n) => `${n} ${f.themes[n].ratio} (${f.themes[n].couleur} sur ${f.themes[n].fond})`).join(" · ");
  console.log(`${String(f.occurrences).padStart(4)}x  ${f.sel.padEnd(34)} seuil ${f.seuil}  ${t}`);
  for (const n of f.themesFautifs) console.log(`        règle gagnante : ${f.themes[n].durch}`);
}

console.log("\n── FAUX POSITIFS (au-dessus du seuil une fois le fond remonté) ──");
for (const f of out.filter((x) => x.verdict === "AU-DESSUS-DU-SEUIL")) {
  console.log(`${String(f.occurrences).padStart(4)}x  ${f.sel.padEnd(34)} M3 disait ${f.ratioM3} · vrai : `
    + Object.entries(f.themes).map(([n, t]) => `${n} ${t.ratio}`).join(" / "));
}

console.log("\n── PAS PU ÉTABLIR (à reprendre à la main) ──");
for (const f of out.filter((x) => x.verdict === "PAS-PU-ETABLIR")) {
  console.log(`${String(f.occurrences).padStart(4)}x  ${f.sel.padEnd(34)} ${f.chemin ? "couleur ou fond introuvable" : "aucun chemin"}`);
}
