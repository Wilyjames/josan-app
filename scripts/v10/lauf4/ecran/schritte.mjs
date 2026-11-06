// ============================================================
//  LAUF 4 · K9 · LES PAS D'UN GESTE, EN DONNÉES (Wortlaut 540).
//
//  Un geste dit sa porte, ses valeurs et ce qu'il faut relire (geste-schema.mjs).
//  Pour que l'exécuteur générique le joue sans recette sur mesure, la recette
//  d'écran du geste porte ses pas dans `rezept.schritte` (ou
//  `eingabe.schritte`), et l'écran de départ dans `rezept.schirm` :
//
//    { geh: "<écran>" }                     aller à un écran (adresse de l'app)
//    { klick: "<ancre>", nav: true }        clic de navigation (onglet, volet) : joué aussi à blanc
//    { klick: "<ancre>" }                   clic qui agit : jamais joué à blanc
//    { doppelklick: "<ancre>" }             le vrai double clic (contrôle DOUBLE CLICK)
//    { fuelle: "<ancre>", wert: "…" }       un champ (puis il quitte le champ : les onBlur écrivent)
//    { waehle: "<ancre>", text: "…" }       une liste (JosanWahl ou native) ; ou rang: n, ou wert: "…" (data-wert)
//    { taste: "Enter" }                     une touche
//    { bestaetige: true }                   la boîte de question de l'app (.frage-box) : tape le mot demandé, valide
//    { warte: "<ancre>", zustand?: "…" }    attendre une ancre (joué aussi à blanc)
//    { lies: "<ancre>", wert?, zustand? }   une relecture en cours de geste (à blanc : présence seule)
//    { miss: "<ancre>", als?, attr?, soll?, plus? }
//                                           une MESURE, lecture seule (jouée aussi à blanc) : le nombre
//                                           d'éléments visibles de l'ancre, ou, avec `attr`, la plus grande
//                                           valeur numérique de cet attribut parmi eux. `als` la retient
//                                           sous un nom, que les pas suivants citent « ${mess.<nom>} » (ou
//                                           « $mess.<nom> » entier) ; `soll` (+ `plus`) l'exige, et la mesure
//                                           est alors attendue jusqu'au délai. C'est ce qui lie un geste à
//                                           LA ligne qu'il vient d'ajouter (rz-el-schicht) au lieu de la
//                                           première ligne qui ressemble.
//
//  Tout pas peut porter une CONDITION, lue dans la page juste avant lui
//  (lecture seule, donc jouée aussi à blanc) :
//    { …, wenn: "<ancre>" }                 le pas ne se joue que si l'ancre montre un élément visible
//    { …, wennNicht: "<ancre>" }            le pas ne se joue que si elle n'en montre aucun
//  C'est ce qui permet « ouvre le Kasten de ce chantier s'il existe, sinon
//  crée-le » (rz-el-schicht) sans recette sur mesure. Un pas sauté est écrit
//  au journal du geste, jamais tu.
//
//  Une valeur « $eingabe.<chemin> » se lit dans `eingabe` du geste : la
//  valeur est écrite une fois, dans le geste, et le banc lit la même.
//
//  Ce module est pur : il vérifie les pas, résout les valeurs, et dit ce que
//  le jeu à blanc a le droit de toucher. Le jeu lui-même est dans spielen.mjs.
// ============================================================
import { blinderBefehl } from "./befehle.mjs";

export const SCHRITT_ARTEN = Object.freeze(["geh", "klick", "doppelklick", "fuelle", "waehle", "lade", "zeichne", "taste", "bestaetige", "warte", "lies", "miss"]);

// ------------------------------------------------------------
//  LES MESURES D'UN GESTE (`miss`, 05.11.2026)
// ------------------------------------------------------------
// « ${mess.nom} » interpolé, ou « $mess.nom » pour la chaîne entière. Un nom
// simple, sans chemin : une mesure est un nombre, pas un objet.
const MESS_NAME = /^[A-Za-z_][A-Za-z0-9_]*$/;
const MESS_INTERPOL_ALLE = /\$\{mess\.([A-Za-z_][A-Za-z0-9_]*)\}/g;
const MESS_GANZ = /^\$mess\.([A-Za-z_][A-Za-z0-9_]*)$/;
/** Les champs d'un pas où une mesure peut être citée. */
const MESS_FELDER = ["wert", "text", "zustand", "wenn", "wennNicht", "soll"];

/** Les noms de mesure qu'une valeur cite (les deux formes). PURE. */
export function messPfade(v) {
  if (typeof v !== "string") return [];
  const g = MESS_GANZ.exec(v);
  if (g) return [g[1]];
  return [...v.matchAll(MESS_INTERPOL_ALLE)].map((m) => m[1]);
}

function messWert(v, mess) {
  if (typeof v !== "string") return v;
  const g = MESS_GANZ.exec(v);
  const lies = (n, ganz) => {
    if (!mess || !Object.prototype.hasOwnProperty.call(mess, n) || mess[n] === null || mess[n] === undefined) throw new Error(`mesure introuvable : ${ganz}`);
    return mess[n];
  };
  if (g) return lies(g[1], v);
  return v.replace(MESS_INTERPOL_ALLE, (_, n) => String(lies(n, `\${mess.${n}}`)));
}

/**
 * Un pas, ses mesures citées remplacées par les valeurs mesurées plus tôt
 * dans le MÊME geste. Une mesure citée et absente LÈVE (le joueur en fait
 * un rouge nommé) : une ancre à trou viserait une autre ligne, ou aucune.
 * PURE.
 */
export function messEinsetzen(s, mess) {
  const art = artVon(s);
  const out = { ...s };
  if (art && typeof s[art] === "string") out[art] = messWert(s[art], mess);
  for (const k of MESS_FELDER) if (out[k] !== undefined) out[k] = messWert(out[k], mess);
  return out;
}

/** La valeur que `miss` exige, ou null s'il n'exige rien (pas déjà résolu). PURE. */
export function messSoll(s) {
  if (!s || s.soll === undefined) return null;
  const n = Number(s.soll) + (s.plus === undefined ? 0 : Number(s.plus));
  return Number.isFinite(n) ? n : NaN;
}

/** Les deux clefs de condition d'un pas (voir l'en-tête). */
export const BEDINGUNGEN = Object.freeze(["wenn", "wennNicht"]);

/** La condition d'un pas : { anker, da } (da = true : l'ancre doit être visible), ou null. PURE. */
export function bedingungVon(s) {
  if (!s || typeof s !== "object") return null;
  if (typeof s.wenn === "string" && s.wenn.trim()) return { anker: s.wenn, da: true };
  if (typeof s.wennNicht === "string" && s.wennNicht.trim()) return { anker: s.wennNicht, da: false };
  return null;
}

const artVon = (s) => SCHRITT_ARTEN.find((a) => s && Object.prototype.hasOwnProperty.call(s, a)) || null;
export { artVon as schrittArt };

/** Un pas est un objet dont UNE clef nomme sa sorte (`{ klick: "…" }`). */
const istSchritt = (x) => !!x && typeof x === "object" && !Array.isArray(x) && !!artVon(x);

/** Les pas d'un geste, ou null s'il n'en porte pas.
 *
 *  12.10.2026, K7 — `eingabe` EST LA SAISIE DE LA PORTE, et une porte a le
 *  droit d'avoir un champ qui s'appelle `schritte`. Mesure : la fiche de
 *  `kettenRepository.freigeben` passe `schritte: ["bestaetigung_anfordern"]`
 *  — les étapes d'une chaîne, un mot du métier. Le juge y lisait les pas
 *  d'écran du geste et reprochait « pas 0 : sorte inconnue (0,1,2,…) », une
 *  phrase qui n'apprend rien et que le lot ne peut pas corriger sans fausser
 *  la saisie de la porte. `eingabe.schritte` ne vaut donc des pas que si
 *  CHAQUE entrée est un pas ; sinon c'est une valeur du métier, et le geste
 *  est simplement sans pas. `rezept.schritte` passe toujours en premier. */
export function schritteVon(g) {
  const eigen = g && g.rezept && Array.isArray(g.rezept.schritte) && g.rezept.schritte.length ? g.rezept.schritte : null;
  if (eigen) return eigen;
  const aus = g && g.eingabe && Array.isArray(g.eingabe.schritte) ? g.eingabe.schritte : null;
  return aus && aus.length && aus.every(istSchritt) ? aus : null;
}

/**
 * Les pas d'un geste, valeurs résolues : « $eingabe.<chemin> » se lit dans
 * `eingabe`, dans l'ANCRE comme dans la valeur. C'est ce qui permet à un
 * gabarit de famille de dire « clique l'ancre que le geste nomme »
 * (`{ "klick": "$eingabe.antwortAnker" }`) sans que le gabarit connaisse les
 * trois réponses possibles d'une Schicht.
 */
export function schritteAufloesen(schritte, eingabe) {
  return (schritte || []).map((s) => {
    const art = artVon(s);
    const out = { ...s };
    if (art && typeof s[art] === "string") out[art] = wertAufloesen(s[art], eingabe);
    // `zustand` se résout comme le reste depuis le 12.10 au soir : le même
    // gabarit sert alors au retrait (case cochée avant le clic) et à la rendue
    // (décochée), avec `{ "lies": "$eingabe.zelle", "zustand": "$eingabe.vorher" }`.
    for (const k of ["wert", "text", "zustand", "name", "typ", "soll", ...BEDINGUNGEN]) if (out[k] !== undefined) out[k] = wertAufloesen(out[k], eingabe);
    return out;
  });
}

/**
 * Les pas à jouer : les siens d'abord, le gabarit de sa famille ensuite
 * (rezepte.mjs). Rend { schritte, schirm, quelle, fehlt } ou null.
 * `fehlt` non vide : le gabarit est le bon, le geste ne porte pas tout ce
 * qu'il exige ; l'appelant refuse, il ne joue pas à moitié.
 */
export function schritteFuer(g, katalog = null, suche = null) {
  const eigene = schritteVon(g);
  if (eigene) return { schritte: eigene, schirm: (g.rezept && g.rezept.schirm) || null, quelle: "geste", fehlt: [] };
  const treffer = (suche || (() => null))(g, katalog);
  if (!treffer) return null;
  return {
    schritte: treffer.rezept.schritte,
    schirm: (g.rezept && g.rezept.schirm) || treffer.rezept.schirm || null,
    quelle: treffer.quelle, fehlt: treffer.fehlt,
  };
}

/** Les fautes des pas (vide = jouables). */
export function pruefeSchritte(schritte, eingabe = undefined) {
  const f = [];
  const gemessen = new Set();
  (schritte || []).forEach((s, i) => {
    const art = artVon(s);
    if (!art) { f.push(`pas ${i} : sorte inconnue (${Object.keys(s || {}).join(",") || "vide"})`); return; }
    // LES CHEMINS CITÉS, quand on nous donne `eingabe` : un `${eingabe.x}` qui
    // ne se lit pas ne devient jamais du vide, et la faute se dit AVANT le
    // premier clic plutôt qu'en levant au milieu du geste.
    if (eingabe !== undefined) {
      for (const k of [art, "wert", "text", "zustand", "name", "typ", "soll", ...BEDINGUNGEN]) {
        if (!zitiertePfade(s[k]).length) continue;
        // ON RÉSOUT LA VALEUR TELLE QU'ELLE EST ÉCRITE, et non une forme
        // reconstruite : c'est exactement ce que le joueur fera, donc le juge
        // ne peut plus dire vert là où le jeu lèvera. Les deux formes passent
        // par ici, celle-ci et l'accoladée.
        try { wertAufloesen(s[k], eingabe); }
        catch (e) { f.push(`pas ${i} : ${k} cite ${String(e.message).replace(/^valeur introuvable : /, "")}, que le geste ne porte pas`); }
      }
    }
    if (["klick", "doppelklick", "fuelle", "waehle", "lade", "zeichne", "warte", "lies", "miss"].includes(art) && !String(s[art] || "").trim()) f.push(`pas ${i} : ${art} sans ancre`);
    // LES MESURES : une mesure citée doit avoir été prise PLUS TÔT dans le
    // geste, sinon l'ancre partirait avec un trou.
    for (const k of [art, ...MESS_FELDER]) {
      for (const n of messPfade(s[k])) if (!gemessen.has(n)) f.push(`pas ${i} : ${k} cite \${mess.${n}}, qu'aucun pas miss antérieur ne mesure`);
    }
    if (art === "miss") {
      if (s.als !== undefined && !(typeof s.als === "string" && MESS_NAME.test(s.als))) f.push(`pas ${i} : miss, als n'est pas un nom simple`);
      if (s.als === undefined && s.soll === undefined) f.push(`pas ${i} : miss sans als ni soll (une mesure que personne ne lit)`);
      if (s.attr !== undefined && !(typeof s.attr === "string" && /^[a-z][a-z0-9-]*$/.test(s.attr))) f.push(`pas ${i} : miss, attr n'est pas un nom d'attribut`);
      if (s.plus !== undefined && !Number.isInteger(s.plus)) f.push(`pas ${i} : miss, plus n'est pas un entier`);
      if (s.plus !== undefined && s.soll === undefined) f.push(`pas ${i} : miss, plus sans soll`);
      if (s.soll !== undefined && !(typeof s.soll === "number" || (typeof s.soll === "string" && (messPfade(s.soll).length || Number.isFinite(Number(s.soll)))))) f.push(`pas ${i} : miss, soll n'est ni un nombre ni une mesure`);
      if (typeof s.als === "string" && MESS_NAME.test(s.als)) gemessen.add(s.als);
    }
    if (art === "lade" && !String(s.name || "").trim()) f.push(`pas ${i} : lade sans name (le nom du fichier déposé)`);
    if (art === "fuelle" && s.wert === undefined) f.push(`pas ${i} : fuelle sans wert`);
    if (art === "waehle" && s.text === undefined && s.rang === undefined && s.wert === undefined) f.push(`pas ${i} : waehle sans text, rang ni wert`);
    if (art === "geh" && !s.geh) f.push(`pas ${i} : geh sans écran`);
    for (const k of BEDINGUNGEN) if (s[k] !== undefined && (typeof s[k] !== "string" || !s[k].trim())) f.push(`pas ${i} : ${k} sans ancre`);
    if (s.wenn !== undefined && s.wennNicht !== undefined) f.push(`pas ${i} : wenn et wennNicht à la fois`);
    if (art === "geh" && bedingungVon(s)) f.push(`pas ${i} : un geh ne porte pas de condition`);
  });
  return f;
}

/** Un pas qui agit sur l'app (et ne se joue donc jamais à blanc). */
export function schreibt(s) {
  const art = artVon(s);
  // UNE COMMANDE SANS QUESTION ÉCRIT, MÊME MARQUÉE `nav`. C'est l'app qui dit
  // ce qu'un clic fait (`braucht` nul : `onBefehl` au premier clic,
  // befehle.mjs), pas l'étiquette du pas. Sans cette ligne, un `nav: true`
  // posé par mégarde ferait écrire le jeu à blanc, qui ne doit RIEN toucher.
  // Le juge nomme la même faute du côté du Drehbuch (pruefen.mjs) : ici on
  // protège la base, là-bas on fait corriger le geste.
  if ((art === "klick" || art === "doppelklick") && blinderBefehl(s[art])) return true;
  if (art === "klick") return !s.nav;
  return ["doppelklick", "fuelle", "waehle", "lade", "zeichne", "taste", "bestaetige"].includes(art);
}

/**
 * LES PAS QUI JOUENT UNE COMMANDE SANS QUESTION. L'app déclare que `braucht`
 * nul écrit au premier clic, sans champ ni « Bestätigen » (befehle.mjs) : un
 * tel pas est un GESTE, jamais un constat, et le geste qui le porte doit
 * nommer sa porte. Calculé depuis la table de l'app, pas appris par cœur.
 * `nav` EST GARDÉ, et c'est le cas le plus grave : `schreibt` tient un clic
 * marqué `nav` pour une navigation, donc le JEU À BLANC le joue. Un `nav`
 * sur une commande sans question ferait écrire une répétition qui ne doit
 * rien toucher. Le pas est rendu avec son `nav`, et le juge le nomme à part.
 * Rend [{ i, art, anker, nav, befehl }]. PURE.
 */
export function blindeSchritte(schritte) {
  const treffer = [];
  (schritte || []).forEach((s, i) => {
    const art = artVon(s);
    if (art !== "klick" && art !== "doppelklick") return;
    const b = blinderBefehl(s[art]);
    if (b) treffer.push({ i, art, anker: String(s[art]), nav: !!s.nav, befehl: b });
  });
  return treffer;
}

/** « $eingabe.a.b » → la valeur dans `eingabe` ; toute autre valeur telle quelle. */
// « ${eingabe.chemin} » : la forme interpolée, à l'intérieur d'une chaîne. Deux
// constantes, parce que `test` veut une expression sans drapeau global (sinon
// elle garde un `lastIndex` entre deux appels) et `matchAll` en exige un.
const INTERPOL = /\$\{eingabe\.([A-Za-z0-9_$.]+)\}/;
const INTERPOL_ALLE = /\$\{eingabe\.([A-Za-z0-9_$.]+)\}/g;

/** Un chemin « a.b.c » lu dans `eingabe`, ou la faute nommée. */
function pfadLesen(pfad, eingabe, ganz) {
  let x = eingabe;
  for (const k of String(pfad).split(".")) {
    if (x == null || !(k in Object(x))) throw new Error(`valeur introuvable : ${ganz}`);
    x = x[k];
  }
  return x;
}

/**
 * Les chemins qu'une valeur CITE, dans l'ordre, et pour LES DEUX FORMES.
 *
 * DÉFAUT MESURÉ PAR CET LE 13.10, et c'était le pire genre : cette fonction
 * ne connaissait que la forme accoladée `${eingabe.x}`. La forme ENTIÈRE
 * `$eingabe.x`, que `wertAufloesen` résout vingt lignes plus bas dans ce même
 * fichier, n'était donc citée par personne. Conséquence : `pruefeSchritte` et
 * `fehlendeWerte` (rezepte.mjs) prenaient la présence d'une forme qu'ils ne
 * connaissaient pas pour l'absence de problème, et un geste dont la variante
 * ne porte pas la clef était compté JOUABLE puis levait « valeur introuvable »
 * au jeu. Un faux vert est pire qu'un rouge : personne ne va vérifier un vert.
 *
 * Le périmètre, et non la ligne : les deux appelants de cette fonction
 * (`pruefeSchritte` ici, `fehlendeWerte` dans rezepte.mjs) sont réparés par
 * cette seule définition, parce que tous deux passaient par elle.
 */
export const zitiertePfade = (v) => {
  if (typeof v !== "string") return [];
  if (v.startsWith("$eingabe.") && !INTERPOL.test(v)) return [v.slice("$eingabe.".length)];
  return [...v.matchAll(INTERPOL_ALLE)].map((m) => m[1]);
};

/**
 * Une valeur du DSL, résolue dans `eingabe`. DEUX FORMES, et la seconde a été
 * ajoutée le 12.10 au soir sur la mesure de CET (15 portes sondées, 13
 * bloquées par la STRUCTURE et non par les ancres) :
 *
 *   « $eingabe.chemin »                   la chaîne ENTIÈRE vaut la valeur, et
 *                                         la valeur garde son type (un nombre
 *                                         reste un nombre) ;
 *   « …${eingabe.chemin}… »               INTERPOLÉE dans la chaîne, parce que
 *                                         les lignes d'une liste se visent par
 *                                         un sélecteur composé :
 *                                         `[data-anker="woerterbuch-vorschlag"][data-id="${eingabe.id}"]`
 *                                         (WoerterbuchSchirm.jsx:56-64),
 *                                         `mlv-storno-${eingabe.id}`
 *                                         (MaterialLageVerbrauch.jsx:421-437).
 *
 * Un chemin cité qui n'existe pas ne devient JAMAIS du vide : la faute est
 * nommée, et `pruefeSchritte` la rend sans jouer (une ancre à trou cliquerait
 * la mauvaise ligne, ou rien, et appellerait ça un vert).
 */
export function wertAufloesen(v, eingabe) {
  if (typeof v !== "string") return v;
  if (v.startsWith("$eingabe.") && !INTERPOL.test(v)) return pfadLesen(v.slice("$eingabe.".length), eingabe, v);
  if (!INTERPOL.test(v)) return v;
  return v.replace(INTERPOL_ALLE, (_, pfad) => {
    const x = pfadLesen(pfad, eingabe, `\${eingabe.${pfad}}`);
    if (x === null || x === undefined) throw new Error(`valeur introuvable : \${eingabe.${pfad}}`);
    return String(x);
  });
}

/** L'ancre de l'action, dans une liste de pas : celle du DERNIER pas qui agit. */
function ankerAusSchritten(s) {
  for (let i = (s || []).length - 1; i >= 0; i--) {
    const x = s[i];
    if (schreibt(x) && x[artVon(x)] && typeof x[artVon(x)] === "string") return x[artVon(x)];
  }
  return null;
}

/**
 * L'ancre de l'action d'un geste : celle du dernier pas qui agit, sinon la
 * première de `rezept.anker`, SINON CELLE DU GABARIT DE SA FAMILLE ou de sa
 * porte (`ecran/rezepte/`, apparié par `rezepte.mjs`).
 *
 * Le dernier chemin a été ajouté le 12.10 au soir, à la demande de la phase F.
 * Il n'ajoute aucune devinette : un gabarit qui déclare une porte dans son
 * champ `toren` DIT que ses pas la jouent, et `rezeptFuerGeste` refuse déjà
 * d'apparier quand deux gabarits se disputent une porte. Un essai interdit
 * engendré hérite donc de l'ancre du gabarit, au lieu de rester « sans ancre
 * d'action » parce que le générateur ne la lui a pas recopiée.
 *
 * `katalog` et `suche` sont injectés pour que la fonction reste pure : sans
 * eux, elle se comporte comme avant.
 */
/**
 * L'ANCRE QUI OFFRE L'ACTION — le PREMIER pas qui clique — par opposition à
 * l'ancre qui ÉCRIT, que rend `aktionsAnker` (le DERNIER pas qui écrit).
 *
 * POURQUOI LES DEUX NE PEUVENT PAS ÊTRE LA MÊME (relevé de CET du 15.10.2026,
 * remesuré ici) : l'idiome `[{klick: "X"}, {fuelle: ".frage-box .frage-voll"}]`
 * porte NEUF gabarits du catalogue, et pour eux l'ancre d'écriture est le CHAMP
 * D'UNE BOÎTE DE QUESTION. Un essai interdit qui cherche ce champ sur l'écran
 * sans ouvrir la boîte ne le trouve pas, et « l'action est absente pour ce
 * profil » devient un refus PROUVÉ : le refus passe parce qu'une boîte est
 * fermée, pas parce que la porte refuse.
 *
 * CET a vérifié les deux issues côté catalogue et les deux sont fausses : si
 * l'ancre d'action est le CHAMP, c'est un vert pour rien ; si c'est le BOUTON,
 * le clic ouvre la question, aucun refus ne s'affiche, et c'est un FAIL classe
 * B. Le défaut n'est donc pas dans la forme du gabarit : il est dans un
 * instrument qui demande UNE ancre pour DEUX questions différentes.
 *   · « l'écran OFFRE-t-il l'action ? »  se juge sur le bouton → cette
 *     fonction ;
 *   · « l'écriture a-t-elle été refusée ? » se joue par TOUTE la recette, la
 *     boîte répondue comprise (`seite.mjs:842` : une question ouverte se
 *     RÉPOND par `bestaetige`, elle ne se ferme pas).
 */
export function angebotsAnker(schritte) {
  for (const x of schritte || []) {
    const art = artVon(x);
    if ((art === "klick" || art === "doppelklick") && typeof x[art] === "string") return x[art];
  }
  return null;
}

export function aktionsAnker(g, katalog = null, suche = null) {
  const roh = ankerAusSchritten(schritteVon(g))
    || ((g && g.rezept && Array.isArray(g.rezept.anker) && g.rezept.anker[0]) || null)
    || (() => {
      const treffer = katalog && suche ? suche(g, katalog) : null;
      if (!treffer || !treffer.rezept) return null;
      return ankerAusSchritten(treffer.rezept.schritte)
        || (Array.isArray(treffer.rezept.anker) && treffer.rezept.anker[0]) || null;
    })();
  if (!roh) return null;
  // RÉSOLUE, pas rendue telle quelle : l'essai interdit vise cette ancre
  // directement (`verbotSpielen`), sans passer par `schritteAufloesen`, donc
  // un `${eingabe.id}` non résolu ferait chercher un littéral dans la page.
  // Un chemin cité qui manque LÈVE : l'appelant le nomme, il ne clique pas à
  // côté (`wertAufloesen` dit lequel).
  return wertAufloesen(roh, (g && g.eingabe) || {});
}

/**
 * Le contrôle DOUBLE CLICK se joue dans le passage du geste : le dernier clic
 * qui agit devient un vrai double clic (concept §5). Rend de nouveaux pas.
 */
export function mitDoppelklick(schritte) {
  const s = (schritte || []).map((x) => ({ ...x }));
  for (let i = s.length - 1; i >= 0; i--) {
    if (artVon(s[i]) !== "klick" || s[i].nav) continue;
    // UNE BOÎTE DE QUESTION CHANGE LE SENS DE « DEUX FOIS ». Quand une
    // confirmation suit ce clic, un vrai double clic enverrait son second clic
    // sur le voile de la boîte, et ce voile l'ANNULE (`.modal-bg` rend
    // `onAbbrechen` quand la cible est lui-même, `Bestaetigen.jsx:76-77`) : le
    // geste se terminerait par une annulation, et on appellerait ça un double
    // clic joué. Le « deux fois » se joue donc en REJOUANT le clic et sa
    // confirmation, ce qui est d'ailleurs ce que le contrôle veut savoir : une
    // seconde demande, confirmée, double-t-elle le fait ?
    const danach = s.slice(i + 1);
    if (danach.some((x) => artVon(x) === "bestaetige")) return [...s, ...s.slice(i).map((x) => ({ ...x }))];
    s[i] = { doppelklick: s[i].klick };
    return s;
  }
  return s;
}

/**
 * Les ancres que le jeu à blanc peut vérifier : celles des pas joués avant
 * le premier pas qui agit, et l'ancre de ce pas-là (l'action doit être
 * offerte). Ce qui vient après dépend du clic : « ungeprüft ».
 */
export function trockenAnker(schritte) {
  const geprueft = [], ungeprueft = [];
  let nachAktion = false;
  for (const s of schritte || []) {
    const art = artVon(s);
    const a = typeof s[art] === "string" && art !== "geh" && art !== "taste" ? s[art] : null;
    if (nachAktion) { if (a) ungeprueft.push(a); continue; }
    if (a) geprueft.push(a);
    if (schreibt(s)) nachAktion = true;
  }
  return { geprueft: [...new Set(geprueft)], ungeprueft: [...new Set(ungeprueft)] };
}

/**
 * LES ANCRES SEULES, POUR LE JEU À BLANC. 343 gestes convertis nomment leur
 * famille de recette et leurs ancres (« rezept »: { familie, anker }) sans
 * dire leurs pas : la prose du Drehbuch v3 jouait « la fonction PAR SON
 * ANCRE ». Un clic ne s'en déduit pas sans risque — l'ancre peut être une
 * ligne, une carte, une bande, et un clic au hasard ÉCRIRAIT dans le monde du
 * test. Mais un jeu à blanc ne clique rien : il peut donc traverser ces
 * gestes et vérifier que chaque ancre nommée est là, ce qui est justement la
 * porte de sortie de la phase D (« zéro ancre manquante »). On rend donc des
 * pas d'ATTENTE, jamais un pas qui agit, et le BEWEIS dit « ancres seules ».
 */
export function trockenSchritte(g) {
  if (schritteVon(g)) return null;
  const anker = [...new Set([...((g && g.rezept && g.rezept.anker) || []), ...((g && g.anker) || [])].filter((a) => typeof a === "string" && a.trim()))];
  return anker.length ? anker.map((a) => ({ warte: a })) : null;
}

/**
 * « Ce geste ne se joue qu'à blanc » : il a une porte, il n'a pas de pas
 * (ni propres, ni par sa famille), et il nomme au moins une ancre. Le juge
 * compte ces gestes PAR LES FAITS, et non en reconnaissant le texte d'un
 * refus : le refus peut se reformuler sans fausser un compte. PURE.
 */
export function nurTrockenSpielbar(g, katalog = null, suche = null) {
  if (!g || g.tor === null || g.tor === undefined) return false;
  if (g.erwartet && g.erwartet.ergebnis === "refus") return false;
  if (schritteFuer(g, katalog, suche)) return false;
  return !!trockenSchritte(g);
}

/**
 * CE QU'UN GESTE FAIT D'UNE COMMANDE SANS QUESTION, en deux comptes séparés,
 * parce qu'ils ne se corrigent pas de la même façon :
 *   · `gespielt` : les pas qui la cliquent pour de bon. Le geste doit nommer
 *     sa porte, et le juge le lui dit (pruefen.mjs) ;
 *   · `versucht` : l'essai interdit qui la VISE. Celui-là est légitime, c'est
 *     tout le sujet de l'essai, mais il se déclare : si l'app laisse passer,
 *     le clic écrit SANS confirmation à annuler, et l'app ne grise le bouton
 *     que pour une commande sans question (`gesperrt = !offenbar && !!grund`,
 *     AufgabePanel.jsx:249). Le BEWEIS le dit au lieu de le taire.
 * PURE.
 */
export function blindeLast(g, katalog = null, suche = null) {
  const gefunden = schritteFuer(g, katalog, suche);
  const schritte = gefunden && !gefunden.fehlt.length ? gefunden.schritte : schritteVon(g);
  const gespielt = blindeSchritte(schritte || []);
  let versucht = null;
  if (g && g.erwartet && g.erwartet.ergebnis === "refus") {
    let anker = null;
    try { anker = aktionsAnker(g, katalog, suche); } catch { anker = null; }
    const b = blinderBefehl(anker);
    if (b) versucht = { anker: String(anker), befehl: b };
  }
  return { gespielt, versucht };
}

/**
 * Avant le premier clic, les ancres du geste sont confrontées au balisage
 * que le banc a rendu pour le même écran, le même rôle et le même jour
 * (concept §4.2, premier changement de méthode). `bancAnker` est la table
 * { "<tag>|<profil>|<écran>": [ancres] } écrite par le joueur du banc
 * (lot K2) ; sans elle, rien n'est confronté et le BEWEIS le dit.
 */
export function ankerGegenBanc(g, schirm, anker, bancAnker) {
  if (!bancAnker) return { geprueft: false, fehlend: [] };
  const clef = `${g.tag}|${g.akteur && g.akteur.profil}|${schirm}`;
  const bekannt = bancAnker[clef];
  if (!Array.isArray(bekannt)) return { geprueft: false, fehlend: [], grund: `le banc n'a pas rendu ${clef}` };
  const set = new Set(bekannt);
  return { geprueft: true, fehlend: anker.filter((a) => !set.has(a)) };
}

/** L'ancre qui écrit, dans des pas déjà résolus (le dernier pas qui agit). */
export function schreibAnker(schritte) { return ankerAusSchritten(schritte); }

/** L'index du dernier pas qui écrit, ou -1. */
export function letzterSchreibIndex(schritte) {
  for (let i = (schritte || []).length - 1; i >= 0; i--) if (schreibt(schritte[i])) return i;
  return -1;
}

const LUECKE = "\u0000L\u0000";

/**
 * LA FAMILLE D'UN SÉLECTEUR À TROU (journal du 26.11, huit essais interdits
 * k10 #deckung). Un essai interdit ne porte pas toujours les valeurs qui
 * désignent LA ligne (`[data-testid="fnl-wahl-${eingabe.maId}-…"]`) ; il
 * n'en a pas besoin pour savoir si l'écran OFFRE l'action à ce profil. On
 * retire donc du sélecteur ce qui désigne la ligne, et rien d'autre :
 *   · `[attr="pré${…}…"]`  → `[attr^="pré"]` (préfixe non vide), sinon retiré ;
 *   · `:has(…${…}…)`, `:has-text(…${…}…)`, `:text(…)` → retirés entiers ;
 * Rend null quand il reste un trou (un nom d'ancre bâti sur la valeur seule) :
 * la famille ne se devine pas.
 */
export function familienWaehler(sel) {
  if (typeof sel !== "string") return sel;
  if (!sel.includes(LUECKE)) return sel;
  let s = sel;
  // les pseudo-classes à parenthèses qui contiennent un trou
  for (let tour = 0; tour < 20 && s.includes(LUECKE); tour++) {
    const re = /:(?:has-text|has|text|text-is|is|where|not)\(/g;
    let m, fait = false;
    while ((m = re.exec(s))) {
      let tiefe = 1, j = m.index + m[0].length;
      for (; j < s.length && tiefe; j++) { if (s[j] === "(") tiefe++; else if (s[j] === ")") tiefe--; }
      const innen = s.slice(m.index, j);
      if (innen.includes(LUECKE) && !innen.slice(m[0].length).match(/:(?:has-text|has|text|text-is|is|where|not)\(/)) {
        s = s.slice(0, m.index) + s.slice(j); fait = true; break;
      }
    }
    if (!fait) break;
  }
  // les attributs qui contiennent un trou
  s = s.replace(/\[([\w-]+)\s*([~^$*|]?=)\s*(["'])((?:(?!\3).)*)\3\s*\]/g, (ganz, attr, op, q, wert) => {
    if (!wert.includes(LUECKE)) return ganz;
    const vor = wert.slice(0, wert.indexOf(LUECKE));
    // Relecture E2 : sans préfixe littéral, le filtre se réduit à sa FAMILLE
    // d'attribut (`[data-fuhrpark-key]`), jamais à rien. L'effacer laissait
    // l'ancre NUE, dont l'absence passait pour un refus PROUVÉ (« aktion-fehlt »)
    // sur une scène sans ligne, en contournant le témoin de portée.
    return (op === "=" || op === "^=") && vor ? `[${attr}^=${q}${vor}${q}]` : `[${attr}]`;
  });
  s = s.replace(/\s{2,}/g, " ").trim();
  if (!s || s.includes(LUECKE)) return null;
  // Par prudence : un sélecteur à trou n'est jamais une ancre nue. Si la
  // réduction n'a plus laissé que `[data-anker="x"]` (une pseudo-classe à trou
  // retirée), le pas tombe plutôt que de juger hors de son filtre.
  if (/^\[data-anker="[^"]+"\]$/.test(s)) return null;
  return s;
}

/**
 * Les pas d'un essai interdit quand le geste ne porte pas toutes les valeurs
 * citées : chaque sélecteur se réduit à sa famille (`familienWaehler`), une
 * valeur manquante devient `undefined`, et le pas qu'on ne sait plus viser
 * est RETIRÉ. Rend { schritte, luecken } — `luecken` nomme les chemins
 * manquants : ces pas servent à juger l'OFFRE, jamais à jouer.
 */
export function familienAufloesen(schritte, eingabe) {
  const luecken = new Set();
  const fuellen = (v) => {
    if (typeof v !== "string") return v;
    if (v.startsWith("$eingabe.") && !INTERPOL.test(v)) {
      try { return pfadLesen(v.slice("$eingabe.".length), eingabe || {}, v); }
      catch { luecken.add(v.slice("$eingabe.".length)); return LUECKE; }
    }
    return v.replace(INTERPOL_ALLE, (_, pfad) => {
      try { const x = pfadLesen(pfad, eingabe || {}, pfad); if (x === null || x === undefined) throw new Error("vide"); return String(x); }
      catch { luecken.add(pfad); return LUECKE; }
    });
  };
  const aus = [];
  for (const s of schritte || []) {
    const art = artVon(s);
    const out = { ...s };
    if (art && typeof s[art] === "string") {
      const w = familienWaehler(fuellen(s[art]));
      if (w === null) continue;                       // plus rien à viser : le pas tombe
      out[art] = w;
    }
    for (const k of ["wert", "text", "zustand", "name", "typ", "soll", ...BEDINGUNGEN]) {
      if (out[k] === undefined) continue;
      const v = fuellen(out[k]);
      if (typeof v === "string" && v.includes(LUECKE)) { out[k] = undefined; out.luecke = true; }
      else out[k] = v;
    }
    aus.push(out);
  }
  return { schritte: aus, luecken: [...luecken] };
}
