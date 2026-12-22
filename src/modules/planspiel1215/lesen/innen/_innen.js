// ============================================================
//  PLANSPIEL-2 · 18.12.2026 — AIDE COMMUNE DES INTÉRIEURS (« chaque élément du Planspiel est un Planspiel en lui-même »).
//  Module PUR : ni React, ni Supabase, ni backendFlag, ni fetch, ni la paie. Il ne lit que ce qu'on lui passe.
//
//  CONTRAT DU MODÈLE D'INTÉRIEUR (proposé à PLANSPIEL, copie COORD, 18.12 18:45Z) :
//   lesenInnen<Domaene>(quellen, { profil, heute, rechte, namen }) →
//     · sans droit : { domaene, verweigert: true } — rien d'autre ;
//     · sinon : { domaene, titel, stand: { heute, kw, quellen }, objekte, links, ablaeufe, signale, gesten, nichtGelesen, namen? }
//   nichtGelesen [{ id: <source>, text: "<Mot allemand de la source>: nicht gelesen." }]  (quelleWort.js)   (même forme que lesen/innen/baustelle.js de PLANSPIEL-3)
//   Baustelle : lien « baustelle:<baustelleId> » (id des Stammdaten = `ziel` de lesenInnenBaustelle) ; Mitarbeiter : « mitarbeiter:<id> ».
//   objekte  [{ id: "<art>:<id>", art, titel, zustand, zustandText, stand, werte, innen }]
//   links    [{ von, nach, art }]           (ids seuls ; les noms vont dans `namen`, selon namenRegel)
//   ablaeufe [{ ablaufId, name, laufend, schritte: [{ nr, titel, offen }], objekte }]   (catalogue ablaeufeV2_1216.gen.json)
//   signale  [{ code, titel, anzahl, objekte }]
//   gesten   [{ gesteId, titel, link, fuer }]  (gestes EXISTANTS du catalogue, lien profond de l'écran d'origine)
//  Ce qui n'est pas fourni → « nicht gelesen », jamais 0. Rien n'est inventé.
// ============================================================
import KATALOG from "../ablaeufeV2_1216.gen.json";
import { id1217, katalog1217Angereichert } from "../katalog1217.js";   // D1 : clé planspiel:katalog_1217_1218 (quellen.katalog1217 === true)
import { adresseBauen, maAdresseBauen, linkAdresse } from "../../../../lib/navigation/adresse.js";
import { kwVon } from "./kw.js";
import { nichtGelesenText } from "./quelleWort.js";
import { BUERO } from "../signale.js";   // = BUERO_LISTE du lecteur RPC de la Vernetzung (non importable ici : tire Supabase ; le banc vérifie l'égalité)   // la KW : une seule source (PLANSPIEL-3, lesen/innen/kw.js)

export const NICHT_GELESEN = "nicht gelesen";
/** GESTEN 1219 (P-48, décision COORD) : « 0 Gesten » écrit en dur n'est pas une lecture. Clé AUS : rien ne change (octet). AN : le lecteur
 *  rend ce qu'il lit, sinon « nicht gelesen ». Lue dans quellen.karte (readFromKarte, passée par l'hôte à chaque lecteur). */
export const GESTEN_NULL_SCHALTER = "fix:planspiel_gesten_null_1219";
export const gestenNullAn = (q) => !!(q && typeof q === "object" && q.karte && typeof q.karte === "object" && q.karte[GESTEN_NULL_SCHALTER] === "an");
/** C2-NICHT-GELESEN P10 (22.12.2026) : une ligne LUE dont le champ est vide n'est pas « nicht gelesen » mais « nicht eingetragen ».
 *  Clé AUS, absente ou illisible : « nicht gelesen » partout, comme avant. AN : « nicht eingetragen » seulement si la ligne lue PORTE le
 *  champ et qu'il est vide (null, "") ; champ absent de la ligne (peut-être retiré par un droit) ou valeur illisible → « nicht gelesen ». */
export const NICHT_EINGETRAGEN_SCHALTER = "fix:planspiel_nicht_eingetragen_1222";
export const NICHT_EINGETRAGEN = "nicht eingetragen";
/** (quellen) → leer(wert, zeile, feld) : la valeur, sinon le mot juste. */
export const leerWort = (q) => {
  const an = !!(q && typeof q === "object" && q.karte && typeof q.karte === "object" && q.karte[NICHT_EINGETRAGEN_SCHALTER] === "an");
  return (wert, zeile, feld) => {
    if (wert !== null && wert !== undefined && wert !== "" && wert !== NICHT_GELESEN) return wert;
    const da = an && !!zeile && typeof zeile === "object" && Object.prototype.hasOwnProperty.call(zeile, feld);
    return da && (zeile[feld] == null || String(zeile[feld]).trim() === "") ? NICHT_EINGETRAGEN : NICHT_GELESEN;
  };
};
// HOTFIX 20.12. (ordre n°68/71, relecture K-REVUE-7) : l'intérieur Ablauf montrait « Bildschirm : src/…jsx:231 » (chemin de code du
// catalogue). Clé fix:planspiel_ablauf_ohne_pfad_1220 : AN = ni chemin, ni nom de fichier, ni numéro de ligne à l'écran ; la ligne
// « Bildschirm » disparaît (aucun nom allemand d'écran n'existe dans le code : rien n'est inventé). Absente / illisible / ≠ "an" = AUS = d'avant.
export const ABLAUF_OHNE_PFAD_SCHALTER = "fix:planspiel_ablauf_ohne_pfad_1220";
export const ablaufOhnePfadAn = (q) => !!(q && typeof q === "object" && q.karte && typeof q.karte === "object" && q.karte[ABLAUF_OHNE_PFAD_SCHALTER] === "an");
/** Un texte qui porte un chemin de code, un nom de fichier ou « fichier:ligne » (une heure comme « 16:00 » n'en est pas un). */
export const PFAD_IM_TEXT = /src\/|\.m?jsx?\b|[A-Za-z_)]:\d+/;
/** Le titre d'un Ablauf (`x.name`, `x.schritte[].titel`) : clé fix:planspiel_ablauf_ohne_pfad_1220 AN (`ohnePfad`), un titre qui porte un nom
 *  de fichier prend le titre de son premier pas sans chemin (texte du catalogue), sinon « Ablauf » ; sinon le titre tel quel. */
export const ablaufTitelVon = (x, ohnePfad) => {
  const n = txt(x && x.name);
  if (!ohnePfad || !PFAD_IM_TEXT.test(n)) return n;
  const s = liste(x.schritte).map((y) => txt(y && y.titel)).find((t) => t && !PFAD_IM_TEXT.test(t));
  return s || "Ablauf";
};
/** La Leitung (chefin, master). */
export const LEITUNG = Object.freeze(["chefin", "master"]);
export { BUERO };

export const txt = (v) => (v == null ? "" : String(v).trim());

// AUSLÖSER 1219 (PLANSPIEL, vérif CSS de planspiel:ablauf_innen_1218) : dans le catalogue 1216 enrichi, le déclencheur d'un PAS est un
// objet { art, von? } — l'écran montrait « [object Object] ». L'art s'écrit en allemand ; « von » est l'id d'une geste : il s'écrit par
// le TITRE de ce pas dans le catalogue, jamais par l'id (une geste sans titre connu n'est pas nommée). Une chaîne (niveau Ablauf) reste
// telle quelle. Vide, ou art inconnu → « nicht gelesen ».
export const AUSLOESER_ART = Object.freeze({ klick: "Klick", ereignis: "Ereignis", laden: "Laden", folge: "Folge", zeitplan: "Zeitplan" });
let GESTE_TITEL = null;
const gesteTitel = (id) => {
  if (!GESTE_TITEL) { GESTE_TITEL = new Map(); for (const a of liste(KATALOG.ablaeufe)) for (const s of liste(a && a.schritte)) { const g = txt(s && s.gesteId), t = txt(s && s.titel); if (g && t && !GESTE_TITEL.has(g)) GESTE_TITEL.set(g, t); } }
  return GESTE_TITEL.get(id) || "";
};
export function ausloeserText(x) {
  if (x == null) return NICHT_GELESEN;
  if (typeof x !== "object") return txt(x) || NICHT_GELESEN;
  const art = Object.prototype.hasOwnProperty.call(AUSLOESER_ART, txt(x.art)) ? AUSLOESER_ART[txt(x.art)] : "";
  if (!art) return NICHT_GELESEN;
  const t = gesteTitel(txt(x.von));
  return t ? `${art} von „${t}“` : art;
}
export const liste = (v) => (Array.isArray(v) ? v : []);
export const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
export const istFehler = (v) => istObj(v) && typeof v.fehler === "string";
const IST_LOHN = /lohn|gehalt|abwesenheit|abzug/i;

/** La clé AUS d'un domaine. */
export const innenSchluessel = (domaene) => `planspiel:innen_${domaene}_1218`;

/**
 * Le droit d'ouvrir l'intérieur : `rechte` = les écrans que le profil ouvre (ansichtenVon(profil) de src/lib/roles.js).
 * Il suffit qu'UN des écrans du domaine y soit. `rechte` absent ou illisible → pas de droit (rien n'est montré).
 */
export function darfInnen(rechte, ansichten) {
  if (!Array.isArray(rechte)) return false;
  return ansichten.some((a) => rechte.includes(a));
}

export const verweigert = (domaene) => ({ domaene, verweigert: true });

/**
 * RÈGLE DES NOMS (Chefin, 18.12 19:23 : « Le bureau doit voir le nom de tous les Mitarbeiter ») — UNE seule fois, ici :
 *  · profil du BUREAU (BUERO) → le vrai nom de chaque Mitarbeiter lié ;
 *  · Mitarbeiter → « Du » pour lui-même (option `selbst` = son id), rien d'autre de nominatif ;
 *  · tout autre profil → aucun nom.
 * Sources du nom : le nom porté par l'objet lu, sinon `quellen.mitarbeiter` [{ id, name }] (Stammdaten).
 * Jamais de ville, de motif d'absence ni de montant.
 * Rend { add(maId, name?), karte() } ; karte() = { "mitarbeiter:<id>": nom } ou undefined si le profil ne voit aucun nom.
 */
export function namenRegel(profil, { selbst = null, mitarbeiter = null } = {}) {
  const p = txt(profil), s = txt(selbst);
  const buero = BUERO.includes(p), ma = p === "mitarbeiter" && !!s;
  const stamm = new Map(liste(mitarbeiter).filter((m) => istObj(m) && txt(m.id) && txt(m.name)).map((m) => [txt(m.id), txt(m.name)]));
  const k = {};
  return {
    add(maId, name) {
      const id = txt(maId);
      if (!id) return;
      if (buero) { const n = txt(name) || stamm.get(id); if (n) k[`mitarbeiter:${id}`] = n; }
      else if (ma && id === s) k[`mitarbeiter:${id}`] = "Du";
    },
    karte: () => (buero || ma ? k : undefined),
  };
}

/**
 * QUI SE VOIT (C2-SICHT-MA M1–M9, ordre COORD 19.12) — UNE fois, ici : un filtre `(maId) => bool` pour les objets et les liens
 * qui portent une personne.
 *  · profil du BUREAU (BUERO) → tout ;
 *  · Mitarbeiter avec `selbst` → lui seul (par id : un homonyme n'est pas lui) ;
 *  · sinon → personne.
 * Chaque lecteur l'appelle AVANT de pousser l'objet et le lien d'une personne. Une absence reste « Abwesenheit » (ablaufTitelSicher).
 */
export function nurSelbst(profil, selbst) {
  const p = txt(profil), s = txt(selbst);
  if (bueroSicht(p)) return () => true;
  if (p === "mitarbeiter" && s) return (maId) => txt(maId) === s;
  return () => false;
}
/** Vrai pour un profil du bureau (les comptes d'équipe se montrent) ; faux pour un Mitarbeiter (un compte d'équipe ne se montre pas).
 *  La MÊME décision que namenRegel (une seule liste du bureau, aucun test de profil de plus ici). */
export function bueroSicht(profil) {
  return namenRegel(profil).karte() !== undefined;
}

/** Le lien profond d'un écran du catalogue (« schirm » : fichier:ligne) d'après la table du domaine ; null si inconnu. */
export function linkVonSchirm(schirm, tabelle) {
  const s = txt(schirm);
  for (const [re, ziel] of tabelle) {
    if (!re.test(s)) continue;
    if (ziel == null) return null;
    if (ziel.ma) return linkAdresse(maAdresseBauen(ziel.ma));
    const p = adresseBauen({ view: ziel.view });
    return p === "/" ? null : linkAdresse(p);
  }
  return null;
}

/** Les Abläufe du catalogue d'un domaine (par id), sans ceux de la paie. Ordre du catalogue. */
export function katalogAblaeufe(ids, quellen = null) {
  if (istObj(quellen) && quellen.katalog1217 === true) return katalog1217Ablaeufe(ids);
  const k = new Map(liste(KATALOG && KATALOG.ablaeufe).map((a) => [a.id, a]));
  return ids.map((id) => k.get(id)).filter((a) => a && !IST_LOHN.test(txt(a.profil)) && !/lohn/i.test(a.id));
}

/** D1 (clé planspiel:katalog_1217_1218, quellen.katalog1217 === true) : les mêmes Abläufe, lus dans le catalogue 1217 (700, celui
 *  du Steuerpult) par la table de passage (id1217). Un Ablauf 1217 garde ses ids 1216 (`alte`) et chaque pas ses numéros 1216
 *  (`alt` : [[id 1216, nr]], même geste) : les objets et les « offen » que le domaine indexe en 1216 restent comptés.
 *  Un id 1216 sans pendant (« ohne Gegenstück ») disparaît, jamais inventé ; la paie (profil lohn) reste dehors. */
function katalog1217Ablaeufe(ids) {
  const K = katalog1217Angereichert();
  const neu = new Map(liste(K.ablaeufe).map((a) => [a.id, a]));
  const alt = new Map(liste(KATALOG && KATALOG.ablaeufe).map((a) => [a.id, a]));
  const out = new Map();
  for (const id of ids) {
    const n = id1217(id);
    const a = n ? neu.get(n) : null;
    if (!a) continue;
    if (!out.has(n)) out.set(n, { ...a, alte: [] });
    if (!out.get(n).alte.includes(id) && alt.has(id)) out.get(n).alte.push(id);
  }
  return [...out.values()].filter((a) => !IST_LOHN.test(txt(a.profil)) && !a.paie).map((a) => ({ ...a,
    schritte: liste(a.schritte).map((s) => ({ ...s, alt: a.alte.map((x) => { const t = liste((alt.get(x) || {}).schritte).find((y) => y.gesteId === s.gesteId); return t ? [x, t.nr] : null; }).filter(Boolean) })) }));
}

/** Les objets d'un Ablauf : en 1217, la réunion de ceux de ses ids 1216 (null si aucun n'est lu). */
function objekteVonAblauf(a, objekteVon) {
  if (!Array.isArray(a.alte)) return objekteVon(a.id);
  const teile = a.alte.map((x) => objekteVon(x)).filter(Array.isArray);
  return teile.length ? [...new Set(teile.flat())] : null;
}
/** Les « offen » d'un pas : en 1217, la réunion de ceux de ses pas 1216 (même geste) ; aucun pas 1216 → null (« nicht gelesen »). */
function offenVonSchritt(a, s, offenJeSchritt) {
  if (!Array.isArray(a.alte)) return offenJeSchritt(a.id, s.nr);
  const teile = liste(s.alt).map(([x, nr]) => offenJeSchritt(x, nr)).filter(Array.isArray);
  return teile.length ? [...new Set(teile.flat())] : null;
}

/**
 * Abläufe en cours : pour chaque Ablauf, `objekte` = les ids des objets qui y sont (fonction du domaine, null = non lu).
 * `offenJeSchritt(ablauf, schritt)` → liste d'ids ou null. laufend = nombre d'objets, ou « nicht gelesen ».
 */
export function ablaeufeBauen(ablaeufe, objekteVon, offenJeSchritt = () => null) {
  return ablaeufe.map((a) => {
    const ob = objekteVonAblauf(a, objekteVon);
    return {
      ablaufId: a.id,
      name: txt(a.name),
      laufend: Array.isArray(ob) ? ob.length : NICHT_GELESEN,
      schritte: liste(a.schritte).filter((s) => !IST_LOHN.test(txt(s.gesteId)) && !IST_LOHN.test(txt(s.titel))).map((s) => {
        const o = offenVonSchritt(a, s, offenJeSchritt);
        return { nr: s.nr, titel: txt(s.titel), offen: Array.isArray(o) ? o.length : NICHT_GELESEN };
      }),
      objekte: Array.isArray(ob) ? [...ob].sort() : [],
    };
  });
}

/** Les gestes existants : un par gesteId du catalogue (premier pas qui le porte), avec son lien profond. */
export function gestenBauen(ablaeufe, tabelle, objekteVon) {
  const gesehen = new Map();
  for (const a of ablaeufe) {
    for (const s of liste(a.schritte)) {
      const id = txt(s.gesteId);
      if (!id || IST_LOHN.test(id) || IST_LOHN.test(txt(s.titel))) continue;   // paie : aucun geste de Lohnabzug / Lohn
      const ob = objekteVonAblauf(a, objekteVon);
      const g = gesehen.get(id) || { gesteId: id, titel: txt(s.titel), link: linkVonSchirm(s.schirm, tabelle), fuer: new Set() };
      if (Array.isArray(ob)) for (const o of ob) g.fuer.add(o);
      gesehen.set(id, g);
    }
  }
  // HOTFIX 1219 (PLANSPIEL-3, COORD 09:19) : deux gestes du code au même titre ET au même écran (ex. « Fahrgemeinschafts-Vorschlag
  // ablehnen » : befehle.fahrgemeinschaftAblehnen et fahrgemeinschaft.ablehnen, FgVorschlaege.jsx) ne font qu'UNE ligne pour la
  // personne — la première garde son gesteId, les autres sont dans `auch`. Les intérieurs seulement (clés planspiel:innen_*, AUS).
  const eins = new Map();
  for (const g of [...gesehen.values()].sort((x, y) => x.gesteId.localeCompare(y.gesteId))) {
    const k = `${g.titel}|${g.link || NICHT_GELESEN}`, v = g.titel ? eins.get(k) : null;
    if (v) { v.auch.push(g.gesteId); for (const o of g.fuer) v.fuer.add(o); } else eins.set(g.titel ? k : `#${g.gesteId}`, { ...g, fuer: new Set(g.fuer), auch: [] });
  }
  return [...eins.values()].map(({ auch, ...g }) => ({ ...g, link: g.link || NICHT_GELESEN, fuer: [...g.fuer].sort(), ...(auch.length ? { auch } : {}) }))
    .sort((x, y) => x.gesteId.localeCompare(y.gesteId));
}

/**
 * Les signaux du domaine dans la file passée par l'hôte (`quellen.signale` : [{ code|regel|typ, objektId?, anfrageId?, … }]).
 * `codes` : { code: titel }. `objektVon(eintrag)` → id d'objet ou null. File absente → anzahl « nicht gelesen ».
 */
export function signaleBauen(roh, codes, objektVon) {
  const gelesen = Array.isArray(roh);
  return Object.entries(codes).map(([code, titel]) => {
    const treffer = gelesen ? roh.filter((e) => istObj(e) && txt(e.code || e.regel || e.typ) === code) : [];
    const ob = [...new Set(treffer.map(objektVon).filter(Boolean))].sort();
    return { code, titel, anzahl: gelesen ? treffer.length : NICHT_GELESEN, objekte: ob };
  });
}

/** Tri stable : par art puis id ; liens par von, nach, art. */
export const nachId = (a, b) => (a.art === b.art ? a.id.localeCompare(b.id) : a.art.localeCompare(b.art));
export const nachLink = (a, b) => `${a.von}\u0000${a.nach}\u0000${a.art}`.localeCompare(`${b.von}\u0000${b.nach}\u0000${b.art}`);

/** Le jour ISO (AAAA-MM-JJ) d'une date (ISO ou « JJ.MM.AA(AA) ») ; "" si illisible.
 *  F40 (relecture C2 pose m, B1/B2/B4) : un horodatage ISO qui porte son fuseau (« …T23:00:00.000Z », « …+01:00 ») est
 *  un instant ; son jour est celui de Berlin (le lundi 14.12 rangé « 2026-12-13T23:00:00.000Z » est le 14.12, pas le 13). */
const BERLIN_TAG = (() => { try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }); } catch { return null; } })();
const MIT_ZONE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})$/i;
export function isoTag(roh) {
  const s = txt(roh);
  if (BERLIN_TAG && MIT_ZONE.test(s)) {
    const d = new Date(s);
    if (Number.isFinite(d.getTime())) return BERLIN_TAG.format(d);
  }
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const m = s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4}|\d{2})(?!\d)/);
  if (!m) return "";
  return `${m[3].length === 2 ? 2000 + +m[3] : m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
}

/** L'état des sources : "gelesen" | "nicht gelesen" | "fehler". */
export function quellenStand(quellen, namen) {
  const r = {};
  for (const n of namen) {
    const v = quellen && quellen[n];
    r[n] = v === undefined || v === null ? NICHT_GELESEN : istFehler(v) ? "fehler" : "gelesen";
  }
  return r;
}

/**
 * GARDE COMMUNE DU MOTIF D'ABSENCE (F43 B3, ordre COORD 19.12) — sur le modèle de zentrale.js (« jamais le texte du pas »).
 * Un Ablauf d'absence (Krankmeldung, Urlaub, AU, Arbeitsunfall, Abwesenheit…) ne dit jamais son motif, surtout pas à côté d'un nom :
 * il s'appelle « Abwesenheit », sans pas ni id de modèle. Un seul endroit : tous les lecteurs passent par ici.
 */
const MOTIV_ABWESENHEIT = /abwesen|krank|urlaub|arbeitsunf|\bau[-_ ]?(mahnung|bescheinigung|nachreich|fehlt)/i;
const MOTIV_AU = /\bAU\b/;   // « AU » en capitales seulement (un « au » ordinaire n'en est pas)
export const ABWESENHEIT_TITEL = "Abwesenheit";
/** Vrai si l'un des textes (id du modèle, nom, titre du pas, geste…) désigne un Ablauf d'absence. */
export function istAbwesenheitsAblauf(...texte) {
  return texte.some((t) => { const s = txt(t); return !!s && (MOTIV_ABWESENHEIT.test(s) || MOTIV_AU.test(s)); });
}
/** Le titre à montrer d'un Ablauf : « Abwesenheit » si son titre (ou l'un des `auch` : id, pas…) désigne une absence, sinon le titre. */
export function ablaufTitelSicher(titel, ...auch) {
  return istAbwesenheitsAblauf(titel, ...auch) ? ABWESENHEIT_TITEL : titel;
}
/** Un Ablauf lu (dossier, kette…) rendu sûr : { modellId, name, schritt } → absence : { modellId: null, name: "Abwesenheit", schritt: null }. */
export function ablaufSicher({ modellId = null, name = null, schritt = null } = {}) {
  return istAbwesenheitsAblauf(modellId, name, schritt) ? { modellId: null, name: ABWESENHEIT_TITEL, schritt: null } : { modellId, name, schritt };
}

/** Une entrée de nichtGelesen. */
export const nichtGelesenEintrag = (id) => ({ id, text: nichtGelesenText(id) });   // le mot allemand, jamais la clé (quelleWort.js)

/** Le « Stand » commun : le jour, la KW qui s'en déduit (kw.js), l'état de chaque source. */
export function standBauen(quellen, namen, tag) {
  return { heute: tag || NICHT_GELESEN, kw: (tag && kwVon(tag)) || NICHT_GELESEN, quellen: quellenStand(quellen, namen) };
}

/**
 * Nom de Baustelle (tel que l'écran l'écrit, ex. schichtInfo.baustelle) → baustelleId des Stammdaten.
 * `baustellen` = [{ id, name }] passé par l'hôte ; null si non lu. Comparaison sans casse ni espaces doublés.
 */
export function baustellenIndex(baustellen) {
  if (!Array.isArray(baustellen)) return null;
  const norm = (n) => txt(n).normalize("NFC").toLowerCase().replace(/\s+/g, " ");
  const k = new Map();
  for (const b of baustellen) if (istObj(b) && txt(b.id) && txt(b.name)) k.set(norm(b.name), txt(b.id));
  return (name) => k.get(norm(name)) || null;
}
