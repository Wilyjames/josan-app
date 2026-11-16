// ============================================================
//  05.09.2026 (KONF2) · S18 — LE CSV DU VERLAUF, SORTI DE L'ÉCRAN.
//
//  POURQUOI CE FICHIER EXISTE. La cellule « les deux lignes exportées :
//  ligne fausse PUIS correction, ordre chronologique » était tenue par
//  quatre lignes vivant DANS `VerlaufView.jsx`, à l'intérieur d'un
//  `csvExport` qu'aucun banc ne peut appeler : la vue ne montre ses données
//  qu'après deux `useEffect` asynchrones, et `renderToStaticMarkup`
//  n'exécute aucun effet. La seule preuve possible était donc « code lu » —
//  et c'est très exactement ce que la confirmation KONF2 a refusé de
//  compter pour vert : « l'ORDRE ligne-à-ligne n'a PAS été recompté ».
//
//  Une promesse qu'aucun banc ne peut exécuter n'est pas une promesse. Les
//  TROIS choses que la cellule décrit — l'en-tête, l'ORDRE, la COLONNE —
//  vivent ici, où on peut les recompter sur le texte du fichier. Le reste
//  (`berlinZeit`, `dLabel`, `personText`, `bezugText`…) ne bouge pas d'un
//  caractère : l'écran continue de rendre ses neuf premières colonnes
//  lui-même et les passe en une seule fonction.
//
//  CE QUE LE RECOMPTE A TROUVÉ, et que le tri d'avant ne tenait pas :
//  `[...gefiltert].sort((a,b) => String(a.ts).localeCompare(String(b.ts)))`
//  est un tri STABLE. Deux entrées portant le MÊME `ts` gardent donc l'ordre
//  d'entrée — c'est-à-dire l'ordre ÉCRAN, le plus récent d'abord. Or le même
//  `ts` à la milliseconde est le cas NORMAL ici : `logEreignis` horodate en
//  `new Date().toISOString()` et sérialise les écritures sur une seule clé ;
//  une ligne et la correction qui la suit de près sortaient donc à l'envers,
//  exactement dans le cas que la cellule nomme. Le départage se fait
//  désormais par l'ordre d'écriture (l'écran rend le plus récent d'abord :
//  à horodatage égal, l'index le plus GRAND est le plus ANCIEN).
// ============================================================
import { tt } from "../../i18n.js"; import { dateiSicher } from "../../lib/format.js";
import { istKorrektur } from "../../lib/konsequenzen.js";

/** Les dix colonnes du fichier. La dixième est celle que S18 a ajoutée :
 *  sans elle, un contrôleur reçoit deux lignes dont rien ne dit que la
 *  première a été démentie et que la seconde la dément. */
export const VERLAUF_CSV_KOPF = ["Zeitpunkt", "Bereich", "Aktion", "Person", "Rolle",
  "Vorher", "Nachher", "Grund", "Bezug", "Richtigstellung"];

/** L'instant d'une entrée, en millisecondes — ou `null` si elle n'en porte
 *  pas de lisible (le journal est append-only : il contient ce que d'anciennes
 *  versions y ont écrit, et une entrée illisible ne doit jamais faire tomber
 *  un export). */
const ms = (e) => {
  const t = Date.parse((e && e.ts) || "");
  return Number.isFinite(t) ? t : null;
};

/**
 * L'ORDRE DU TEMPS, sur une COPIE.
 *
 * L'écran rend le plus récent d'abord — c'est juste pour un journal qu'on
 * parcourt, et faux pour une pièce d'archive qu'on lit de haut en bas.
 * L'ordre AFFICHÉ ne bouge donc pas d'une ligne : le tableau reçu n'est
 * jamais trié en place.
 *
 * À horodatage égal, on rétablit l'ordre d'ÉCRITURE (index décroissant du
 * tableau écran) plutôt que de garder l'ordre d'entrée : sans cela une
 * correction écrite dans la même milliseconde que sa ligne sort avant elle.
 * Une entrée sans horodatage lisible se range à la FIN, jamais au milieu du
 * temps : on ne lui invente pas une place qu'elle n'a pas.
 */
export function chronologisch(eintraege) {
  const paare = (Array.isArray(eintraege) ? eintraege : []).map((e, i) => ({ e, i }));
  paare.sort((a, b) => {
    const ta = ms(a.e), tb = ms(b.e);
    if (ta === null || tb === null) {
      if (ta !== tb) return ta === null ? 1 : -1;
      return b.i - a.i;
    }
    return (ta - tb) || (b.i - a.i);
  });
  return paare.map((x) => x.e);
}

/** La dixième colonne, dans les DEUX sens — la ligne démentie et celle qui
 *  dément. Les deux libellés sont ceux que l'écran affiche déjà (marque de
 *  correction) : aucune chaîne neuve n'entre dans le fichier. */
export function richtigstellungsSpalte(e) {
  if (e && e.korrigiertDurch) return tt("später korrigiert");
  return istKorrektur(e).korrektur ? tt("Korrektur einer früheren Eintragung") : "";
}

const esc = (x) => '"' + formelStumm(String(x == null ? "" : x)).replace(/"/g, '""') + '"';

// ============================================================
//  06.09.2026 · DÉCISION 41 (S18) — UN EXTRAIT NE DIT PAS QU'IL EST UN
//  EXTRAIT.
//
//  « Décision 27 étendue : le fichier porte "teilweise — N von M Einträgen"
//    quand un filtre est actif. »
//
//  CE QUI MANQUAIT. L'écran filtre (domaine, personne, période, recherche) et
//  le bouton CSV sort `gefiltert` — le SOUS-ENSEMBLE affiché. Le fichier, lui,
//  s'appelait `Verlauf_2026-09-06.csv` et commençait par la même ligne
//  d'en-tête que le journal ENTIER. Reçu par un contrôleur, rien ne le
//  distinguait du journal complet : un extrait de 3 lignes sur 120 se lisait
//  comme « voilà tout ce que la maison a écrit ». C'est le défaut même que la
//  décision 27 a fermé sur les quatre portes de la paie — un document amputé
//  qui ne se déclare pas amputé.
//
//  DEUX ENDROITS, PARCE QU'UN SEUL NE SUIT PAS LE FICHIER. La mention en tête
//  se lit quand on OUVRE le fichier ; le NOM se lit dans le dossier de
//  téléchargement, dans une pièce jointe, dans une liste — là où personne
//  n'ouvre rien. Deux extraits du même jour ne s'écrasent plus non plus.
//
//  SANS FILTRE, RIEN NE CHANGE À L'OCTET PRÈS : `gesamt` absent (ou égal au
//  nombre de lignes) et le fichier est celui d'avant, première ligne comprise
//  — c'est ce que le banc ② de KONF2 recompte déjà sur le texte.
//
//  ET « TEILWEISE » VEUT DIRE PARTIEL : un filtre posé qui ne retire RIEN
//  (N === M) ne fait pas mentir le fichier en le déclarant amputé. Même règle
//  que `lohn/logic.js#freigabeVermerk`, qui se tait quand personne n'est resté
//  dehors.
// ============================================================
/** Le patron de la mention (décision 41) — clef du dictionnaire. */
export const VERLAUF_TEILWEISE_MUSTER = "teilweise — {n} von {m} Einträgen";

/**
 * La mention : « teilweise — 3 von 120 Einträgen ». Vide quand le fichier
 * porte tout (N >= M), vide quand le total n'est pas connu.
 *
 * `uebersetzer` — `tt` de l'écran, absent pour le fichier lui-même. Même
 * partage que la décision 27 : un CSV est une pièce d'archive, il sort en
 * allemand tel que la décision l'écrit ; la phrase rendue à l'homme qui vient
 * de cliquer passe, elle, par le dictionnaire. Les deux nombres entrent APRÈS
 * la traduction — une langue qui range le total avant le compte garde son
 * ordre à elle.
 */
export function teilweiseVermerk(n, m, uebersetzer = null) {
  const a = Number(n), b = Number(m);
  if (!Number.isFinite(a) || !Number.isFinite(b) || b <= 0 || a >= b) return "";
  const muster = typeof uebersetzer === "function"
    ? String(uebersetzer(VERLAUF_TEILWEISE_MUSTER) || VERLAUF_TEILWEISE_MUSTER)
    : VERLAUF_TEILWEISE_MUSTER;
  return muster.replace("{n}", String(a)).replace("{m}", String(b));
}

/**
 * Le NOM du fichier. Complet : `Verlauf_2026-09-06.csv`, comme avant, à la
 * lettre près. Amputé : `Verlauf_2026-09-06_teilweise-3-von-120.csv`.
 *
 * Le nom reste en ASCII — pas d'« Einträgen » avec son tréma dans un nom de
 * fichier qui traverse un courriel, un partage Windows et une clé USB. C'est
 * la même prudence que `lib/export/brand.js#lohnDateiname`, qui remplace tout
 * ce qui n'est pas `\w.-`.
 */
export function verlaufCsvDateiname(iso, n, m) {
  const tag = dateiSicher(iso || "");   // AUD-D18-001 : la règle commune (lib/format.js)
  const teil = teilweiseVermerk(n, m) ? `_teilweise-${Number(n)}-von-${Number(m)}` : "";
  return `Verlauf_${tag}${teil}.csv`;
}

/**
 * Le fichier entier, en texte.
 *
 * `spalten(e)` rend les NEUF premières cellules d'une entrée, telles que
 * l'écran les met en forme (heure de Berlin, nom lisible du domaine et de
 * l'action, personne, rôle traduit, avant/après, motif, référence en clair).
 * La dixième — la marque de Richtigstellung — est ajoutée ici, pour qu'il
 * n'existe qu'UN endroit où elle peut manquer.
 *
 * `gesamt` (décision 41) — le nombre d'entrées que l'écran TENAIT avant de
 * filtrer. Le fichier compte ses propres lignes ; il ne lui manque que le
 * total pour savoir s'il est un extrait. Absent : le fichier d'avant.
 */
export function verlaufCsvText(eintraege, spalten, gesamt = null) {
  const zeilen = chronologisch(eintraege).map((e) => {
    const neun = (typeof spalten === "function" ? spalten(e) : []) || [];
    return [...neun.slice(0, 9), richtigstellungsSpalte(e)];
  });
  const vermerk = gesamt == null ? "" : teilweiseVermerk(zeilen.length, gesamt);
  const kopf = vermerk ? [[vermerk], VERLAUF_CSV_KOPF] : [VERLAUF_CSV_KOPF];
  return [...kopf, ...zeilen].map((r) => r.map(esc).join(";")).join("\n");
}

// ============================================================
//  11.11.2026 · mod-verlauf — UNE CELLULE N'EST JAMAIS UNE FORMULE.
//
//  Le motif, la référence, l'avant et l'après sont des textes LIBRES, tapés
//  par n'importe quel profil (le motif d'un Antrag vient du Mitarbeiter). Le
//  fichier, lui, est ouvert par l'Administrator dans un tableur — et un
//  tableur EXÉCUTE une cellule qui commence par « = », « + », « - » ou « @ »
//  (`=HYPERLINK(…)`, `=cmd|…`), même entre guillemets. Une apostrophe devant
//  la rend texte ; le tableur ne l'affiche pas. Les valeurs ordinaires du
//  journal (« — », « 06:00-16:00 », « 5,5 ») ne commencent par aucun des
//  quatre et sortent à l'octet près comme avant ; « -2,5 » ou « +49 … »
//  gagnent l'apostrophe et restent lisibles.
// ============================================================
export function formelStumm(text) {
  const t = String(text == null ? "" : text);
  return /^[\t\r\n ]*[=+\-@]/.test(t) ? "'" + t : t;
}

// ============================================================
//  11.11.2026 · P100-03 (parcours 100) — LA PIÈCE TÉLÉCHARGÉE, UNE RÈGLE.
//  Excel n'ouvre l'UTF-8 qu'avec BOM (R34, lib/export/brand.js#csvMitBom) ;
//  sans lui « übernommen » sortait « Ã¼bernommen ». Le TEXTE d'archive
//  (`verlaufCsvText`) ne change pas d'un octet : seul le fichier qui part
//  porte le BOM et se déclare text/csv.
// ============================================================
import { csvMitBom } from "../../lib/export/brand.js";
export function verlaufCsvDatei(name, text) {
  return { name, inhalt: csvMitBom(name, text), typ: "text/csv;charset=utf-8" };
}
