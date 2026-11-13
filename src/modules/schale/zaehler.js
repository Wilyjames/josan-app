// ============================================================
//  CODE NON MONTÉ (FAUTE-A2-modules-05, 13.11.2026) : aucun écran n'importe ce
//  fichier. Ses bancs le jouent seul ; ses promesses ne sont PAS tenues à
//  l'écran par lui. Où vit le vrai code : le vrai compteur du menu est `gruppenZaehler` de lib/menue.js, lu par App.jsx (menu latéral).
//  ----
//  P3 · LA COQUE — LES COMPTEURS DU MENU : UN SEUL CHIFFRE, UNE SEULE SOURCE.
//  29.09.2026 — section 4A règle 1 du concept : « Chaque entrée porte un
//  compteur venu de la file unique (F5) : ce qui attend une décision dans
//  ce module. Un seul chiffre, une seule source. »
//
//  CE QUI A ÉTÉ MESURÉ AVANT D'ÉCRIRE. La coque compte aujourd'hui par
//  une expression unique, `badge(id)` (App.jsx), qui enchaîne sept cas :
//  `antr`, `msgs`, `ln`, `unbest`, `fuel`, `postfach`, `stamm`. Chacun lit
//  SA source. Le total d'un groupe est ensuite une SOMME de ces chiffres :
//
//      const gb = items.reduce((s,it)=>s+badge(it[0]),0);
//
//  Une somme n'est juste que si les faits sont disjoints. Le jour où un
//  même fait attend une décision dans deux écrans du même groupe — et la
//  file unique de F5 est faite pour cela, « un fait unique, produit par
//  une seule règle » — le groupe l'annoncerait DEUX FOIS. Ce fichier
//  compte donc par IDENTITÉ de fait, pas par addition de chiffres.
//
//  CE QU'IL NE FAIT PAS, ET POURQUOI IL FAUT LE DIRE. La file unique
//  (l'écran « Entscheidungen », phase D) n'existe pas dans cette base :
//  aucun module `entscheidungen`, aucune table de faits. Ce fichier ne
//  l'invente pas. Il définit la FORME que la file rendra, et il compte ce
//  qu'on lui donne. Tant que la file n'est pas là, l'intégrateur lui
//  passe l'adaptateur `ausLegacyBadges` ci-dessous, qui porte les sept
//  chiffres d'aujourd'hui SANS en fabriquer un huitième.
//
//  `null` N'EST PAS `[]` — ET UN COMPTEUR L'APPLIQUE À LA LETTRE. Une file
//  qu'on n'a pas pu lire rend `null`. Le compteur rend alors `{wert:null}`
//  et non `{wert:0}` : « aucune décision en attente » et « je n'ai pas pu
//  lire » sont deux phrases différentes, et peindre la seconde comme la
//  première est le douzième faux vert de la maison. La pastille ne se
//  dessine pas, et l'entrée porte son motif dans son `title`.
// ============================================================

/** Ce que rend un compteur. `wert` est un entier, ou `null` quand la file
 *  n'a pas pu être lue. `grund` dit POURQUOI dans ce cas-là, et vaut `null`
 *  quand le chiffre est un vrai chiffre : un motif posé sur un chiffre lu
 *  ferait croire à un doute qui n'existe pas. */
const unbekannt = (grund) => ({ wert: null, grund: grund || "nicht gemessen" });
const gezaehlt = (n) => ({ wert: n, grund: null });

/** Les faits d'une file, rangés par vue. Un fait porte `id` (son identité,
 *  stable), et `ansicht` (l'écran où il se décide). Un fait sans `id` est
 *  compté quand même, sous une identité de repli tirée de son rang : le
 *  perdre serait pire que le compter, et l'inventer identique à un autre
 *  le serait encore plus. */
function nachAnsicht(fakten) {
  const karte = new Map();
  let rang = 0;
  for (const f of fakten) {
    rang++;
    if (!f || typeof f !== "object") continue;
    const v = f.ansicht;
    if (typeof v !== "string" || !v) continue;
    const id = f.id != null ? String(f.id) : `#ohne-id-${rang}`;
    if (!karte.has(v)) karte.set(v, new Set());
    karte.get(v).add(id);
  }
  return karte;
}

/** Le compteur d'UNE entrée de menu.
 *  `file` est soit un tableau de faits, soit `null` (lecture refusée). */
export function zaehlerFuerAnsicht(file, ansicht) {
  if (file === null || file === undefined) return unbekannt("Die Entscheidungsliste konnte nicht gelesen werden.");
  if (!Array.isArray(file)) return unbekannt("Die Entscheidungsliste konnte nicht gelesen werden.");
  const karte = nachAnsicht(file);
  return gezaehlt(karte.has(ansicht) ? karte.get(ansicht).size : 0);
}

/** Le compteur d'UN GROUPE : le nombre de FAITS DISTINCTS qui attendent une
 *  décision dans l'un de ses écrans. Ce n'est pas la somme des compteurs de
 *  ses entrées — voir l'en-tête. `eintraege` est la liste du menu du groupe,
 *  à la forme de NAVG : [[id, libellé, icône], …]. */
export function zaehlerFuerGruppe(file, eintraege) {
  if (file === null || file === undefined || !Array.isArray(file)) {
    return unbekannt("Die Entscheidungsliste konnte nicht gelesen werden.");
  }
  const ids = new Set((eintraege || []).map((e) => (Array.isArray(e) ? e[0] : e)).filter((x) => typeof x === "string"));
  const vus = new Set();
  let rang = 0;
  for (const f of file) {
    rang++;
    if (!f || typeof f !== "object" || !ids.has(f.ansicht)) continue;
    vus.add(f.id != null ? String(f.id) : `#ohne-id-${rang}`);
  }
  return gezaehlt(vus.size);
}

/** Tous les compteurs du menu d'un coup : une passe sur la file, pas une
 *  par entrée. Rend `{ ansichten: {id: compteur}, gruppen: {nom: compteur} }`. */
export function zaehlerFuerMenue(file, nav) {
  const ansichten = {}, gruppen = {};
  const liste = Array.isArray(nav) ? nav : [];
  if (file === null || file === undefined || !Array.isArray(file)) {
    const u = unbekannt("Die Entscheidungsliste konnte nicht gelesen werden.");
    for (const [nom, eintraege] of liste) {
      gruppen[nom] = u;
      for (const e of eintraege || []) if (Array.isArray(e)) ansichten[e[0]] = u;
    }
    return { ansichten, gruppen };
  }
  const karte = nachAnsicht(file);
  for (const [nom, eintraege] of liste) {
    const vus = new Set();
    for (const e of eintraege || []) {
      if (!Array.isArray(e)) continue;
      const s = karte.get(e[0]);
      ansichten[e[0]] = gezaehlt(s ? s.size : 0);
      if (s) for (const id of s) vus.add(id);
    }
    gruppen[nom] = gezaehlt(vus.size);
  }
  return { ansichten, gruppen };
}

// ------------------------------------------------------------
//  L'ADAPTATEUR DE TRANSITION, ET CE QU'IL AVOUE.
//
//  Tant que la file unique de F5 n'existe pas, la coque a sept chiffres et
//  rien qui les relie. Cet adaptateur les met à la FORME de la file pour
//  que le reste de ce fichier marche dès aujourd'hui, et il fabrique des
//  identités de fait qui sont uniques PAR ÉCRAN et rien de plus :
//  `<ansicht>#<rang>`. Deux écrans ne partagent donc aucun fait, et la
//  déduplication de groupe rend exactement la somme d'aujourd'hui.
//
//  C'EST DÉLIBÉRÉ, ET CE N'EST PAS UNE MESURE. Ces sept sources ne disent
//  pas si deux d'entre elles parlent du même fait — elles rendent un
//  nombre, pas une liste. Prétendre dédupliquer ce qu'on ne peut pas
//  comparer serait inventer. L'adaptateur porte donc le chiffre
//  d'aujourd'hui, à l'identique, et le jour où la file arrive il se
//  retire : la déduplication devient alors vraie, sans qu'aucun appelant
//  ne change.
// ------------------------------------------------------------

/** Met les compteurs d'aujourd'hui à la forme de la file.
 *  `badges` est `{ansicht: nombre}` — typiquement ce que `badge(id)` rend
 *  pour les sept vues qu'il connaît. Une valeur qui n'est pas un entier
 *  positif est IGNORÉE, jamais lue comme zéro : `badge` d'une vue inconnue
 *  rend déjà 0, et un `undefined` qui deviendrait 0 serait une valeur
 *  inventée. Rend `null` si `badges` lui-même est absent. */
export function ausLegacyBadges(badges) {
  if (!badges || typeof badges !== "object") return null;
  const fakten = [];
  for (const ansicht of Object.keys(badges)) {
    const n = badges[ansicht];
    if (typeof n !== "number" || !Number.isFinite(n) || n <= 0) continue;
    for (let i = 1; i <= Math.floor(n); i++) fakten.push({ id: `${ansicht}#${i}`, ansicht });
  }
  return fakten;
}

/** Ce qu'une pastille doit afficher, et ce qu'elle doit taire.
 *  Rend `{zeigen, text, titel}` :
 *   · un compteur inconnu ne se dessine PAS et porte son motif en `title` —
 *     un tiret muet à cet endroit serait une valeur inventée ;
 *   · un zéro ne se dessine pas non plus : une pastille sert à signaler, et
 *     « 0 » sur chaque entrée d'un menu de 62 ne signale plus rien ;
 *   · au-delà de 99, la pastille écrit « 99+ » et le `title` porte le
 *     chiffre exact — la pilule ne s'allonge pas, et rien ne se perd. */
export function pastille(compteur) {
  const c = compteur && typeof compteur === "object" ? compteur : unbekannt();
  // 11.11.2026 : un chiffre ILLISIBLE (NaN, Infinity, texte, objet) est INCONNU — il se peignait en zéro, donc en « rien n'attend ».
  const w = typeof c.wert === "string" && c.wert.trim() ? Number(c.wert.trim().replace(",", ".")) : c.wert;
  if (typeof w !== "number" || !Number.isFinite(w)) return { zeigen: false, text: "", titel: c.grund || "nicht gemessen", unbekannt: true };
  const n = Math.floor(w);
  if (!(n > 0)) return { zeigen: false, text: "", titel: "", unbekannt: false };
  return { zeigen: true, text: n > 99 ? "99+" : String(n), titel: String(n), unbekannt: false };
}
