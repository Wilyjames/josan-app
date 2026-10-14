// ============================================================
//  LAUF 4 · LA TABLE DES CHEMINS DU SOIR (lot K3) — ce qu'un geste peut CITER
//  pour que son soir soit jugé, et ce qui empêche encore de le poser.
//
//  LA DEMANDE : « dérive la table des chemins et livre-la prête à poser ».
//  Elle vient du constat mesuré : sur les 5 131 valeurs attendues des 86
//  fichiers du Drehbuch, 65 seulement citent un oracle, toutes sur sept jours,
//  et les vingt et un autres soirs ne sont donc NI fermés NI ouverts — muets.
//
//  CE QUE CE FICHIER DÉRIVE :
//   ① LA TABLE — pour chacun des 28 soirs, les 23 compteurs du monde avec leur
//     CHEMIN d'oracle (`orakel.json#tagesJalon.tage.<jour>.<compteur>` ou
//     `#winterJalon.tage.<jour>.<compteur>`) et la valeur que l'oracle y
//     dérive. 644 lignes, aucune écrite à la main.
//   ② CE QUE LE SOL NE DÉCRIT PAS — mesuré, pas décrété : un compteur nul aux
//     28 soirs est un compteur dont le SOL ne parle jamais. Quatre sont dans ce
//     cas (`lohnFreigabe.freigegeben`, `lohnFreigabe.zurueckgenommen`,
//     `lohnKlaerung.faelle`, `lohnKlaerung.offen`) : leur objet ne naît que
//     d'un GESTE du Drehbuch, et `generieren.mjs` comme `kalender.js` n'en
//     créent aucun. L'oracle ne peut donc pas les prédire, et son zéro n'est
//     pas une attente : c'est une ABSENCE D'ATTENTE. Les confondre fait un
//     faux rouge — mesuré : le monde du banc porte jusqu'à SIX dossiers de
//     clarification là où l'oracle dit zéro, donc aucun soir ne peut atteindre
//     23 sur 23 tant que ces deux-là comptent comme des écarts.
//   ③ LES CANDIDATS DU DREHBUCH — les valeurs déjà écrites qui LISENT un
//     compteur et pourraient donc recevoir son chemin sans qu'un seul chiffre
//     bouge. La règle est stricte, et ce qu'elle écarte est dit avec son motif.
//
//  POURQUOI SI PEU DE CANDIDATS, et c'est le résultat le plus utile de ce
//  fichier : le Drehbuch ne lit presque jamais un AGRÉGAT. Il lit des objets —
//  « Schicht M02 B05 », « Vorschuss M09 », « Beleg nr 22 » —, et un compteur du
//  soir est une somme. La table est donc posable comme CITATION sur un nombre
//  infime de valeurs existantes ; pour les autres soirs, ce qu'il faut poser
//  n'est pas une citation mais un RELEVÉ DU SOIR, et c'est la route ② (la ligne
//  `art: "orakel"` que le joueur du banc écrit, `orakel-soir.mjs --zeilen`).
//
//  Usage :
//    node scripts/v10/lauf4/orakel-chemins.mjs              # la table, en texte
//    node scripts/v10/lauf4/orakel-chemins.mjs --md         # la table, en Markdown
//    node scripts/v10/lauf4/orakel-chemins.mjs --json       # la table entière
//    node scripts/v10/lauf4/orakel-chemins.mjs --poser      # les citations POSABLES
//    node scripts/v10/lauf4/orakel-chemins.mjs --ecartes    # ce que la règle écarte, et pourquoi
//    node scripts/v10/lauf4/orakel-chemins.mjs --appliquer --drehbuch <dossier>
//
//  `--appliquer` POSE les citations posables, et il est RÉSERVÉ AU PORTEUR DU
//  JETON du Drehbuch : le lot K3 n'écrit pas ce dossier. `--drehbuch` est
//  obligatoire avec lui, sans valeur par défaut, pour qu'aucune frappe courte ne
//  touche le Drehbuch du dépôt par accident. Ce que la commande écrit est
//  exactement ce que `--poser` annonce : un champ `orakel` ajouté à une valeur
//  dont le nombre ne bouge pas.
//
//  ÉPROUVÉ LE 14.10.2026, sur une COPIE du Drehbuch hors dépôt : la citation
//  posée se résout (`orakelGefunden: true`, `orakelWert: 290`, `soll: 290`), le
//  geste reste PASS et non classé A, et le comparateur du 09.12 rend exactement
//  le même verdict qu'avant — parce que `orakelAusVergleich` compte les GESTES
//  qui citent, et que ce geste citait déjà `lohnJeMonat.2026-12` par sa première
//  valeur. C'est la mesure qui tranche la question de la route : ajouter des
//  citations à un geste qui cite déjà ne ferme aucun soir, et les 21 soirs muets
//  n'ont AUCUN geste qui cite. La route ① (citer) ne peut donc pas les fermer ;
//  la route ② (la ligne `art: "orakel"` du joueur de banc) peut.
//  Sortie 0 si la table dérive et qu'aucun candidat n'est en écart ; 1 si un
//  candidat contredit l'oracle (un rouge à trancher avant de poser) ; 2 si une
//  source manque.
// ============================================================
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { RACINE, liesDrehbuch } from "./geste-schema.mjs";
import { soirsDesOrakels, jalonDesAbends, blaetter, ORAKEL_STANDARD } from "./orakel-soir.mjs";

/** Le nombre nu derrière une valeur écrite : « 8 400 € », « 43 605,48 », 290.
 *  Rend null dès que ce n'est pas un nombre seul — « 13:00-19:00 », « bestätigt »,
 *  « 250,00 € beantragt » n'en sont pas, et un compteur est un nombre. */
export function nombreNu(v) {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  const s = String(v == null ? "" : v)
    .replace(/[€\s ]/g, "")
    .replace(/\.(?=\d{3}\b)/g, "")   // 8.400 → 8400
    .replace(",", ".");
  return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : null;
}

/**
 * LE DICTIONNAIRE : à quel compteur un libellé renvoie. Il n'est pas inventé —
 * chaque motif a été relevé dans les 1 734 libellés réels du Drehbuch, et la
 * famille doit être nommée AU PLURIEL ou par un mot d'agrégat, parce qu'un
 * compteur du soir est une somme et jamais un objet.
 *
 * Ce que le dictionnaire NE FAIT PAS : deviner. Un libellé qui nomme un objet
 * précis (un matricule M04, un chantier B05, une plaque, « nr 20 ») est écarté
 * même si sa famille correspond, et un libellé qui qualifie un mois, une
 * semaine ou un chantier l'est aussi : « Kraftstoff-Abzüge décembre » n'est pas
 * `lohnabzuege.summe`, qui court sur toute la fenêtre.
 */
export const LECTEURS = Object.freeze([
  { compteur: "schichten", motif: /\bschichten\b/i },
  { compteur: "schichtenDurchgefuehrt", motif: /schichten\s+durchgef/i },
  { compteur: "abwesenheiten.krank", motif: /\bkrankmeldungen\b/i },
  { compteur: "abwesenheiten.urlaub", motif: /\burlaubsantr\w*\b/i },
  { compteur: "schulungen", motif: /\bschulungen\b/i },
  { compteur: "bueroTage", motif: /\b(b(ü|ue)rotage)\b/i },
  { compteur: "kraftstoffAnfragen", motif: /\banfragen\b/i },
  { compteur: "kraftstoffBelege", motif: /\b(tank)?belege\b/i },
  { compteur: "lohnabzuege.summe", motif: /(kraftstoff-)?abz(ü|ue)ge\s+total/i },
  { compteur: "lohnabzuege.anzahl", motif: /anzahl\s+der\s+abz(ü|ue)ge/i },
  { compteur: "vorschuesse.beantragt", motif: /vorsch(ü|ue)sse\s+beantragt/i },
  { compteur: "vorschuesse.abgezogen", motif: /vorsch(ü|ue)sse\s+abgezogen/i },
  { compteur: "material.ausgaben", motif: /\bausgaben\b/i },
  { compteur: "material.verluste", motif: /\bverluste\b/i },
  { compteur: "material.rueckgaben", motif: /\br(ü|ue)ckgaben\b/i },
  { compteur: "kfzKosten", motif: /anzahl\s+der\s+kfz-kosten/i },
  { compteur: "rechnungen", motif: /anzahl\s+der\s+rechnungen/i },
  { compteur: "rechnungenSumme", motif: /rechnungen\s+(total|summe)/i },
  { compteur: "lohnFreigabe.freigegeben", motif: /freigaben\s+(total|anzahl)/i },
  { compteur: "lohnKlaerung.faelle", motif: /kl(ä|ae)rungen\s+(total|anzahl)/i },
  { compteur: "lohnKlaerung.offen", motif: /kl(ä|ae)rungen\s+(ouvertes|offen)/i },
]);

/** Ce qui écarte un libellé dont la famille correspond pourtant : il nomme un
 *  OBJET, ou il restreint la portée à un mois, une semaine, un chantier, un jour. */
export const ECARTEURS = Object.freeze([
  { grund: "nomme un matricule", motif: /\bM\d{2}\b/ },
  { grund: "nomme un chantier", motif: /\bB\d{2}\b/ },
  { grund: "nomme un numéro d'objet", motif: /\bnr\s*\d+/i },
  { grund: "nomme une plaque", motif: /\b[A-Z]{1,3}-[A-Z]{2}\s?\d{3,4}\b/ },
  { grund: "restreint à un mois", motif: /(janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre|\b20\d\d-\d\d\b)/i },
  { grund: "restreint à un jour ou une période", motif: /(heute|aujourd'hui|du \d|le \d|\bdu\b.*\bau\b|\bbis\b)/i },
  { grund: "restreint à une absence de fait", motif: /\b(fehlen|fehlend|ohne|sans|manqu)/i },
  // 14.10.2026 — RELEVÉ SUR UN FAUX POSITIF DE MA PROPRE RÈGLE : « doubles Ausgaben »
  // (14.12, materiallage|B08) vaut 0 et la règle y a lu `material.ausgaben`, que
  // l'oracle dérive à 24. Le libellé ne compte pas les sorties : il compte les sorties
  // EN DOUBLE, un sous-ensemble. Un qualificatif devant la famille change ce qui est
  // compté, et une règle qui l'ignore fabrique un écart là où il n'y a qu'un
  // malentendu. « ouvertes / offen » reste légitime : il a SON compteur (`.offen`).
  { grund: "nomme un sous-ensemble de la famille, pas la famille", motif: /\b(doubles?|doppelte?|neue[rsn]?|nouve(au|aux|lle|lles)|dupliqu\w*|restante?s?|verbleibende?)\b/i },
]);

/**
 * OÙ L'ORACLE DÉCLARE UNE FAMILLE EN DEHORS DU JALON QUOTIDIEN. Deux lignes, et
 * elles sont MESURÉES : `orakel.json#abzuege` existe au premier niveau et porte
 * « Vorschüsse (n°115 : demandés dans l'acte 1, retenus le 2026-12-09) et
 * Kraftstoff-Abzüge (290 € au total) », tandis que `lohnFreigabe` et
 * `lohnKlaerung` n'apparaissent QUE dans les jalons (41 occurrences chacune,
 * toutes des compteurs) et nulle part comme une déclaration.
 *
 * À quoi cette distinction sert, et pourquoi elle n'est pas cosmétique : un
 * compteur quotidien nul aux 28 soirs ne dit pas la même chose selon le cas.
 * Déclaré ailleurs, l'oracle SAIT ce que l'acte produit et c'est une décision
 * (celle du 14.10 : le sol déclare les retenues, il ne les exécute plus) qui a
 * laissé le compteur du jour à zéro — le geste du Drehbuch doit l'amener.
 * Déclaré nulle part, l'oracle n'a AUCUNE attente : son zéro est un silence, et
 * le comparer à un monde qui porte l'objet fabrique un faux rouge.
 */
export const DECLARATIONS = Object.freeze({
  lohnabzuege: "abzuege",
  vorschuesse: "abzuege",
});

/** La famille d'un compteur : `lohnabzuege.summe` → `lohnabzuege`. */
export const familie = (compteur) => String(compteur).split(".")[0];

/** Pourquoi un compteur est nul aux 28 soirs : l'acte est déclaré ailleurs et
 *  n'est plus exécuté par le sol, ou l'objet ne naît que d'un geste. */
export function stummGrund(orakel, compteur) {
  const d = DECLARATIONS[familie(compteur)];
  if (d && orakel && orakel[d] !== undefined) {
    return { art: "declare", quelle: `orakel.json#${d}`,
      grund: `déclaré par \`orakel.json#${d}\`, mais le sol ne l'exécute plus (décision du 14.10) : c'est au geste du Drehbuch de l'amener` };
  }
  return { art: "sans_objet", quelle: null,
    grund: "l'objet ne naît que d'un geste du Drehbuch, et l'oracle ne le déclare nulle part : son zéro est un silence, pas une attente" };
}

/**
 * LA TABLE : pour chacun des 28 soirs, les 23 compteurs avec leur chemin et la
 * valeur dérivée. `solMuet` dit, par compteur, que le SOL n'en parle à AUCUN des
 * 28 soirs — donc que l'oracle n'a pas d'attente à cet endroit, et que son zéro
 * ne doit pas être lu comme une.
 */
export function tableDerLeiten(orakel) {
  const soirs = soirsDesOrakels(orakel);
  if (!soirs.length) throw new Error("l'oracle ne porte aucun jalon du soir");
  const lignes = [];
  const parCompteur = new Map();
  for (const tag of soirs) {
    const j = jalonDesAbends(orakel, tag);
    if (!j) throw new Error(`l'oracle ne porte aucun jalon du soir pour le ${tag}`);
    for (const [compteur, wert] of blaetter(j.wert)) {
      lignes.push({ tag, compteur, chemin: `orakel.json#${j.pfad}.${compteur}`, wert });
      if (!parCompteur.has(compteur)) parCompteur.set(compteur, []);
      parCompteur.get(compteur).push({ tag, wert });
    }
  }
  const compteurs = [...parCompteur.keys()];
  const solMuet = compteurs.filter((c) => parCompteur.get(c).every((x) => !x.wert));
  const solMuetGrund = Object.fromEntries(solMuet.map((c) => [c, stummGrund(orakel, c)]));
  // Le premier soir où un compteur BOUGE : ce que la table dit de plus utile à
  // qui cherche où placer une lecture — un compteur plat n'apprend rien ce soir-là.
  const premierMouvement = {};
  for (const c of compteurs) {
    const s = parCompteur.get(c);
    const i = s.findIndex((x, k) => (k === 0 ? !!x.wert : JSON.stringify(x.wert) !== JSON.stringify(s[k - 1].wert)));
    premierMouvement[c] = i < 0 ? null : s[i].tag;
  }
  return { soirs, compteurs, lignes, solMuet, solMuetGrund, premierMouvement, parCompteur };
}

/** La valeur que l'oracle dérive pour un compteur à un soir, ou undefined. */
const sollVon = (table, tag, compteur) =>
  (table.lignes.find((l) => l.tag === tag && l.compteur === compteur) || {}).wert;

/**
 * LES CANDIDATS : les valeurs du Drehbuch qui LISENT un compteur du soir de leur
 * jour, et qui peuvent donc recevoir son chemin. Rend trois listes :
 *  · `posables`  — la famille correspond, la valeur est un nombre nu, et elle
 *    ÉGALE ce que l'oracle dérive : la citation ne change aucun chiffre, elle
 *    lui donne sa source ;
 *  · `ecarts`    — la famille correspond mais le nombre CONTREDIT l'oracle :
 *    jamais à poser avant qu'on sache lequel des deux a tort ;
 *  · `ecartees`  — ce que la règle a écarté, avec son motif, pour que rien ne
 *    soit caché derrière un filtre.
 */
export function kandidatenFinden(gesten, table) {
  const posables = [], ecarts = [], ecartees = [];
  for (const g of gesten) {
    const werte = (g.erwartet && g.erwartet.werte) || [];
    werte.forEach((w, index) => {
      const was = String((w && w.was) || "");
      const lus = LECTEURS.filter((l) => l.motif.test(was));
      if (!lus.length) return;
      const base = { tag: g.tag, geste: g.id, fichier: `${g.tag}.${g.quelle}.json`, index, was,
        wert: w.wert === undefined ? null : w.wert, dejaCite: w.orakel || null };
      if (w.orakel) { ecartees.push({ ...base, grund: `cite déjà ${w.orakel}` }); return; }
      if (lus.length > 1) { ecartees.push({ ...base, grund: `le libellé nomme ${lus.length} compteurs à la fois (${lus.map((l) => l.compteur).join(", ")})` }); return; }
      const ec = ECARTEURS.find((e) => e.motif.test(was));
      if (ec) { ecartees.push({ ...base, compteur: lus[0].compteur, grund: ec.grund }); return; }
      const x = nombreNu(w.wert);
      if (x === null) { ecartees.push({ ...base, compteur: lus[0].compteur, grund: "la valeur n'est pas un nombre nu" }); return; }
      const compteur = lus[0].compteur;
      const soll = sollVon(table, g.tag, compteur);
      if (soll === undefined) { ecartees.push({ ...base, compteur, grund: `l'oracle ne porte pas ce compteur au ${g.tag}` }); return; }
      const ligne = { ...base, compteur, orakel: `orakel.json#${(jalonPfadVon(table, g.tag))}.${compteur}`, soll, lu: x };
      if (Number(soll) === x) { posables.push(ligne); return; }
      // Un écart sur un compteur dont le SOL ne parle à aucun des 28 soirs n'est pas
      // une contradiction entre deux mesures : c'est l'oracle qui n'a pas d'attente à
      // cet endroit (voir `solMuet`). Le dire autrement demanderait d'arbitrer entre un
      // nombre et un silence.
      if (table.solMuet.includes(compteur)) ecartees.push({ ...ligne, grund: `le sol laisse ce compteur nul aux 28 soirs — ${table.solMuetGrund[compteur].grund}` });
      else ecarts.push(ligne);
    });
  }
  return { posables, ecarts, ecartees };
}

/** Le chemin du jalon d'un soir, repris de la table (jamais reconstruit à la main). */
function jalonPfadVon(table, tag) {
  const l = table.lignes.find((x) => x.tag === tag);
  if (!l) throw new Error(`aucun jalon du soir pour le ${tag}`);
  return l.chemin.replace(/^orakel\.json#/, "").replace(/\.[^.]+$/, "").replace(new RegExp(`\\.${escapeRe(l.compteur)}$`), "");
}
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Tout : la table, ce que le sol ne décrit pas, et les candidats. */
export function cheminsLaufen({ orakelDatei = ORAKEL_STANDARD, drehbuch = undefined } = {}) {
  if (!existsSync(orakelDatei)) throw new Error(`oracle absent : ${relative(RACINE, orakelDatei)}`);
  const orakel = JSON.parse(readFileSync(orakelDatei, "utf8"));
  const table = tableDerLeiten(orakel);
  const { gesten, fehler } = liesDrehbuch(drehbuch);
  if (fehler.length) throw new Error(`Drehbuch non conforme (${fehler.length} faute(s)) : ${fehler.slice(0, 3).join(" ; ")}`);
  const kandidaten = kandidatenFinden(gesten, table);
  return { table, kandidaten, gesten: gesten.length, quellen: { orakel: relative(RACINE, orakelDatei) } };
}

// ------------------------------------------------------------
//  Les sorties
// ------------------------------------------------------------
const nombre = (v) => (typeof v === "number" ? v.toLocaleString("fr-FR") : JSON.stringify(v));

function alsMarkdown(r) {
  const { table, kandidaten } = r;
  const L = [];
  L.push(`# La table des chemins du soir (K3, LAUF 4)`);
  L.push("");
  L.push(`Dérivée par \`scripts/v10/lauf4/orakel-chemins.mjs\` de \`${r.quellen.orakel}\` : ${table.soirs.length} soirs × ${table.compteurs.length} compteurs = ${table.lignes.length} chemins. Aucun nombre posé à la main.`);
  L.push("");
  L.push(`## 1. Les ${table.compteurs.length} compteurs, leur chemin et ce que le sol en dit`);
  L.push("");
  // `<table>` n'est pas le même pour les 21 jours de la fenêtre et les 7 jours
  // d'hiver : le dire une fois ici évite 644 lignes de chemins recopiés.
  const hiver = table.soirs.filter((t) => (table.lignes.find((l) => l.tag === t) || {}).chemin.includes("winterJalon"));
  L.push(`Le chemin d'un compteur à un soir s'écrit \`orakel.json#<table>.tage.<jour>.<compteur>\`, où \`<table>\` vaut \`tagesJalon\` pour les ${table.soirs.length - hiver.length} jours de la fenêtre et \`winterJalon\` pour les ${hiver.length} jours d'hiver (${hiver.join(", ")}).`);
  L.push("");
  L.push("| compteur | chemin | premier soir où il bouge | le sol en parle ? |");
  L.push("|---|---|---|---|");
  for (const c of table.compteurs) {
    const muet = table.solMuet.includes(c);
    L.push(`| \`${c}\` | \`#<table>.tage.<jour>.${c}\` | ${table.premierMouvement[c] || "jamais (plat aux 28 soirs)"} | ${muet ? `**NON** — ${table.solMuetGrund[c].grund}` : "oui"} |`);
  }
  L.push("");
  L.push(`## 2. La table, soir par soir`);
  L.push("");
  L.push(`| soir | ${table.compteurs.map((c) => `\`${c}\``).join(" | ")} |`);
  L.push(`|---|${table.compteurs.map(() => "---").join("|")}|`);
  for (const tag of table.soirs) {
    L.push(`| ${tag} | ${table.compteurs.map((c) => nombre(sollVon(table, tag, c))).join(" | ")} |`);
  }
  L.push("");
  L.push(`## 3. Les citations POSABLES (${kandidaten.posables.length})`);
  L.push("");
  if (!kandidaten.posables.length) L.push("Aucune.");
  else {
    L.push("| soir | fichier | geste | valeur n° | libellé | valeur écrite | chemin à poser |");
    L.push("|---|---|---|---|---|---|---|");
    for (const p of kandidaten.posables) L.push(`| ${p.tag} | \`${p.fichier}\` | \`${p.geste}\` | ${p.index} | ${p.was} | ${JSON.stringify(p.wert)} | \`${p.orakel}\` |`);
  }
  L.push("");
  L.push(`## 4. Les écarts à trancher AVANT de poser (${kandidaten.ecarts.length})`);
  L.push("");
  if (!kandidaten.ecarts.length) L.push("Aucun.");
  else {
    L.push("| soir | geste | libellé | le Drehbuch lit | l'oracle dérive | chemin |");
    L.push("|---|---|---|---|---|---|");
    for (const e of kandidaten.ecarts) L.push(`| ${e.tag} | \`${e.geste}\` | ${e.was} | ${nombre(e.lu)} | ${nombre(e.soll)} | \`${e.orakel}\` |`);
  }
  return L.join("\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const a = process.argv.slice(2);
  try {
    const r = cheminsLaufen({});
    const { table, kandidaten } = r;
    if (a.includes("--json")) console.log(JSON.stringify({ ...r, table: { ...r.table, parCompteur: undefined } }, null, 2));
    else if (a.includes("--md")) console.log(alsMarkdown(r));
    else if (a.includes("--poser")) console.log(JSON.stringify(kandidaten.posables, null, 2));
    else if (a.includes("--appliquer")) {
      const i = a.indexOf("--drehbuch");
      const dir = i >= 0 ? a[i + 1] : null;
      if (!dir) throw new Error("--appliquer exige --drehbuch <dossier> : ce lot n'écrit pas le Drehbuch du dépôt, et aucun dossier n'est pris par défaut");
      const { posables } = kandidatenFinden(liesDrehbuch(dir).gesten, table);
      if (!posables.length) { console.log("rien à poser dans ce dossier."); process.exit(0); }
      for (const q of posables) {
        const f = join(dir, q.fichier);
        const d = JSON.parse(readFileSync(f, "utf8"));
        const g = (d.gesten || []).find((x) => x && x.id === q.geste);
        if (!g) throw new Error(`geste absent de ${q.fichier} : ${q.geste}`);
        const w = ((g.erwartet || {}).werte || [])[q.index];
        if (!w || String(w.was) !== q.was) throw new Error(`la valeur n° ${q.index} de ${q.geste} n'est pas « ${q.was} »`);
        if (w.orakel) throw new Error(`la valeur cite déjà ${w.orakel}`);
        if (Number(nombreNu(w.wert)) !== Number(q.soll)) throw new Error(`le nombre a bougé depuis la dérivation (${JSON.stringify(w.wert)} contre ${q.soll}) : rien n'est posé`);
        w.orakel = q.orakel;
        writeFileSync(f, JSON.stringify(d, null, 2) + "\n");
        console.log(`posé : ${q.fichier} ${q.geste} [${q.index}] « ${q.was} » → ${q.orakel} (le nombre ${JSON.stringify(w.wert)} n'a pas bougé)`);
      }
    }
    else if (a.includes("--ecartees") || a.includes("--ecartes")) {
      for (const e of kandidaten.ecartees) console.log(`${e.tag} ${e.geste} [${e.index}] « ${e.was} » → ${e.compteur || "?"} : ÉCARTÉ, ${e.grund}`);
      console.log(`écartés : ${kandidaten.ecartees.length}`);
    } else {
      console.log(`LAUF 4 · table des chemins du soir : ${table.soirs.length} soirs × ${table.compteurs.length} compteurs = ${table.lignes.length} chemins.`);
      console.log(`Nul aux 28 soirs : ${table.solMuet.length} compteur(s).`);
      for (const c of table.solMuet) console.log(`  ${c} : ${table.solMuetGrund[c].grund.replace(/`/g, "")}`);
      console.log(`Drehbuch : ${r.gesten} gestes lus · citations posables ${kandidaten.posables.length} · écarts à trancher ${kandidaten.ecarts.length} · écartés par la règle ${kandidaten.ecartees.length}.`);
      for (const p of kandidaten.posables) console.log(`  POSABLE  ${p.tag} ${p.fichier} ${p.geste} [${p.index}] « ${p.was} » = ${JSON.stringify(p.wert)} → ${p.orakel}`);
      for (const e of kandidaten.ecarts) console.log(`  ÉCART    ${e.tag} ${e.geste} [${e.index}] « ${e.was} » : le Drehbuch lit ${nombre(e.lu)}, l'oracle dérive ${nombre(e.soll)} → ${e.orakel}`);
    }
    process.exit(kandidaten.ecarts.length ? 1 : 0);
  } catch (e) {
    console.error(`LAUF 4 · table des chemins du soir : ${e.message}`);
    process.exit(2);
  }
}
