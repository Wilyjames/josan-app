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
//
//  Une valeur « $eingabe.<chemin> » se lit dans `eingabe` du geste : la
//  valeur est écrite une fois, dans le geste, et le banc lit la même.
//
//  Ce module est pur : il vérifie les pas, résout les valeurs, et dit ce que
//  le jeu à blanc a le droit de toucher. Le jeu lui-même est dans spielen.mjs.
// ============================================================

export const SCHRITT_ARTEN = Object.freeze(["geh", "klick", "doppelklick", "fuelle", "waehle", "taste", "bestaetige", "warte", "lies"]);

const artVon = (s) => SCHRITT_ARTEN.find((a) => s && Object.prototype.hasOwnProperty.call(s, a)) || null;
export { artVon as schrittArt };

/** Les pas d'un geste, ou null s'il n'en porte pas. */
export function schritteVon(g) {
  const r = (g && g.rezept && Array.isArray(g.rezept.schritte) && g.rezept.schritte)
    || (g && g.eingabe && Array.isArray(g.eingabe.schritte) && g.eingabe.schritte) || null;
  return r && r.length ? r : null;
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
    for (const k of ["wert", "text"]) if (out[k] !== undefined) out[k] = wertAufloesen(out[k], eingabe);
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
export function pruefeSchritte(schritte) {
  const f = [];
  (schritte || []).forEach((s, i) => {
    const art = artVon(s);
    if (!art) { f.push(`pas ${i} : sorte inconnue (${Object.keys(s || {}).join(",") || "vide"})`); return; }
    if (["klick", "doppelklick", "fuelle", "waehle", "warte", "lies"].includes(art) && !String(s[art] || "").trim()) f.push(`pas ${i} : ${art} sans ancre`);
    if (art === "fuelle" && s.wert === undefined) f.push(`pas ${i} : fuelle sans wert`);
    if (art === "waehle" && s.text === undefined && s.rang === undefined && s.wert === undefined) f.push(`pas ${i} : waehle sans text, rang ni wert`);
    if (art === "geh" && !s.geh) f.push(`pas ${i} : geh sans écran`);
  });
  return f;
}

/** Un pas qui agit sur l'app (et ne se joue donc jamais à blanc). */
export function schreibt(s) {
  const art = artVon(s);
  if (art === "klick") return !s.nav;
  return ["doppelklick", "fuelle", "waehle", "taste", "bestaetige"].includes(art);
}

/** « $eingabe.a.b » → la valeur dans `eingabe` ; toute autre valeur telle quelle. */
export function wertAufloesen(v, eingabe) {
  if (typeof v !== "string" || !v.startsWith("$eingabe.")) return v;
  let x = eingabe;
  for (const k of v.slice("$eingabe.".length).split(".")) {
    if (x == null || !(k in Object(x))) throw new Error(`valeur introuvable : ${v}`);
    x = x[k];
  }
  return x;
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
export function aktionsAnker(g, katalog = null, suche = null) {
  const eigen = ankerAusSchritten(schritteVon(g));
  if (eigen) return eigen;
  const genannt = (g && g.rezept && Array.isArray(g.rezept.anker) && g.rezept.anker[0]) || null;
  if (genannt) return genannt;
  const treffer = katalog && suche ? suche(g, katalog) : null;
  if (!treffer || !treffer.rezept) return null;
  return ankerAusSchritten(treffer.rezept.schritte)
    || (Array.isArray(treffer.rezept.anker) && treffer.rezept.anker[0]) || null;
}

/**
 * Le contrôle DOUBLE CLICK se joue dans le passage du geste : le dernier clic
 * qui agit devient un vrai double clic (concept §5). Rend de nouveaux pas.
 */
export function mitDoppelklick(schritte) {
  const s = (schritte || []).map((x) => ({ ...x }));
  for (let i = s.length - 1; i >= 0; i--) if (artVon(s[i]) === "klick" && !s[i].nav) { s[i] = { doppelklick: s[i].klick }; break; }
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
