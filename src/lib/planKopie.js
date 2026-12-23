// ============================================================
//  07.11.2026 · HOTFIX « PLAN SENDEN » — LE JUGE PAR PERSONNE ET LA COPIE.
//
//  CONSTAT PROD (KW46) : un homme reçoit son plan et confirme ; six minutes
//  plus tard l'Einsatzleitung retire UN COLLÈGUE du même Kasten. Le tampon
//  `stand` est posé par Kasten-JOUR (lib/planStand.js) et compte toutes les
//  lignes : la journée entière passe pour « changée après l'envoi », et
//  `zelleSichtbar` vide les cases de l'homme dont RIEN n'a changé.
//
//  LE JUGE, PAR PERSONNE : pour un Mitarbeiter, une Schicht a changé
//  seulement si change ce que LUI voit — la case du jour (heure, Kunde,
//  Baustelle/titre, Treffpunkt, Ansprechpartner, numéros, statut, Zusatz,
//  marques), l'adresse et le numéro du Kasten, et SA ligne (nom, fonction,
//  voiture, Zweitfunktion). Jamais la ligne d'un collègue, jamais le
//  matériel ni le Nachweis (que le Mitarbeiter saisit lui-même en partie),
//  jamais les identifiants (maId), jamais la date `stand`.
//
//  LA COPIE : « Plan senden » garde, pour chaque homme servi et chaque case
//  qui le porte, ce contenu-là (planKopieForm.js, index 17 du jour). Le monde
//  du Mitarbeiter, la ligne Plan senden et le juge du serveur la lisent :
//    · contenu actuel = copie  → il voit la case, telle quelle ;
//    · contenu actuel ≠ copie  → il voit LA COPIE (ce qu'il a reçu), et il est
//                                « veraltet » jusqu'au prochain envoi ;
//    · pas de copie            → case ajoutée après l'envoi : invisible.
// ============================================================
import { schichtInhalt } from "./planStand.js";
import { namensSchluessel } from "./format.js";
import { kopieNormalisieren } from "./planKopieForm.js"; import { schalterAn } from "./schalterKarte.js";

const nk = (x) => namensSchluessel(x || "");

/** Ce que l'homme de clé `k` voit de la Schicht (bloc `b`, jour `d`), ou
 *  `null` s'il n'est pas sur cette case. Forme de `packWeek`, comparable. */
export function personInhalt(b, d, k) {
  if (!k) return null;
  const s = schichtInhalt(b, d);
  if (!s) return null;
  const r = [];
  for (const c of s.p) {
    if (!Array.isArray(c)) continue;
    if (![c[1], c[2]].some((n) => n && nk(n) === k)) continue;
    r.push([c[0] || "", c[1] || "", c[2] || "", c[3] || "", c[6] || ""]);
  }
  if (!r.length) return null; const mat = schalterAn(MATERIAL_VERALTET_SCHALTER) ? { mv: 1, m: (s.m || []).map((x) => JSON.stringify(x)).sort().map((x) => JSON.parse(x)) } : null;   // HF12 : sous AN, le matériel du jour (trié) et la marque `mv`
  return {
    z: s.zelle, t: s.titel || "", a: s.a || "", rn: s.rn || "",
    r: r.map((x) => JSON.stringify(x)).sort().map((x) => JSON.parse(x)), ...(mat || {}),
  };
}
/** HF12 (17.11.2026) · `plan:material_veraltet` = "an" (clé neuve, AUS) : le matériel du jour entre dans ce que l'homme a reçu — un changement de matériel repart avec « Plan senden ». Une copie SANS la marque `mv` (posée clé éteinte) se compare sans le matériel : ni l'allumage ni le retour arrière ne périment personne. */ export const MATERIAL_VERALTET_SCHALTER = "plan:material_veraltet"; const ohneMaterial = (x) => { if (!x || typeof x !== "object" || !("mv" in x || "m" in x)) return x; const { mv, m, ...rest } = x; return rest; };
/** 23.12.2026 : die Rechnungs-Nr. des Kastens (`rn`) ist keine Änderung für den Mitarbeiter. Eine Rechnung zuzuordnen machte den Plan der ganzen Gruppe « veraltet » und öffnete alte Absagen wieder. */ const ohneRechnungsNr = (x) => (x && x.rn ? { ...x, rn: "" } : x);
export const inhaltGleich = (a, b) => { a = ohneRechnungsNr(a); b = ohneRechnungsNr(b); if (!(a && a.mv && b && b.mv)) { a = ohneMaterial(a); b = ohneMaterial(b); } return JSON.stringify(inhaltStabil(a || null)) === JSON.stringify(inhaltStabil(b || null)); };   // F-PLAN-09 (11.11.2026) : la copie relue du jsonb a ses clés réordonnées par Postgres — l'ordre des clés ne compte plus, celui des tableaux si (inhaltStabil, fin du fichier)

/** L'entrée de copie de l'homme `k` pour ce jour, si elle vaut pour CE sid. */
export function kopieVon(D, k) {
  if (!D || !k || !D.sid) return null;
  const g = kopieNormalisieren(D.gesendet, D.sid);
  return (g && g[k]) || null;
}

/** L'homme `k` a-t-il reçu cette semaine SOUS LE RÉGIME DE LA COPIE ?
 *  (au moins une copie à lui, quelque part dans la semaine). */
export function hatKopieInWoche(week, k) {
  for (const b of (week && week.blocks) || []) {
    for (const D of (b && b.days) || []) if (kopieVon(D, k)) return true;
  }
  return false;
}

/** « Plan senden » : la semaine où chaque homme de `namen` porte la copie de
 *  CE qu'il voit maintenant, case par case ; ses copies de cases qu'il a
 *  quittées tombent. Les copies des autres hommes ne bougent pas : leur envoi
 *  reste valide. `ohne` (A1 23.12) : « clé|sid » des Schichten RETENUES à
 *  l'envoi (Nachweis échu) : elles gardent la copie d'avant, ou aucune. Fonction pure. */
export function kopieStempeln(week, namen, am, ohne = null) {
  if (!week || !Array.isArray(week.blocks) || !am) return week;
  const keys = [...new Set((namen || []).map(nk).filter(Boolean))];
  if (!keys.length) return week;
  const blocks = week.blocks.map((b) => {
    if (!b || !Array.isArray(b.days)) return b;
    const days = b.days.map((D, d) => {
      if (!D || typeof D !== "object" || !D.sid) return D;
      const g = { ...(kopieNormalisieren(D.gesendet, D.sid) || {}) };
      for (const k of keys) {
        if (ohne && ohne.has(`${k}|${D.sid}`)) continue;
        const i = personInhalt(b, d, k);
        if (i) g[k] = { s: D.sid, am, i }; else delete g[k];
      }
      //  Vide = EXPLICITEMENT vide ({}), pour qu'aucune base ancienne ne la
      //  ressuscite à l'écriture (planung.js, kopieTragen).
      return { ...D, gesendet: g };
    });
    return { ...b, days };
  });
  return { ...week, blocks };
}

/** La copie ne s'écrit pas depuis un écran : la porte d'écriture la reprend
 *  de la semaine de base (même doctrine que `stand` : « la date que l'écran
 *  envoie n'est jamais crue »). Un jour qui porte la clé `gesendet` (même
 *  vide) la garde : c'est l'envoi, ou une semaine déjà rebâtie sur le
 *  serveur. Un jour sans la clé reprend celle de la base, par sid. */
export function kopieTragen(basis, neu) {
  if (!neu || !Array.isArray(neu.blocks) || !basis || !Array.isArray(basis.blocks)) return neu;
  const vorher = new Map();
  for (const b of basis.blocks) for (const D of (b && b.days) || []) {
    const g = D && D.sid ? kopieNormalisieren(D.gesendet, D.sid) : null;
    if (g) vorher.set(D.sid, g);
  }
  if (!vorher.size) return neu;
  let geaendert = false;
  const blocks = neu.blocks.map((b) => {
    if (!b || !Array.isArray(b.days)) return b;
    let bg = false;
    const days = b.days.map((D) => {
      if (!D || typeof D !== "object" || "gesendet" in D || !D.sid || !vorher.has(D.sid)) return D;
      bg = true;
      return { ...D, gesendet: vorher.get(D.sid) };
    });
    if (!bg) return b;
    geaendert = true;
    return { ...b, days };
  });
  return geaendert ? { ...neu, blocks } : neu;
}

/** La semaine `ziel` portant, jour par jour (par sid), la copie de `quelle` ;
 *  un jour que `quelle` ne connaît pas reçoit une copie explicitement vide. */
export function kopieAus(quelle, ziel) {
  if (!ziel || !Array.isArray(ziel.blocks)) return ziel;
  const q = new Map();
  for (const b of (quelle && quelle.blocks) || []) for (const D of (b && b.days) || []) {
    if (D && D.sid) q.set(D.sid, kopieNormalisieren(D.gesendet, D.sid) || {});
  }
  return {
    ...ziel,
    blocks: ziel.blocks.map((b) => (b && Array.isArray(b.days)
      ? { ...b, days: b.days.map((D) => (D && typeof D === "object" && D.sid
        ? { ...D, gesendet: q.get(D.sid) || {} } : D)) }
      : b)),
  };
}

const ZELLE_FELDER = ["uhrzeit", "kunde", "anr", "ln", "lo", "re", "status", "kritisch", "tp", "ap", "pnr", "shareId", "sap"];

/** La case du jour telle que l'homme l'a REÇUE (champs de `i.z`), posée sur
 *  le jour actuel (sid, stand et copie gardés). */
export function tagAusKopie(D, i) {
  const z = (i && Array.isArray(i.z)) ? i.z : [];
  const T = { ...(D || {}) };
  ZELLE_FELDER.forEach((f, n) => { T[f] = z[n] || ""; });
  if (z[13]) T.z = z[13]; else delete T.z;
  if (z[14]) T.marken = z[14]; else delete T.marken;
  return T;
}

/** SA ligne telle qu'il l'a reçue : la ligne de la copie qui porte les mêmes
 *  noms, sinon la première. */
export function zeileAusKopie(z, i) {
  const r = (i && Array.isArray(i.r)) ? i.r : [];
  const gleich = r.find((x) => (x[1] || "") === (z.gemeldet || "") && (x[2] || "") === (z.abgerechnet || "")) || r[0];
  if (!gleich) return z;
  const out = { ...z, funktion: gleich[0] || "", gemeldet: gleich[1] || "", abgerechnet: gleich[2] || "", auto: gleich[3] || "" };
  if (gleich[4]) out.zweitfunktion = gleich[4]; else delete out.zweitfunktion;
  return out;
}

/** F-PLAN-09 : la même valeur, clés d'objet triées (récursif) ; tableaux dans leur ordre ; toJSON respecté (Date). */
function inhaltStabil(v) {
  if (v && typeof v.toJSON === "function") v = v.toJSON();
  if (Array.isArray(v)) return v.map(inhaltStabil);
  if (v && typeof v === "object") return Object.keys(v).sort().reduce((o, k) => { o[k] = inhaltStabil(v[k]); return o; }, {});
  return v;
}
