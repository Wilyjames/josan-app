// ============================================================
//  LE JUGE D'UNE VAGUE DE CORRECTIONS (rôle de M3, ordre du 12.10).
//
//  « corrige les tous — que rien ne reste » : M6, M4 et K14 corrigent par
//  fichier porteur, et je juge. Pour chaque groupe d'une vague, ce juge rend
//  l'un de TROIS verdicts, jamais un oui ou un non :
//
//    CORRIGE          la valeur a changé ET c'est la MÊME règle qui gagne :
//                     la règle a été réécrite là où elle était fausse.
//    RECOUVERT        la valeur a changé mais un AUTRE sélecteur gagne : une
//                     règle plus spécifique est passée par-dessus. L'ancienne
//                     valeur vit encore partout où le nouveau sélecteur ne
//                     matche pas. C'est un pansement, et il repart à l'écrivain.
//    TOUJOURS_PRESENT la valeur n'a pas bougé : la correction a manqué sa cible.
//
//  POURQUOI SANS NAVIGATEUR. Mon audit mesure la COPIE FIGÉE du paquet du J0 :
//  elle ne contient aucune correction, donc elle ne peut pas les juger. Le
//  juge lit `src/styles.js` de l'arbre de travail et résout la cascade hors
//  ligne, avec l'instrument que M6 a versé au socle (`_harmonie.js`,
//  `_kaskade.js`). Ce qu'il ne voit pas : une faute de mise en page. Celle-là
//  demande un build frais, et je le dis au lieu de la compter verte.
//
//  L'ANCRE EST OBLIGATOIRE ET FIGÉE : le parent du commit qui corrige. Une
//  preuve ancrée sur HEAD se compare à elle-même dès que la correction est
//  commitée (payé par M6 sur sa première correction).
//
//   node scripts/v10/lauf4/harmonie/juge-de-vague.mjs --ancre <sha> \
//        [--groupes "div.sec-sub,span.mp-l"] [--prop color] [--ecrire]
// ============================================================
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const W = resolve(fileURLToPath(import.meta.url), "../../../../..");
const H = pathToFileURL(join(W, "src/__tests__/lauf4/_harmonie.js")).href;
const { avantApres, el, pile, BREITEN, fondDepuisMesure, verdictDuGroupe } = await import(H);

const arg = (n, d = null) => { const i = process.argv.indexOf(n); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const ANCRE = arg("--ancre");
const PROP = arg("--prop", "color");
const ECRIRE = process.argv.includes("--ecrire");
const GROUPES = join(W, "docs/AUTOPILOT/VT2609/LAUF-4/BEFUNDE-M3-HARMONIE-GROUPES.jsonl");
const VERDICTS = join(W, "docs/AUTOPILOT/VT2609/LAUF-4/VERDICTS-M3-VAGUES.jsonl");

if (!ANCRE) {
  console.error("--ancre <sha> est obligatoire : le parent du commit qui corrige, jamais HEAD.");
  process.exit(2);
}

/** Le chemin DOM que mes mesures portent → la pile d'ancêtres de l'instrument.
 *  « div.sec > div.sec-sub » devient deux `el`. Un bout illisible est rendu
 *  tel quel plutôt que devine : l'instrument dira qu'il ne matche pas. */
const pileDepuisChemin = (chemin, sel) => {
  const bouts = String(chemin || sel || "").split(">").map((s) => s.trim()).filter(Boolean);
  const derniers = bouts.length ? bouts : [String(sel || "div")];
  return derniers.map((b) => {
    const tag = (b.match(/^([a-z][a-z0-9]*)/i) || [, "div"])[1];
    const classes = [...b.matchAll(/\.([A-Za-z][\w-]*)/g)].map((m) => m[1]);
    const attrs = {};
    for (const m of b.matchAll(/\[([\w-]+)="([^"]*)"\]/g)) attrs[m[1]] = m[2];
    const id = (b.match(/#([\w-]+)/) || [])[1];
    if (id) attrs.id = id;
    return el(tag, classes, [], attrs);
  });
};

const tous = existsSync(GROUPES)
  ? readFileSync(GROUPES, "utf8").split("\n").filter((s) => s.trim()).map((s) => { try { return JSON.parse(s); } catch { return null; } }).filter(Boolean)
  : [];
const demandes = arg("--groupes");
const cibles = tous.filter((g) => g.klasse === "B" && g.art === "contraste_faible" && g.sel)
  .filter((g) => !demandes || String(demandes).split(",").some((d) => g.sel.includes(d.trim())));

console.log(`### JUGE DE VAGUE · ancre ${ANCRE} · propriete ${PROP} · ${cibles.length} groupe(s)`);

const sortie = [];
for (const g of cibles) {
  const els = pileDepuisChemin(g.chemin, g.sel);
  // Le thème où le défaut a été mesuré : juger le sombre en clair ne dit rien.
  const themes = (g.themes && g.themes.length ? g.themes : ["dark", "light"]).map((t) => (t === "dark" ? "dunkel" : "hell"));
  const parTheme = [];
  // 06.11.2026 — UN CONTRASTE SE JUGE AU RAPPORT, PAS À LA PALETTE. Le fond
  // est déduit de MA mesure du J0 (couleur + rapport de l'exemple) ; il n'est
  // jugé au rapport que là où la feuille d'avant rend la couleur mesurée. Un
  // groupe mesuré dans LES DEUX thèmes n'a qu'un exemple, dont le thème n'est
  // pas écrit : lui prêter un fond serait inventer — il garde l'ancienne règle.
  const d = g.detail_exemple || {};
  const unSeulTheme = themes.length === 1;
  for (const thema of themes) {
    try {
      const fond = PROP === "color" && unSeulTheme ? fondDepuisMesure({ couleur: d.couleur, ratio: d.ratio ?? g.ratio_pire, fond: d.fond, thema }) : null;
      const kontrast = fond ? { fond, seuil: Number(d.seuil) || 4.5, couleurMesuree: d.couleur || null } : null;
      const lignes = await avantApres({ pile: pile(thema, ...els), props: [PROP], ctx: { thema, breite: (g.largeurs && g.largeurs[0]) || 1366 }, ref: ANCRE, kontrast });
      const l = lignes[0];
      parTheme.push({
        thema,
        avant: l.vorher.wert, avant_par: l.vorher.durch,
        apres: l.nachher.wert, apres_par: l.nachher.durch,
        change: l.geaendert, recouvrement: l.recouvrung,
        kontrast: l.kontrast || null,
      });
    } catch (e) {
      parTheme.push({ thema, erreur: String(e.message).slice(0, 120) });
    }
  }
  // UNE ABSENCE DE VALEUR N'EST PAS UNE VALEUR INCHANGÉE. Quand la cascade ne
  // rend rien ni avant ni après (`null → null`), c'est que la pile reconstruite
  // depuis mon chemin DOM ne matche aucune règle : la propriété est héritée, ou
  // mon chemin est trop court. Le compter « toujours présent » renverrait du
  // faux travail à l'écrivain. Cela se dit NON_JUGEABLE.
  // La règle du verdict vit dans l'instrument (`verdictDuGroupe`) pour être
  // éprouvée par un banc : NON_JUGEABLE, RECOUVERT, puis le RAPPORT pour les
  // thèmes où le contraste est jugeable, la valeur bougée pour les autres.
  const lisibles = parTheme.filter((x) => !x.erreur);
  const verdict = verdictDuGroupe(parTheme);
  const ligne = {
    lot: "M3-JUGE", ancre: ANCRE, prop: PROP,
    sel: g.sel, chemin: g.chemin, art: g.art,
    ratio_mesure_au_J0: g.ratio_pire ?? null, occurrences: g.occurrences ?? null,
    themes_du_defaut: g.themes || [], seulement_en_sombre: Boolean(g.seulement_en_sombre),
    verdict, par_theme: parTheme,
    note: verdict === "RECOUVERT" ? "un autre selecteur gagne : l'ancienne valeur vit la ou le nouveau ne matche pas. Pansement, retour a l'ecrivain."
      : verdict === "TOUJOURS_PRESENT" ? "la valeur n'a pas bouge : la correction a manque sa cible."
      : verdict === "NON_JUGEABLE" ? "la pile reconstruite depuis mon chemin ne matche pas la feuille : a juger a la main ou par un build frais."
      : "la meme regle gagne avec une valeur neuve : reecrite la ou elle etait fausse.",
    limite: "juge la CASCADE, pas le rendu : une faute de mise en page demande un build frais.",
  };
  sortie.push(ligne);
  const marque = { CORRIGE: "✔", RECOUVERT: "~", TOUJOURS_PRESENT: "✗", NON_JUGEABLE: "?" }[verdict];
  console.log(`  ${marque} ${verdict.padEnd(16)} ${(g.sel || "?").padEnd(26)} J0 ratio ${String(g.ratio_mesure_au_J0 ?? g.ratio_pire ?? "-").padEnd(5)} ${lisibles.map((x) => `${x.thema}: ${x.avant} → ${x.apres}${x.kontrast && x.kontrast.reproduit ? ` (${x.kontrast.vorher}→${x.kontrast.nachher}:1)` : ""}`).join(" · ").slice(0, 110)}`);
}

const compte = {};
for (const l of sortie) compte[l.verdict] = (compte[l.verdict] || 0) + 1;
console.log("\nBILAN DE LA VAGUE : " + JSON.stringify(compte));
if (ECRIRE && sortie.length) {
  const avant = existsSync(VERDICTS) ? readFileSync(VERDICTS, "utf8") : "";
  writeFileSync(VERDICTS, avant + sortie.map((l) => JSON.stringify(l)).join("\n") + "\n", "utf8");
  console.log("verdicts ajoutes : docs/AUTOPILOT/VT2609/LAUF-4/VERDICTS-M3-VAGUES.jsonl");
}
