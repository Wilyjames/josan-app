// ============================================================
//  baustellenOrt — L'ADRESSE D'UN CHANTIER, EN UN SEUL ENDROIT.
//
//  ORDRE DE LE PROPRIÉTAIRE du 11.11.2026 (12:05Z et 12:15Z, HOTFIX-FLOTTE), §3 de la
//  spec : « Partout (Fuhrpark, Kraftstoff, Unterkunft, Fahrgemeinschaft,
//  distances), l'adresse du chantier est celle du Treffpunkt de ce chantier …
//  UNE SEULE fonction centrale pour tous les modules … Elle prend le
//  Treffpunkt du jour, sinon celui de la Baustelle, sinon l'adresse de base,
//  et marque toujours la source. Cache par lien. »
//
//  POURQUOI UNE SEULE. Quatre modules ont besoin de la même adresse pour
//  quatre calculs (le besoin de véhicules, la prévision de carburant, la
//  recherche de logement, les distances de covoiturage). Quatre lectures du
//  Treffpunkt finiraient par ne plus dire la même chose le jour où le champ
//  change de forme — « deux copies d'une règle finissent par différer ».
//
//  ET AUCUNE AUTORITÉ NEUVE (n°326). Ce fichier ne contient AUCUN juge du
//  Treffpunkt : la lecture du champ libre (l'étiquette, l'heure, le datum, la
//  rue, le lien de carte, le point) reste entièrement celle de
//  `modules/kraftstoff/treffpunkt.js`, qui a été écrite pour les 199 cellules
//  « Treffpunkt: 07:00 » relevées par `dispoImport.js`. J'importe donc ce
//  module au lieu d'en recopier les gardes — oui, c'est `lib` qui lit
//  `modules`, et c'est le moindre mal : le jour où ces fonctions descendront
//  dans `lib`, UNE ligne d'import change ici, et aucun juge ne se duplique.
//  Ce fichier n'écrit rien, ne garde aucun magasin, et ne modifie pas
//  `treffpunkt.js`.
//
//  LE RÉSEAU N'EST JAMAIS APPELÉ EN BANC. Les deux seuls chemins qui peuvent
//  joindre quoi que ce soit — `kurzLinkPunkt` (lien court → point, par la
//  fonction edge) et `adresseAusPunkt` (point → adresse, géocodage inverse) —
//  sont PASSÉS EN ARGUMENT, exactement comme `treffpunktZielAufloesen` les
//  prend déjà. Les bancs les injectent ; sans eux, ce fichier ne joint rien et
//  le DIT (`grund: "ohne_wege"`).
//
//  CE QUI N'EST PAS FAIT ICI, ET QUI EST DIT PLUTÔT QUE DEVINÉ : il n'y a pas
//  de géocodage AVANT (adresse → point). Une adresse de base, ou un Treffpunkt
//  qui est déjà un texte d'adresse, rend donc `lat`/`lon` à `null`. Les
//  inventer serait pire que les laisser vides : `null` veut dire « inconnu »,
//  et la maison ne confond pas « inconnu » et « connu et vide ».
// ============================================================
import { clean } from "./format.js";
import {
  treffpunktZiel, treffpunktOrt, treffpunktZielAufloesen,
} from "../modules/kraftstoff/treffpunkt.js";

/** D'OÙ VIENT L'ADRESSE — la marque que chaque écran lit, et que chaque calcul
 *  doit pouvoir citer dans sa Begründung. */
export const ORT_QUELLE = Object.freeze({
  TREFFPUNKT: "treffpunkt",
  BASIS: "basis",
  GESCHAETZT: "geschätzt",
});

/** POURQUOI IL N'Y A PAS MIEUX. Un refus nomme toujours son motif : sans cela
 *  l'écran afficherait « geschätzt » sans pouvoir dire à qui s'adresser. */
export const ORT_GRUND = Object.freeze({
  OHNE_BAUSTELLE: "ohne_baustelle",      // rien n'a été passé
  OHNE_TREFFPUNKT: "ohne_treffpunkt",    // aucun Treffpunkt lisible
  OHNE_WEGE: "ohne_wege",                // un lien/point, mais aucun chemin injecté
  KURZLINK: "kurzlink",                  // lien court non résolu
  KEIN_PUNKT: "kein_punkt",              // lien de carte sans point lisible
  KEINE_ADRESSE: "keine_adresse",        // un point, mais pas d'adresse
  OHNE_ADRESSE: "ohne_adresse",          // ni Treffpunkt ni adresse de base
});

// ------------------------------------------------------------
//  LE CACHE, PAR LIEN — ET SANS ÉCHEC DEDANS.
//
//  « Cache par lien » (ordre §3). La clé est le lien lui-même : c'est lui qui
//  coûte (une fonction edge pour un lien court, puis un géocodage inverse), et
//  deux chantiers peuvent porter le même.
//
//  UN ÉCHEC N'ENTRE PAS. C'est la règle que `geo.js` applique déjà à son
//  propre cache (« un Refus nie im Cache ») : un lien que le réseau n'a pas
//  résolu une fois doit pouvoir l'être à l'essai suivant. Garder l'échec
//  rendrait l'absence d'adresse DÉFINITIVE pour la session — et le chantier
//  resterait « geschätzt » jusqu'au rechargement.
// ------------------------------------------------------------
const LINK_CACHE = new Map();

/** Vide le cache des liens. Les bancs s'en servent entre deux cas ; aucun
 *  écran n'en a besoin. */
export function ortCacheLeeren() { LINK_CACHE.clear(); }

/** Ce que le cache porte, pour un banc qui veut PROUVER qu'il a servi. */
export function ortCacheGroesse() { return LINK_CACHE.size; }

/** Les cellules de jour d'un chantier, quelle que soit la forme qui arrive :
 *  `tage` (une liste de Schichten), `days` (un bloc du Wochenplan, sept
 *  cases) ou `schichten`. On ne tronque ni ne complète : on lit ce qui est là. */
function tageVon(b) {
  for (const k of ["tage", "days", "schichten"]) {
    if (Array.isArray(b[k])) return b[k].filter(Boolean);
  }
  return [];
}

/** LA CELLULE DU JOUR DEMANDÉ. `tag` est accepté sous les formes que la maison
 *  porte déjà : l'INDICE du jour dans la semaine (0 à 6, `days[d]`), une DATE
 *  ou une étiquette de jour (comparée à `datum`, `tag`, `weekTag`, `sid` de la
 *  cellule), ou la cellule elle-même. `null` quand on ne la trouve pas — et
 *  alors le Treffpunkt du jour n'est simplement pas consulté. */
function tagZelle(b, tag) {
  if (tag == null || tag === "") return null;
  if (typeof tag === "object") return tag;
  const tage = tageVon(b);
  if (!tage.length) return null;
  if (typeof tag === "number" && Number.isInteger(tag)) {
    return tag >= 0 && tag < tage.length ? tage[tag] : null;
  }
  const t = clean(tag);
  if (!t) return null;
  const gleich = (v) => clean(v) === t;
  return tage.find((z) => gleich(z.datum) || gleich(z.tag) || gleich(z.weekTag)
    || gleich(z.tagLabel) || gleich(z.sid)) || null;
}

/** Le Treffpunkt PROPRE au chantier : le sien s'il en porte un, sinon le seul
 *  que ses jours donnent. DEUX Treffpunkte différents ne se tranchent PAS — la
 *  maison l'a déjà décidé pour `treffpunktFuerBaustelle` : « deux adresses
 *  différentes pour un même chantier sont un fait, pas une erreur … l'écran
 *  DEMANDE au lieu de choisir à la place du demandeur ». Ici, choisir l'un des
 *  deux changerait une prévision de carburant sans que personne le sache :
 *  dans le doute, on descend à l'adresse de base, qui est explicite. */
function baustellenTreffpunkt(b) {
  const eigen = clean(b.tp) || clean(b.treffpunkt);
  if (eigen) return eigen;
  const tps = [...new Set(tageVon(b).map((z) => clean(z && z.tp)).filter(Boolean))];
  return tps.length === 1 ? tps[0] : "";
}

/** L'adresse de base, sous les noms que la maison lui donne (`addr` dans un
 *  bloc du Wochenplan, `adresse` ailleurs). */
function basisAdresseVon(b) {
  for (const k of ["adresse", "addr", "basisAdresse", "basis", "zielAdresse"]) {
    const v = clean(b[k]);
    if (v) return v;
  }
  return "";
}

/** Le résultat, toujours de la même forme — cinq champs que l'ordre nomme, plus
 *  le motif, parce qu'un « geschätzt » muet n'aide personne. */
function ergebnis({ adresse = null, lat = null, lon = null, quelle, lien = null, grund = null }) {
  return { adresse: adresse || null, lat, lon, quelle, lien: lien || null, grund: grund || null };
}

/** Le point d'un résultat de résolution, en nombres — ou `null`. */
function punktZahlen(p) {
  const lat = p && Number(p.lat);
  const lon = p && Number(p.lon);
  return Number.isFinite(lat) && Number.isFinite(lon) ? { lat, lon } : null;
}

/** UN TREFFPUNKT, RÉSOLU. Rend `null` quand il n'y a rien à en tirer, sinon un
 *  résultat marqué `treffpunkt`.
 *
 *  ① un TEXTE d'adresse gagne tout de suite, sans réseau (`treffpunktZiel`) ;
 *  ② sinon un lien de carte ou un point, résolu par les chemins injectés ;
 *  ③ un point SANS adresse est tout de même rendu : les distances et la
 *     recherche de logement travaillent sur le point, pas sur la phrase. */
async function treffpunktAufloesen(tp, deps) {
  const text = treffpunktZiel(tp);
  const ort = treffpunktOrt(tp);
  if (text) {
    // Un texte d'adresse n'a pas de point sans géocodage AVANT, qui n'est pas
    // de ce fichier. `lat`/`lon` restent donc inconnus, et le disent.
    return ergebnis({ adresse: text, quelle: ORT_QUELLE.TREFFPUNKT, lien: ort && ort.url });
  }
  if (!ort) return null;
  const lien = ort.url || null;
  if (lien && LINK_CACHE.has(lien)) {
    const c = LINK_CACHE.get(lien);
    return ergebnis({ adresse: c.adresse, lat: c.lat, lon: c.lon, quelle: ORT_QUELLE.TREFFPUNKT, lien, grund: c.grund });
  }
  const wege = deps || {};
  // Sans chemin injecté, on ne joint RIEN et on le dit. Un point déjà lisible
  // dans le lien reste utile : il n'a demandé personne.
  const direkt = punktZahlen(ort.punkt);
  if (!wege.adresseAusPunkt && !wege.kurzLinkPunkt) {
    return ergebnis({ lat: direkt ? direkt.lat : null, lon: direkt ? direkt.lon : null,
      quelle: ORT_QUELLE.TREFFPUNKT, lien, grund: ORT_GRUND.OHNE_WEGE });
  }
  const r = await treffpunktZielAufloesen(tp, wege);
  if (!r) return null;
  const p = punktZahlen(r.punkt) || direkt;
  const adresse = clean(r.adresse) || null;
  const grund = adresse ? null : (r.grund || ORT_GRUND.KEINE_ADRESSE);
  // LE CACHE NE GARDE QUE CE QUI A SERVI À QUELQUE CHOSE : une adresse, ou au
  // moins un point. Un échec sec n'entre pas (« pas d'échec en cache »).
  if (lien && (adresse || p)) {
    LINK_CACHE.set(lien, { adresse, lat: p ? p.lat : null, lon: p ? p.lon : null, grund });
  }
  if (!adresse && !p) return ergebnis({ quelle: ORT_QUELLE.TREFFPUNKT, lien, grund });
  return ergebnis({ adresse, lat: p ? p.lat : null, lon: p ? p.lon : null,
    quelle: ORT_QUELLE.TREFFPUNKT, lien, grund });
}

/**
 *  L'ADRESSE D'UN CHANTIER. Ordre de le propriétaire §3 : le Treffpunkt du JOUR, sinon
 *  celui de la BAUSTELLE, sinon l'adresse de BASE — et la source est toujours
 *  marquée.
 *
 *  @param {object} baustelle  un bloc du Wochenplan ou un objet de chantier :
 *    · `tp` / `treffpunkt`                  son Treffpunkt propre ;
 *    · `tage` / `days` / `schichten`        ses cellules de jour, chacune avec `tp` ;
 *    · `adresse` / `addr` / `basisAdresse`  son adresse de base ;
 *    rien d'autre n'est lu, et rien n'est écrit.
 *  @param {number|string|object|null} tag  le jour : son indice (0 à 6), sa date
 *    ou son étiquette, ou la cellule elle-même. `null` : pas de jour, on part
 *    du Treffpunkt du chantier.
 *  @param {object} deps  `{ kurzLinkPunkt, adresseAusPunkt }` — les deux seuls
 *    chemins qui peuvent joindre quelque chose. Les bancs les injectent ; sans
 *    eux rien n'est joint et `grund` vaut `ohne_wege`.
 *  @returns {Promise<{adresse: string|null, lat: number|null, lon: number|null,
 *    quelle: "treffpunkt"|"basis"|"geschätzt", lien: string|null,
 *    grund: string|null}>}
 */
export async function baustellenOrt(baustelle, tag = null, deps = {}) {
  const b = baustelle && typeof baustelle === "object" ? baustelle : null;
  if (!b) {
    return ergebnis({ quelle: ORT_QUELLE.GESCHAETZT, grund: ORT_GRUND.OHNE_BAUSTELLE });
  }

  // ① LE TREFFPUNKT DU JOUR. C'est le plus précis : un chantier long déménage
  //    son point de rendez-vous, et c'est le jour qui le sait.
  // LE MOTIF DU PREMIER ÉCHEC SURVIT AU REPLI. Sans cela, un lien court qu'on
  // n'a pas pu suivre (aucun chemin injecté, serveur muet) ressortait plus bas
  // en « ohne_treffpunkt » — « il n'y avait rien à lire », ce qui est FAUX et
  // envoie le Tank-Manager corriger un champ qui est bon. Le motif juste est
  // celui que la résolution a donné.
  let gescheitert = null;
  const zelle = tagZelle(b, tag);
  const tagTp = clean(zelle && zelle.tp);
  if (tagTp) {
    const r = await treffpunktAufloesen(tagTp, deps);
    if (r && (r.adresse || r.lat != null)) return r;
    if (r && r.grund) gescheitert = r;
    // Un Treffpunkt du jour illisible (« 07:00 ») ne condamne pas le chantier :
    // on continue, et le repli dira d'où vient ce qu'on rend.
  }

  // ② LE TREFFPUNKT DU CHANTIER.
  const bTp = baustellenTreffpunkt(b);
  if (bTp && bTp !== tagTp) {
    const r = await treffpunktAufloesen(bTp, deps);
    if (r && (r.adresse || r.lat != null)) return r;
    if (r && r.grund && !gescheitert) gescheitert = r;
  }

  // ③ L'ADRESSE DE BASE. Elle est explicite, elle n'a demandé personne, et
  //    elle est marquée pour ce qu'elle est : pas un Treffpunkt.
  const basis = basisAdresseVon(b);
  if (basis) return ergebnis({ adresse: basis, quelle: ORT_QUELLE.BASIS });

  // ④ RIEN. « Repli honnête et marqué geschätzt si pas d'adresse » (spec, §
  //    Fuhrpark). On rend le lien quand il y en a un : l'écran peut au moins
  //    l'ouvrir, et le Tank-Manager décider.
  if (gescheitert) {
    return ergebnis({ quelle: ORT_QUELLE.GESCHAETZT, lien: gescheitert.lien, grund: gescheitert.grund });
  }
  const lien = (treffpunktOrt(tagTp || bTp) || {}).url || null;
  return ergebnis({ quelle: ORT_QUELLE.GESCHAETZT, lien,
    grund: (tagTp || bTp) ? ORT_GRUND.OHNE_TREFFPUNKT : ORT_GRUND.OHNE_ADRESSE });
}
