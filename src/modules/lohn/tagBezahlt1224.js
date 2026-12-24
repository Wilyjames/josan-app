// ZWILLING-LOHN 1224 (Z4, trou soupçonné par A6 le 24.12, prouvé) — « LES AUTRES HEURES DU JOUR », TELLES QUE LA PAIE LES COMPTE.
//  Un décompte sous 8 heures retire le complément au minimum du jour : l'écran Zeiterfassung demande donc un motif. Mais il additionnait TOUTES les Schichten du jour,
//  aussi celles que la paie ne paie pas (pas confirmées, refusées, à venir, en double) : un jour de 2:45 passait pour un jour plein, et le complément tombait sans que personne le dise.
//  Lu seulement quand le formulaire est ouvert ET qu'une autre Schicht existe ce jour-là. Pas lu = 0 autre minute : on demande le motif, on ne se tait pas.
import { sGetStand } from "../../lib/storage.js";
import { isoDay } from "../../lib/dates.js";
import { namensSchluessel } from "../../lib/format.js";
import { lohnVoll, normSd } from "../../lib/lohn.js";
import { befundKarte } from "../zeitbefund/leser.js";
import { eKey } from "../zeitbefund/adapter.js";
import { mindestZeileIstBuero, statusMapAlle } from "./logic.js";
import { lohnEinsaetzeAus, lohnMonatKonfig, lohnZaehltMarkiert } from "./lohnMonatQuelle.js";
import { statusMapMitAbrechnung, statusMapMitIst } from "./istGilt.js";

/** Les Einsätze d'une semaine, marqués comme au Lohn-Monat (`lohnZaehltNicht` = pas payé). */
export function wocheMarkiert({ week, sd, konfig, conf = null, conf2 = null, ist = null, zusatz = null }) {
  const data = { weeks: [week], stammdaten: sd };
  const karte = konfig.nurBestaetigt ? statusMapMitAbrechnung(statusMapMitIst(statusMapAlle(data, conf || {}, conf2 || {}), ist || {}), zusatz || {}, data) : null;
  return lohnZaehltMarkiert(lohnEinsaetzeAus(data), konfig, karte);
}
/** @returns { minuten, baustelle } les autres Schichten payées de cette personne ce jour-là ; `baustelle` : l'une d'elles est sur un chantier (c'est elle qui ouvre le minimum de 8 heures) */
export function andereBezahlt({ einsaetze, befund, sd, tag, person, istKey }) {
  const name = namensSchluessel(person && person.name), maId = (person && person.maId) || null;
  // une seconde ligne de la même personne dans la même case n'est pas une autre Schicht (l'écran la fond déjà, clause 311)
  const kasten = (id) => String(id).replace(/_\d+$/, "");
  let l = einsaetze.filter((e) => kasten(e.id) !== kasten(istKey) && !e.lohnZaehltNicht && e.date && isoDay(e.date) === tag && namensSchluessel(e.name) === name);
  const ids = new Set(l.map((e) => e.maId).filter(Boolean)); if (maId) ids.add(maId);
  if (ids.size > 1) l = l.filter((e) => e.maId === maId);   // un nom porté par deux fiches : la sienne seulement
  let minuten = 0, baustelle = false;
  for (const e of l) { const m = lohnVoll(sd, e, e.date, befund.istFuer(e)).net || 0; minuten += m; if (m > 0 && !mindestZeileIstBuero(e)) baustelle = true; }
  return { minuten, baustelle };
}

/** Lit la semaine de la Schicht et les magasins de la paie ; une lecture tombée remonte. */
export async function andereBezahltLesen(z, lies = sGetStand, wochen = null) {
  const o = z.ort; if (!o || !o.weekTag) return null;
  const wert = async (k, leer) => { const r = await lies(k, leer); if (r.gefallen) throw new Error("nicht gelesen: " + k); return r.wert; };
  const holen = wochen || (await import("../../data/repositories/planung.js")).wochenLesen;
  const [[week], roh, konfig, conf, conf2, ist, anwesen, durchfuehrung, antraege, zusatz] = await Promise.all([holen([o.weekTag], { werfen: true }), wert("app:stammdaten", {}), wert("state:lohnkonfig", {}),
    wert("state:conf", {}), wert("state:conf2", {}), wert("state:ist", {}), wert("state:anwesen", {}), wert("state:durchfuehrung", {}), wert("state:antraege", []), wert("state:zeitbefunde", null)]);
  if (!week) return null;
  const sd = normSd(roh || {}), einsaetze = wocheMarkiert({ week, sd, konfig: lohnMonatKonfig(konfig || {}), conf, conf2, ist, zusatz });
  return andereBezahlt({ einsaetze, befund: befundKarte({ anwesen, ist, durchfuehrung, antraege, conf: conf2, zusatz }), sd, tag: z.tag, person: z.person, istKey: eKey(o.weekTag, o.bi, o.d, o.pi) });
}
