// ============================================================
//  SMART v2 · LOT A · 07.10.2026 — LE BEIFAHRER : « JOSAN DENKT MIT », LA
//  BANDE EN TÊTE DE CHAQUE ÉCRAN. (Concept version 2, §2.2 et §5 ;
//  clauses 381, 384 réponses 5 et 7, 385.)
//
//  CE QUE LA BANDE DIT. Ce que CET écran a à décider, pour CE profil : les
//  tâches de la file unique dont le geste atterrit sur la vue affichée. Le
//  Kompass (`lib/kompass.js`) les a déjà jugées une fois (droit du profil,
//  report, refus, condition de clôture) ; ce fichier ne rejuge rien, il
//  FILTRE par la vue et RANGE en phrases. Trois au plus (§2.2 : « une à
//  trois phrases ») ; le reste se compte dans une pastille.
//
//  QUAND ELLE SE TAIT. Sur l'écran qui porte déjà le Kompass (la Lage, ou
//  l'écran d'accueil du profil tant que la Lage n'existe pas), la bande se
//  tait : deux fois la même liste sur un écran serait du bruit. Quand rien
//  n'atterrit ici mais que des choses pressent ailleurs, elle dit UNE ligne
//  qui mène à la Lage, le compte dans sa pastille. Quand rien ne presse
//  nulle part, elle se tait : « le silence quand il n'a rien à dire ».
//
//  TROIS ÉTATS, COMME PARTOUT. La file non lue (`welt` absent) n'est pas une
//  file vide : `gelesen: false`, et l'écran écrit qu'il n'a pas lu. Une tâche
//  « nicht gemessen » n'entre pas dans les phrases, elle se compte à part.
//
//  AUCUN NOMBRE DANS UNE PHRASE (règle de la maison) : les textes sont les
//  clés des règles, traduisibles ; les noms (chantier, personne, jour) et
//  les comptes voyagent à côté.
// ============================================================
import { kompassFuerProfil, KOMPASS_HEIMAT } from "../kompass.js";
import { dimensionVonRegel } from "./dimensionen.js";
import { erfahrungSaetze } from "./erfahrungSaetze.js"; import { schalterAn } from "../../data/backendFlag.js";   // Z1-HF4 l. 208 : clé zwilling:warum_ueberall_1213

const txt = (v) => String(v == null ? "" : v).trim();

/** Combien de phrases la bande montre avant la pastille « +n ». */
export const BEIFAHRER_MAX = 3;

/** Pourquoi la bande ne montre pas de phrase. `null` quand elle en montre. */
export const BEIFAHRER_GRUND = Object.freeze({
  NICHT_GELESEN: "nicht_gelesen",   // la file n'a pas été lue
  KOMPASS_HIER: "kompass_hier",     // l'écran porte déjà le Kompass
  ANDERSWO: "anderswo",             // rien ici, mais des tâches ailleurs
  NICHTS: "nichts",                 // rien ici, rien ailleurs
});

/**
 *  30.10.2026 · FEHLER 25 — LES ÉCRANS QUI PORTENT LA FILE EUX-MÊMES.
 *
 *  MESURÉ SUR STAGING r363 (Geschäftsführung, 1440 px, `/entscheidungen`) :
 *  la bande écrivait « Hier ist nichts zu entscheiden; in deiner Lage wartet
 *  etwas. (81) », et la même page listait en dessous « Entscheidungen · Alle
 *  434 · Kritisch 324 » avec ses cartes ouvertes. Deux phrases de la maison
 *  se contredisaient sur un seul écran.
 *
 *  POURQUOI, ET POURQUOI CE N'EST PAS UN CAS À PART. La bande ne garde que
 *  les tâches dont le geste atterrit sur la vue affichée. Aucune règle de la
 *  file ne VISE la file unique : elle est l'écran qui les montre toutes, pas
 *  la cible d'un geste. `hier` y est donc toujours vide, et la bande tombait
 *  sur `ANDERSWO` — « rien ici » — sur la page qui liste précisément tout.
 *  C'est le même cas que l'écran du Kompass, nommé dès le premier jour :
 *  « deux fois la même liste sur un écran serait du bruit. » La file unique
 *  (`entscheidungen`, rendue par `Entscheidungsfeld`) et la Lage portent la
 *  liste ; la bande s'y tait, et la pastille du tiroir y garde le compte
 *  ENTIER, comme sur l'écran du Kompass.
 *
 *  CE QUE CELA NE TOUCHE PAS. Sur un écran d'exploitation (`cockpit`,
 *  `durchfuehrung`, `plan`…) la phrase est VRAIE et reste : rien n'y
 *  atterrit, et quelque chose attend ailleurs. Rien n'est retiré non plus sur
 *  la file unique : aucune phrase du Kompass n'y visait cet écran, les leçons
 *  de l'Erfahrung n'entrent que sur les écrans de planification
 *  (`ERFAHRUNG_VIEWS`), celles du plan que sur le plan, et le compte
 *  « ailleurs » continue de voyager dans `anderswo` — le tiroir garde donc
 *  son chemin vers la Lage.
 *
 *  Banc : `modules/smart/__tests__/smart-band-warteschlange-kein-hier-nichts`.
 */
export const BEIFAHRER_FILE_ANSICHTEN = Object.freeze(["entscheidungen", "lage"]);

/** Cet écran porte-t-il déjà la liste — le Kompass de ce profil, ou la file
 *  unique ? Alors la bande se tait. `ziel` est ce que `kompassAnsicht` rend ;
 *  la Lage se tait même quand le profil n'a pas le droit `lage`, parce que
 *  l'écran qui l'affiche porte la liste de toute façon. */
export function bandStumm(view, ziel) {
  const v = txt(view);
  if (!v) return false;
  return v === txt(ziel) || BEIFAHRER_FILE_ANSICHTEN.includes(v);
}

/** La vue qui porte le Kompass de ce profil : la Lage quand il l'a, sinon
 *  l'écran d'accueil de la table du Kompass. */
export function kompassAnsicht(profil, erlaubt) {
  const ok = new Set(Array.isArray(erlaubt) ? erlaubt : []);
  if (ok.has("lage")) return "lage";
  return KOMPASS_HEIMAT[txt(profil)] || null;
}

/** Les noms d'une tâche, hors du texte : chantier, jour, personne, objets,
 *  sans doublon et sans vide. Le jour de semaine est une CLÉ (à traduire
 *  par l'écran), le jour daté une valeur : ils voyagent séparément. */
export function namenVon(a) {
  const x = a || {};
  const aus = [];
  const nimm = (v) => { const s = txt(v); if (s && !aus.includes(s)) aus.push(s); };
  nimm(x.baustelle);
  nimm(x.tag);
  nimm(x.person);
  for (const o of Array.isArray(x.objekte) ? x.objekte : []) nimm(o);
  return aus;
}

// Z1-HF4 (13.12) — l. 208 : clé AN, la phrase garde l'objet de sa tâche (Schicht, chantier, personne, heure de la source)
// pour que « Warum? » remonte au premier événement (conceptReste/WarumUeberall.jsx). AUS : {}.
function warumObjekt(x) {
  let an = false;
  try { an = schalterAn("zwilling:warum_ueberall_1213") === true; } catch { an = false; }
  if (!an) return {};
  return { sid: txt(x.sid) || null, baustelle: txt(x.baustelle) || null, person: txt(x.person) || null,
    beleg: x.beleg && x.beleg.zeit ? { zeit: String(x.beleg.zeit) } : null, nichtGemessen: !!x.nichtGemessen };
}

/** Une phrase de la bande, tirée d'une tâche du Kompass. */
export function satzVon(a) {
  const x = a || {};
  const dim = dimensionVonRegel(x.regel);
  return {
    id: txt(x.id),
    regel: txt(x.regel),
    dimension: dim.id,
    dimensionBekannt: dim.bekannt,
    ic: x.ic || "",
    schwere: txt(x.schwere) || "info",
    text: txt(x.text),
    ursache: txt(x.ursache) || null,
    namen: namenVon(x),
    wochentag: txt(x.wochentag) || null,
    anzahl: Number.isFinite(+x.anzahl) && +x.anzahl > 1 ? +x.anzahl : null,
    aktion: x.aktion && typeof x.aktion === "object"
      ? { view: txt(x.aktion.view) || null, anker: txt(x.aktion.anker) || null }
      : { view: null, anker: null },
    verantwortlichLabel: txt(x.verantwortlichLabel) || null,
    frist: txt(x.frist) || null,
    abschluss: txt(x.abschluss) || null,
    // Ce qu'un report a besoin de savoir pour reconnaître le fait plus tard.
    stand: x.stand, schwereRoh: x.schwere, anzahlRoh: x.anzahl, ...warumObjekt(x),   // Z1-HF4 l. 208 (AUS : {} — la phrase d'hier)
  };
}

/**
 *  UNE PHRASE VENUE D'AILLEURS QUE DU KOMPASS (le Beifahrer du plan, lot J
 *  partie 2), mise à la forme de la bande : les champs que `satzVon` garantit
 *  sont garantis ici aussi, et ce que la source a déjà écrit n'est pas réécrit.
 */
export function fremderSatz(s) {
  const x = s && typeof s === "object" ? s : {};
  const dim = x.dimension ? { id: txt(x.dimension), bekannt: true } : dimensionVonRegel(x.regel);
  return {
    ic: "", ursache: null, wochentag: null, anzahl: null,
    verantwortlichLabel: null, frist: null, abschluss: null,
    ...x,
    id: txt(x.id), regel: txt(x.regel), dimension: dim.id, dimensionBekannt: dim.bekannt,
    schwere: txt(x.schwere) || "info", text: txt(x.text),
    namen: Array.isArray(x.namen) ? x.namen.filter(Boolean) : namenVon(x),
    aktion: x.aktion && typeof x.aktion === "object"
      ? { view: txt(x.aktion.view) || null, anker: txt(x.aktion.anker) || null }
      : { view: null, anker: null },
  };
}

/**
 *  LA BANDE POUR UN ÉCRAN.
 *
 *  TROIS SOURCES, UN SEUL RANG (concept V2 §5 et §7.4.7). D'abord ce que la
 *  file a jugé pour cet écran (le Kompass) ; puis, sur le Wochenplan, ce que
 *  le Beifahrer du plan a vu dans la semaine affichée (`opt.planSaetze`, déjà
 *  rangé du plus grave au moins grave par sa source) ; enfin les leçons de
 *  l'Erfahrung (`opt.lektionen`, au plus deux, les certaines d'abord). Une
 *  leçon rappelle, elle n'alerte pas : elle vient en dernier. Trois phrases
 *  au plus, le reste dans la pastille.
 *
 *  @param {string} profil   le profil courant
 *  @param {string} view     la vue affichée
 *  @param {object} welt     le monde de la file (celui de la coque)
 *  @param {object} opt      { jetzt, aufschuebe, erlaubt, planSaetze, lektionen, baustellen }
 *  @returns {{ gelesen:boolean, grund:string|null, saetze:object[],
 *             weitere:number, anderswo:number, dringend:number, stumm:number,
 *             kompassAnsicht:string|null }}
 */
export function beifahrerFuer(profil, view, welt, opt = {}) {
  const o = opt && typeof opt === "object" ? opt : {};
  const p = txt(profil);
  const v = txt(view);
  const ziel = kompassAnsicht(p, o.erlaubt);
  const leer = { gelesen: false, grund: BEIFAHRER_GRUND.NICHT_GELESEN, saetze: [],
    weitere: 0, anderswo: 0, dringend: 0, stumm: 0, kompassAnsicht: ziel };
  const k = kompassFuerProfil(p, welt, { jetzt: o.jetzt, aufschuebe: o.aufschuebe });
  if (!k || !k.gelesen) return leer;

  const hier = k.aufgaben.filter((a) => a && a.aktion && txt(a.aktion.view) === v);
  const anderswo = k.aufgaben.length - hier.length;
  const dringend = k.aufgaben.filter((a) => a && a.schwere === "rot"
    && !(a.aktion && txt(a.aktion.view) === v)).length;
  const stumm = Array.isArray(k.stumm) ? k.stumm.length : 0;

  if (bandStumm(v, ziel)) {
    return { gelesen: true, grund: BEIFAHRER_GRUND.KOMPASS_HIER, saetze: [],
      weitere: 0, anderswo, dringend, stumm, kompassAnsicht: ziel };
  }
  //  Les phrases du plan n'entrent que sur le plan : ailleurs, elles parleraient
  //  d'une case que l'écran ne montre pas. `undefined` = la semaine n'a pas été
  //  lue ; ce n'est pas « rien à dire », et cela ne fait pas de phrase non plus.
  const plan = v === "plan" && Array.isArray(o.planSaetze) ? o.planSaetze.map(fremderSatz) : [];
  const erfahrung = erfahrungSaetze(o.lektionen, { view: v, baustellen: o.baustellen });
  const lektionen = erfahrung.gelesen ? erfahrung.saetze.map(fremderSatz) : [];

  //  Une phrase déjà portée par le Kompass (même identifiant) ne se dit pas deux fois.
  const einzeln = [];
  const gesehen = new Set();
  for (const s of [...hier.map(satzVon), ...plan, ...lektionen]) {
    if (!s.id || gesehen.has(s.id)) continue;
    gesehen.add(s.id);
    einzeln.push(s);
  }
  const alle = gleicheZusammen(einzeln);
  const saetze = alle.slice(0, BEIFAHRER_MAX);
  const grund = saetze.length ? null   // P095-F6 : l'écran montre lui-même `hierOffen` décisions ouvertes ⇒ la bande se tait (le compte « anderswo » reste)
    : (Number(o.hierOffen) > 0 ? BEIFAHRER_GRUND.KOMPASS_HIER : anderswo > 0 ? BEIFAHRER_GRUND.ANDERSWO : BEIFAHRER_GRUND.NICHTS);
  const aus = { gelesen: true, grund, saetze, weitere: alle.length - saetze.length, anderswo, dringend, stumm, kompassAnsicht: ziel };
  return typeof o.mischen === "function" ? o.mischen(aus) : aus;   // PLAN SMART 12.11 · CH1 : l'hôte peut y mêler les autres dimensions (modules/smart/bandSieben.js, AUS smart.band_sieben = pas de « mischen »)
}

/**
 *  27.10.2026 — UNE PHRASE QUE L'ÉCRAN DIT À L'IDENTIQUE NE SE DIT QU'UNE FOIS.
 *
 *  MESURÉ SUR STAGING (Material-QR, téléphone) : « Material-Rückgabe ist
 *  überfällig · BE-EL2 Probekasten 2026-10-07 » trois fois de suite, et la
 *  bande pleine. Ce n'étaient pas trois copies d'un fait : trois ARTICLES
 *  (Verbrauchsmaterial, Absperrmaterial, Werkzeugkoffer) sortis sur le même
 *  chantier, donc trois identifiants distincts (`regel:artikel|baustelle`).
 *  Mais la lecture des objets (`objektLesen`, lib/entscheidungen.js) prend
 *  le PREMIER des champs de nom dans l'ordre de `eskalationsNamen` — `title`,
 *  `baustelle`, `name` — : le chantier passe devant l'article, et les trois
 *  phrases portaient les mêmes mots. Cet ordre sert aussi les clés des
 *  autres règles ; on n'y touche pas d'ici.
 *
 *  LA RÈGLE DE LA BANDE : des phrases de même règle, même texte et mêmes noms
 *  sont UNE phrase, qui compte ses objets (`anzahl`) et garde ses membres
 *  (`gleiche`) — « Später » les reporte tous (lib/smart/aufschub.js). Une
 *  phrase qui diffère d'un mot reste à part : rien d'autre ne change.
 */
export function gleicheZusammen(saetze) {
  const aus = [];
  const nach = new Map();
  for (const s of Array.isArray(saetze) ? saetze : []) {
    const k = [s.regel, s.text, (s.namen || []).join(" · "), s.wochentag || ""].join("|");
    const da = nach.get(k);
    if (!da) { const neu = { ...s }; nach.set(k, neu); aus.push(neu); continue; }
    if (!da.gleiche) da.gleiche = [{ ...da }];
    da.gleiche.push(s);
    da.anzahl = da.gleiche.reduce((n, g) => n + (g.anzahl || 1), 0);
  }
  return aus;
}

/**
 *  LA PASTILLE DU BOUTON JOSAN : combien de choses attendent ce profil, tous
 *  écrans confondus. `zahl: null` quand la file n'a pas été lue.
 */
export function josanZahl(profil, welt, opt = {}) {
  const o = opt && typeof opt === "object" ? opt : {};
  const k = kompassFuerProfil(txt(profil), welt, { jetzt: o.jetzt, aufschuebe: o.aufschuebe });
  if (!k || !k.gelesen) return { gelesen: false, zahl: null, dringend: null };
  return {
    gelesen: true,
    zahl: k.aufgaben.length,
    dringend: k.aufgaben.filter((a) => a && a.schwere === "rot").length,
  };
}
