// ============================================================
//  D5 · 30.09.2026 (clause 219, section 4A) — LES SEPT RÈGLES DU MENU,
//  ÉCRITES UNE FOIS, HORS DE L'ÉCRAN.
//
//  POURQUOI CE FICHIER EXISTE. Le menu vit dans `src/legacy/App.jsx` : soixante
//  entrées, quinze groupes, un tableau littéral (`NAVG`) et un rendu de huit
//  lignes. Tant que les règles du concept y vivaient aussi, personne ne pouvait
//  les mesurer sans monter l'application entière — et une règle qu'aucun banc
//  ne touche dérive au premier correctif. Les décisions de la section 4A sont
//  donc ICI, en logique pure, sans React, sans DOM, sans magasin : App.jsx
//  n'appelle plus que des fonctions nommées.
//
//  CE QUE CE FICHIER NE FAIT PAS. Il ne retire aucune entrée, n'en renomme
//  aucune et ne touche pas à `NAVG` (menus sacrés, n°60). Il ORDONNE, il
//  COMPTE, il REPLIE, et il dit « — » quand il ne sait pas.
//
//  ────────────────────────────────────────────────────────────────────
//  LES SEPT RÈGLES, ET CE QUE CHACUNE COÛTE ICI.
//
//  ① UN COMPTEUR VENU DE LA FILE UNIQUE (F5), un seul chiffre, une seule
//    source → `menueZaehler`. La file (`lib/entscheidungen.js#zaehlerFuerMenue`)
//    rend, pour chaque vue, le nombre de faits qui y attendent une décision, ou
//    `null` quand toutes ses sources se sont tues. `null` N'EST PAS ZÉRO :
//    l'entrée porte alors « — », jamais « 0 » (n°450, « un inconnu montré
//    comme un fait »). Les badges d'avant (Anträge, Mitteilungen, LN,
//    Bestätigungen, Kraftstoff, Postfach, Stammdaten) ne disparaissent pas :
//    ils gardent les vues que la file ne couvre PAS. Là où la file parle, elle
//    a le dernier mot — sinon deux chiffres diraient deux choses du même fait.
//
//  ② LES GROUPES SE REPLIENT, l'état est mémorisé PAR APPAREIL → `menueZu`,
//    `menueZuSchalten`. Même doctrine que la police et la taille (Wortlaut 207) :
//    `josan:anzeige`, jamais le magasin partagé. Personne ne replie le menu de
//    quelqu'un d'autre.
//
//  ③ L'ORDRE DES GROUPES SUIT L'USAGE MESURÉ AU VERLAUF, par profil →
//    `nutzungJeAnsicht`, `gruppenOrdnen`. Voir plus bas « CE QUE LE VERLAUF
//    SAIT DIRE » : il ne porte pas les navigations (une lecture n'est pas un
//    acte, Q8), il porte les ACTES et leur domaine. C'est cette mesure-là qui
//    existe, et c'est elle qu'on emploie — en le disant.
//
//  ④ CHAQUE ÉCRAN A UNE ADRESSE → `go(v, {anker})` dans App.jsx, alimenté par
//    `e.anker` de la file. Ce fichier n'en porte que la forme (`zielMitAnker`
//    vit chez D4, `koordination/sichten.js`).
//
//  ⑤ SUR TÉLÉPHONE, QUATRE ENTRÉES PLUS « MEHR » → `mobbarAnsichten`. Le
//    rendu de cette barre suit le Wortlaut 228 (« le rendu premium, pour tout
//    ce qui est livré ») : la pièce vient des jetons de P0, les cibles font
//    44 px, la zone sûre est comprise, et rien n'apparaît sur ordinateur.
//
//  ⑥ LES LIBELLÉS NOMMENT UN OBJET, SANS PARENTHÈSE D'EXPLICATION →
//    `ohneKlammer`. La parenthèse n'est pas jetée : elle devient l'infobulle.
//    « Lohn (automatisch) » se lit « Lohn », et le survol dit « automatisch ».
//
//  ⑦ LA RECHERCHE GLOBALE COUVRE LES OBJETS NEUFS → `lib/globalSuche.js`,
//    étendue par D5 dans son propre fichier.
//
//  ────────────────────────────────────────────────────────────────────
//  CE QUE LE VERLAUF SAIT DIRE, ET CE QU'IL NE SAIT PAS.
//
//  Le concept demande « l'usage mesuré au Verlauf par profil ». Le Verlauf ne
//  porte AUCUNE navigation réussie : `go()` n'écrit que ses REFUS
//  (`zugriff_verweigert`), et c'est voulu — une ligne par écran ouvert serait
//  exactement l'écriture muette que la règle n°158 interdit, et une lecture
//  n'est pas un acte (Q8, tranché par Proprietaire).
//
//  Ce que le Verlauf porte vraiment, c'est chaque ACTE avec son `domaene` et la
//  `rolle` de qui l'a posé. C'est une mesure d'usage plus étroite que le
//  comptage des clics de menu — elle ne voit pas celui qui ne fait que
//  regarder — mais elle est VRAIE, et elle est déjà là. `DOMAENE_ANSICHT`
//  ci-dessous dit, domaine par domaine, quel écran le porte ; un domaine
//  inconnu ne se range nulle part et ne pèse sur aucun groupe (il n'invente pas
//  une place).
//
//  QUAND RIEN N'EST MESURÉ, l'ordre du code reste. Ce n'est pas un défaut
//  muet : c'est l'ordre d'avant, celui que tout le monde connaît, et aucun
//  chiffre n'est fabriqué pour le justifier.
// ============================================================

import { zwillingGruppeNachOben, zwillingNavGestern, MOBBAR_NAV } from "./zwillingMenueOben1206.js"; import { navVorOrdnung, COCKPIT_GRUPPE } from "./navOrdnungPremium1214.js"; import { mitMitte } from "./mobbarMitte1223.js";   // hotfix 06.12 : clé ui:zwilling_menue_oben_1206 (AUS : rien ne bouge)

/** Le réglage du menu vit dans le champ `menue` de `josan:anzeige`. La clé,
 *  elle, n'a qu'un propriétaire : `lib/ui-schrift.js` (« une file par clé :
 *  tous les écrivains »). Ce fichier-ci ne touche jamais `localStorage`. */
export const MENUE_FELD = "menue";

/** Ce qu'un appareil qui n'a rien décidé vaut. Jamais `{}` nu : les deux
 *  champs sont nommés, pour qu'un lecteur ne prenne pas une absence pour un
 *  choix (« le garde-fou qui cache le manque »). */
export const MENUE_STANDARD = Object.freeze({ zu: [], nachNutzung: true });

const text = (s) => String(s == null ? "" : s).trim();

/** Le réglage de menu d'un appareil, ramené à sa forme. Tout ce qui n'est pas
 *  reconnu tombe — un champ inventé ne devient pas une décision. */
export function menueAnsichtNorm(roh) {
  const o = roh && typeof roh === "object" ? roh : {};
  const zu = Array.isArray(o.zu) ? [...new Set(o.zu.map(text).filter(Boolean))].sort() : [];
  // `nachNutzung` est vrai par défaut : la règle ③ est la règle, et l'appareil
  // qui n'a rien dit la suit. Seul un `false` EXPLICITE la désactive.
  const nachNutzung = o.nachNutzung === false ? false : true;
  return { zu, nachNutzung };
}

/** Un groupe est-il replié sur cet appareil ? */
export const istGruppeZu = (ansicht, grp) => menueAnsichtNorm(ansicht).zu.includes(text(grp));

/** Le réglage APRÈS avoir replié ou déplié un groupe. Fonction pure : l'écriture
 *  appartient à l'appelant (App.jsx → `menueAnsichtSchreiben`). */
export function menueZuSchalten(ansicht, grp) {
  const a = menueAnsichtNorm(ansicht);
  const g = text(grp);
  if (!g) return a;
  const zu = a.zu.includes(g) ? a.zu.filter((x) => x !== g) : [...a.zu, g].sort();
  return { ...a, zu };
}

// ------------------------------------------------------------
//  ① LES COMPTEURS — UN SEUL CHIFFRE, UNE SEULE SOURCE.
// ------------------------------------------------------------

/** Le caractère que porte une pastille qui n'a RIEN mesuré. Il n'a pas de
 *  langue — l'infobulle, qui en a une, vient de l'écran. */
export const ZAEHLER_UNBEKANNT_ZEICHEN = "—";

/**
 * Le compteur d'une entrée de menu.
 * @param {string} ansicht  l'id de la vue (`gfcockpit`, `ln`, …)
 * @param {object} file     ce que rend `zaehlerFuerMenue(profil, welt)` : un
 *                          nombre par vue, ou `null` quand TOUTES les sources
 *                          de cette vue se sont tues.
 * @param {object} alt      les badges d'avant, par vue (nombres mesurés).
 * @returns {{zahl:number|null, quelle:"file"|"alt"|"keine", vollstaendig:boolean}}
 *
 * TROIS CAS, ET AUCUN NE MENT.
 *
 *  ① LA FILE A UN CHIFFRE → c'est le chiffre, et c'est le seul. Un badge
 *    d'avant qui dirait autre chose sur la même vue serait la seconde vérité
 *    que la règle ① interdit.
 *
 *  ② LA FILE DIT `null` (elle connaît la vue mais aucune de ses sources n'a
 *    répondu) → si un badge d'avant a VRAIMENT compté quelque chose, c'est lui
 *    qu'on montre, et `vollstaendig:false` dit que la file, elle, n'a rien lu.
 *    Jeter ce chiffre pour afficher « — » perdrait une mesure réelle ; le
 *    montrer sans dire qu'il est partiel ferait croire le module au calme.
 *
 *  ③ NI L'UNE NI L'AUTRE → `zahl:null`, `quelle:"keine"` : l'écran écrit
 *    « — », et jamais « 0 ». Un zéro qui signifie « pas compté » est un
 *    inconnu montré comme un fait (n°450).
 *
 * UNE VUE QUE LA FILE NE CONNAÎT PAS (aucune de ses quinze règles ne la vise)
 * n'est pas « non mesurée » : il n'y a simplement rien à y compter. Son badge
 * d'avant reste, inchangé, et `vollstaendig` vaut vrai.
 */
export function menueZaehler(ansicht, file, alt) {
  const v = text(ansicht);
  const f = file && typeof file === "object" ? file : {};
  const a = alt && typeof alt === "object" ? alt : {};
  const altZahl = Object.prototype.hasOwnProperty.call(a, v) && a[v] != null
    ? (Number(a[v]) || 0) : null;
  if (Object.prototype.hasOwnProperty.call(f, v)) {
    const n = f[v];
    if (n != null) return { zahl: Number(n) || 0, quelle: "file", vollstaendig: true };
    if (altZahl != null && altZahl > 0) return { zahl: altZahl, quelle: "alt", vollstaendig: false };
    return { zahl: null, quelle: "keine", vollstaendig: false };
  }
  if (altZahl != null) return { zahl: altZahl, quelle: "alt", vollstaendig: true };
  return { zahl: 0, quelle: "keine", vollstaendig: true };
}

/** Ce qui s'écrit dans la pastille, ou `null` quand il n'y a pas de pastille.
 *  `{zahl:null}` → « — » ; `{zahl:0}` → rien ; sinon le nombre. */
export function zaehlerAnzeige(z) {
  if (z == null) return null;
  const o = typeof z === "object" ? z : { zahl: z };
  // 01.10.2026 · Wortlaut 294 · Proprietaire, en production : « les notifications sur les menus
  // ne fonctionnent plus », toutes les pastilles. La barre ne lit pas les
  // sources de huit modules (Plan, Dokumente, Material…) ; leur « — » gris
  // restait donc allumé EN PERMANENCE sur ces menus et sur leurs groupes, et
  // noyait les vrais chiffres. Un signe qui ne s'éteint jamais n'avertit plus
  // de rien. L'inconnu ne se déguise pas pour autant en zéro : l'infobulle de
  // l'entrée garde « Nicht gemessen » (`zaehlerWort`), et l'écran propriétaire
  // reste celui où le compte est complet.
  if (o.zahl == null) return null;
  const n = Number(o.zahl) || 0;
  return n > 0 ? String(n) : null;
}

/** Le compteur d'un GROUPE : la somme de ce que ses entrées ont vraiment
 *  compté. `zahl:null` quand AUCUNE n'a de chiffre et qu'au moins une n'est
 *  pas mesurée — le groupe se tait sur ce qu'il ne sait pas plutôt que
 *  d'annoncer zéro. `vollstaendig:false` dès qu'une entrée manque à l'appel. */
export function gruppenZaehler(ansichten, file, alt) {
  let summe = 0, gezaehlt = 0, stumm = 0;
  for (const v of (ansichten || [])) {
    const z = menueZaehler(v, file, alt);
    if (!z.vollstaendig) stumm++;
    if (z.zahl == null) continue;
    if (z.zahl > 0) { summe += z.zahl; gezaehlt++; }
  }
  if (gezaehlt === 0 && stumm > 0) return { zahl: null, quelle: "keine", vollstaendig: false };
  return { zahl: summe, quelle: gezaehlt ? "file" : "keine", vollstaendig: stumm === 0 };
}

// ------------------------------------------------------------
//  ⑥ LES LIBELLÉS — UN OBJET, SANS PARENTHÈSE.
// ------------------------------------------------------------

/**
 * Sépare le nom de l'objet de son explication entre parenthèses.
 * « Lohn (automatisch) »              → { name:"Lohn", klammer:"automatisch" }
 * « Verlauf (wer hat was getan) »     → { name:"Verlauf", klammer:"wer hat was getan" }
 * « Auto ↔ Mitarbeiter »              → { name:"Auto ↔ Mitarbeiter", klammer:"" }
 *
 * RIEN N'EST JETÉ : ce que la parenthèse disait devient l'infobulle de
 * l'entrée et le sous-titre de l'écran. Un nom qui SERAIT vide sans sa
 * parenthèse la garde en entier — mieux vaut une parenthèse qu'un bouton sans
 * nom (« Material-QR » n'a rien à perdre, « (Demo) » tout seul, si.
 */
export function ohneKlammer(label) {
  const l = text(label);
  const m = l.match(/^(.*?)\s*\(([^()]*)\)\s*$/);
  if (!m) return { name: l, klammer: "" };
  const name = text(m[1]);
  const klammer = text(m[2]);
  if (!name) return { name: l, klammer: "" };
  return { name, klammer };
}

// ------------------------------------------------------------
//  ③ ⑤ L'USAGE MESURÉ — DOMAINE DU VERLAUF → ÉCRAN QUI LE PORTE.
//
//  UNE LIGNE PAR DOMAINE RÉELLEMENT ÉCRIT AU JOURNAL. Un domaine absent de
//  cette table ne compte pour personne : il vaut mieux qu'un groupe garde sa
//  place du code que de le monter sur une correspondance devinée. Les domaines
//  qui n'ont pas d'écran à eux (`system`, `notifications`, `lesequittung`,
//  `meldungen`) sont NOMMÉS ici avec `null` : leur absence est une décision,
//  pas un oubli.
// ------------------------------------------------------------
export const DOMAENE_ANSICHT = Object.freeze({
  plan: "plan",
  planung: "plan",
  bestaetigung: "unbest",
  durchfuehrung: "durchfuehrung",
  zeitbefund: "durchfuehrung",
  einsatzsteuerung: "plan",
  material: "material",
  fuhrpark: "fzliste",
  kraftstoff: "fuel",
  ln: "ln",
  lohn: "lohnauto",
  koordination: "koord",
  ziele: "ziele",
  entscheidung: "koord",
  entscheidung_vorschlag: "koord",
  berichte_lesen: "berichte",
  notation: "notation",
  projekte: "projekte",
  unterkunft: "unterkunft",
  fahrgemeinschaft: "fahrgemeinschaft",
  verwaltung: "dokumente",
  dateien: "datencenter",
  datencenter: "datencenter",
  antraege: "antr",
  abwesenheit: "abwesenheiten",
  nachrichten: "msgs",
  chat: "msgs",
  anschlaege: "msgs",
  statistik: "rentab",
  kosten: "kosten",
  dokumentation: "dokumentation",
  verlauf: "verlauf",
  sakra: "ln",
  // Sans écran propre — dits à voix haute, pour qu'on ne les cherche pas.
  system: null,
  notifications: null,
  meldungen: null,
  lesequittung: null,
});

/**
 * Combien d'ACTES chaque écran a-t-il portés, pour CE profil ?
 * @param {Array} eintraege  les lignes du Verlauf (`verlaufListe()`).
 * @param {string} profil    le `drole` dont on mesure l'usage.
 * @returns {{gemessen:boolean, jeAnsicht:Object}} `gemessen:false` quand le
 *   journal n'a rien à dire de ce profil — l'appelant garde alors l'ordre du
 *   code et ne prétend pas avoir mesuré.
 *
 * LE PROFIL SE LIT SUR LA LIGNE, PAS SUR LA SESSION. Une ligne porte `rolle`
 * (le profil qui a agi) ; les anciennes lignes, écrites avant que la rolle ne
 * soit inscrite partout, n'en portent pas — elles ne comptent pour personne
 * plutôt que pour tout le monde.
 */
export function nutzungJeAnsicht(eintraege, profil) {
  const p = text(profil);
  const jeAnsicht = {};
  let gezaehlt = 0;
  for (const e of (Array.isArray(eintraege) ? eintraege : [])) {
    if (!e || typeof e !== "object") continue;
    if (text(e.rolle) !== p) continue;
    if (!Object.prototype.hasOwnProperty.call(DOMAENE_ANSICHT, text(e.domaene))) continue;
    const v = DOMAENE_ANSICHT[text(e.domaene)];
    if (!v) continue;
    jeAnsicht[v] = (jeAnsicht[v] || 0) + 1;
    gezaehlt++;
  }
  return { gemessen: gezaehlt > 0, jeAnsicht };
}

/**
 * Les groupes, ordonnés par l'usage mesuré. Le NAV entre et ressort entier :
 * aucun groupe ne se perd, aucune entrée ne bouge à l'intérieur de son groupe.
 * @param {Array} nav        [[grp, [[id,label,ic],…]], …] déjà filtré par les droits.
 * @param {object} nutzung   ce que rend `nutzungJeAnsicht`.
 * @param {object} opt       { an:boolean } — la surcharge locale (règle ③).
 */
export function gruppenOrdnen(nav, nutzung, opt) {
  const liste = Array.isArray(nav) ? nav : [];
  const an = !opt || opt.an !== false;
  const n = nutzung && typeof nutzung === "object" ? nutzung : { gemessen: false, jeAnsicht: {} };
  const je = n.jeAnsicht || {};
  const gewicht = (g) => (g[1] || []).reduce((s, it) => s + (je[it[0]] || 0), 0);
  // Tri STABLE : à poids égal, l'ordre du code décide. Un tri instable ferait
  // danser le menu d'un rendu à l'autre sans qu'aucun usage ait changé.
  const ordnen = (l) => (!an || !n.gemessen) ? l.slice() : l
    .map((g, i) => ({ g, i, w: gewicht(g) }))
    .sort((a, b) => (b.w - a.w) || (a.i - b.i))
    .map((x) => x.g);
  // Hotfix 06.12 (clé ui:zwilling_menue_oben_1206) : AN, le groupe du module reste en tête après le tri ; la barre du bas
  //  (mobbarAnsichten) garde le menu d'hier, porté par une propriété NON énumérable. AUS : le tri d'hier, rien d'attaché.
  // Hotfix 14.12 (clé nav:ordnung_premium_1214) : AN, la barre garde L'ORDRE DE LA MAISON voulu par la propriétaire (Cockpit
  //  en tête, sections de pilotage) — le tri par l'usage ne déplace plus les sections, et le Zwilling n'est plus tiré en
  //  tête (il a sa section). La barre du bas (mobbarAnsichten) garde son choix d'hier : elle lit le menu d'avant le
  //  rangement, par le chemin d'hier (usage compris). AUS (ou menu non rangé) : la suite d'hier, à l'identique.
  const vorOrdnung = navVorOrdnung(liste);
  if (vorOrdnung) {
    const aus = [...liste.filter((g) => g && g[0] === COCKPIT_GRUPPE), ...liste.filter((g) => !(g && g[0] === COCKPIT_GRUPPE))];
    const alt = zwillingNavGestern(vorOrdnung);
    Object.defineProperty(aus, MOBBAR_NAV, { value: alt ? ordnen(alt) : ordnen(vorOrdnung), enumerable: false });
    return aus;
  }
  const gestern = zwillingNavGestern(liste);
  if (!gestern) return ordnen(liste);
  const aus = zwillingGruppeNachOben(ordnen(liste));
  Object.defineProperty(aus, MOBBAR_NAV, { value: ordnen(gestern), enumerable: false });
  return aus;
}

/**
 * ⑤ LA BARRE MOBILE : quatre entrées, choisies par l'usage, plus « Mehr ».
 * @param {Array}  nav      le NAV déjà filtré par les droits (et déjà ordonné).
 * @param {object} nutzung  ce que rend `nutzungJeAnsicht`.
 * @param {object} opt      { aktuell, anzahl = 4 }
 * @returns {Array} [[id,label,ic], …] — au plus `anzahl` entrées.
 *
 * LA VUE OUVERTE EN FAIT TOUJOURS PARTIE. Sans cette règle, la barre
 * s'annoncerait sur « Mehr » pendant qu'un tout autre écran est affiché :
 * c'est le faux vert du pictogramme, en bas de l'écran.
 *
 * SANS MESURE, LES QUATRE PREMIÈRES DU MENU. Ce n'est pas un chiffre inventé :
 * c'est l'ordre que le profil a déjà, celui de `NAVG`.
 */
export function mobbarAnsichten(nav, nutzung, opt) {
  const o = opt && typeof opt === "object" ? opt : {};
  const anzahl = Math.max(1, Number(o.anzahl) || 4);
  const aktuell = text(o.aktuell);
  const alle = [];
  // Hotfix 06.12 : sous la clé ui:zwilling_menue_oben_1206, la barre du bas lit le menu d'hier (gruppenOrdnen) ; AUS : absent.
  const quelle = Array.isArray(nav) && Array.isArray(nav[MOBBAR_NAV]) ? nav[MOBBAR_NAV] : nav;
  for (const [, items] of (Array.isArray(quelle) ? quelle : [])) for (const it of (items || [])) alle.push(it);
  if (!alle.length) return [];
  const n = nutzung && typeof nutzung === "object" ? nutzung : { gemessen: false, jeAnsicht: {} };
  const je = (n.gemessen && n.jeAnsicht) || {};
  // S075-2 — UN MEME ECRAN DANS DEUX GROUPES PRENAIT SON RANG LE PLUS BAS.
  // `new Map(...)` garde la DERNIERE occurrence : a usage egal, une vue
  // presente deux fois se classait d'apres sa position la plus lointaine. Le
  // rang est celui de sa PREMIERE place, celle que l'oeil trouve.
  const rang = new Map();
  alle.forEach((it, i) => { if (!rang.has(it[0])) rang.set(it[0], i); });
  const sortiert = n.gemessen
    ? alle.slice().sort((a, b) => ((je[b[0]] || 0) - (je[a[0]] || 0)) || (rang.get(a[0]) - rang.get(b[0])))
    : alle.slice();
  const aus = [];
  const nimm = (it) => { if (it && !aus.some((x) => x[0] === it[0])) aus.push(it); };
  if (aktuell) nimm(alle.find((it) => it[0] === aktuell) || (quelle !== nav && Array.isArray(nav) ? nav.flatMap((g) => g[1] || []).find((it) => it[0] === aktuell) : null));   // nav:zwilling_modul_1224 : un écran qui n'est qu'un onglet se montre quand il est ouvert
  for (const it of sortiert) { if (aus.length >= anzahl) break; nimm(it); }
  return mitMitte(aus.slice(0, anzahl), alle, text(o.mitte), anzahl);   // nav:mitte_je_profil_1223 : sans `mitte`, la barre d'hier
}
