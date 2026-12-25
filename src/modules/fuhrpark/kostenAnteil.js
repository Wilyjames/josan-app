// ============================================================
//  EXT-01 · 28.10.2026 — LES COÛTS D'UN VÉHICULE SUIVENT SES JOURS PLANIFIÉS.
//
//  INHABER-ENTSCHEID (28.10.) : « Fahrzeugkosten (Leasing, Reparaturen,
//  Kfz-Ereignisse, …) werden ANTEILIG NACH GEPLANTEN TAGEN der Baustelle
//  belastet, auf der das Fahrzeug im Kasten/Fuhrpark-Periode geplant ist :
//  Monatskosten × (Fahrzeugtage auf Baustelle X / geplante Fahrzeugtage im
//  Monat) ; ungeplante Tage bleiben in der Umlage. »
//
//  Jusqu'ici chaque coût de parc partait `baustelle: null` (statistik/hooks.js
//  `kostenAusFuhrpark`, statistik/sammler.js `kostenAusEreignissen`) et ne
//  rejoignait un chantier que par la Pauschal-Umlage — au prorata des jours de
//  TOUT le monde, que le véhicule y ait roulé ou non.
//
//  LES JOURS D'UN VÉHICULE DANS LE MOIS (une seule autorité, ici) :
//    · « geplant » — tout jour où le véhicule est tenu par quelqu'un (une
//      Fuhrpark-Periode von→bis avec un conducteur), où il roule dans un
//      Kasten (un Einsatz « mit Auto » de son conducteur ce jour-là), ou
//      où une Kraftstoff-Anfrage genehmigt le nomme (le cas MA-VT 2602 du
//      Bildschirmtest : le véhicule de l'Anfrage EST sur ce chantier ce jour-là) ;
//    · « auf Baustelle X » — les jours du Kasten et des Anfragen, avec leur
//      chantier. Un jour sur deux chantiers compte pour moitié à chacun.
//    · un jour planifié sans chantier connu reste dans l'Umlage.
//  Un mois sans aucun jour planifié : rien ne bouge, toute la position reste
//  dans l'Umlage (c'est l'état d'avant, au centime).
//
//  INVARIANTS (banc ext01-fahrzeugkosten-nach-tagen) :
//    Σ parts des chantiers + part d'Umlage = la position d'origine, au centime ;
//    la part d'un chantier n'est JAMAIS aussi dans l'Umlage (la position
//    d'Umlage garde l'id d'origine et ne porte que le reste) ;
//    chaque part porte `fahrzeugAnteil` — le véhicule, le mois et les jours —
//    pour que le clic remonte au véhicule et aux jours.
//
//  CE QUI NE SE RÉPARTIT PAS : une position qui nomme déjà son chantier, une
//  position qu'un humain a tranchée (`manuell` ou `abgelehnt` dans la file du
//  Statistiker, ou une `wirkung` posée sur elle), une position que l'appelant
//  exclut (`ausnehmen`, p. ex. une catégorie réglée « nicht umlegen »).
// ============================================================
import { clean } from "../../lib/format.js";
import { berlinTag, monatZahl } from "../../lib/dates.js";
import { istGenehmigt, anfrageZeitpunkt } from "../kraftstoff/logic.js";
import { fahrzeugFuerMitarbeiterAm } from "./logic.js"; import { zuordnungVon } from "../statistik/kostenFolgt1225.js";

/** Les sources de coût qui SONT un véhicule. Koordinator, 28.10 (FRAGE 1 du
 *  PR #7) : « Eine Kraftstoff-Position mit `fahrzeugId` ohne Baustelle wird
 *  ebenfalls nach Fahrzeugtagen verteilt » — le carburant SANS véhicule reste
 *  pauschal (Wortlaut §64). */
export const FAHRZEUG_KOSTEN_QUELLEN = ["fuhrpark_kosten", "fuhrpark_versicherung", "fuhrpark_ereignis", "kraftstoff_anfrage",
  // Koordinator, 28.10 02:42Z : la Belegdifferenz et la Rückzahlung de la MÊME Anfrage suivent la même règle.
  "kraftstoff_belegdifferenz", "kraftstoff_rueckzahlung", "fuhrpark_lohnabzug"];   // 25.12.2026 : der Abzug vom Lohn liegt auf denselben Baustellen wie sein Bußgeld

const OHNE = "";   // clé du jour planifié sans chantier connu

const isoTag = (x) => {
  if (!x) return null;
  if (x instanceof Date) {
    if (isNaN(x)) return null;
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  }
  const s = String(x);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  return berlinTag(s) || s.slice(0, 10);
};
const bsName = (b) => { const n = clean(b); return n && n !== "—" ? n : OHNE; };

function tageDesMonats(monat) {
  const [j, m] = monat.split("-").map(Number);
  const n = new Date(j, m, 0).getDate();
  return Array.from({ length: n }, (_, i) => `${monat}-${String(i + 1).padStart(2, "0")}`);
}

/** Le mois « AAAA-MM » auquel une position appartient (son Leistungszeitraum
 *  d'abord, sinon son jour). null : pas de mois, pas de répartition. */
export function positionsMonat(kp) {
  const t = isoTag(kp && (kp.monatsposten && kp.von ? kp.von : kp.datum));
  return t && /^\d{4}-\d{2}/.test(t) ? t.slice(0, 7) : null;
}

/**
 * Les jours d'un véhicule dans un mois.
 * @returns {{ geplant: string[], jeBaustelle: Object<string, number>, tage: Object<string, string[]>, ohneBaustelle: number }}
 *   `jeBaustelle` : jours pondérés par chantier (un jour partagé vaut ½) ;
 *   `tage` : les jours (ISO) de chaque chantier, pour la trace.
 */
export function fahrzeugTageImMonat({ fahrzeugId, monat, einsaetze = [], fahrzeuge = [], zuordnungen = [],
  anfragen = [], mitarbeiter = [] } = {}) {
  const leer = { geplant: [], jeBaustelle: {}, tage: {}, ohneBaustelle: 0 };
  if (!fahrzeugId || !/^\d{4}-\d{2}$/.test(String(monat || ""))) return leer;
  const imMonat = (t) => !!t && t.slice(0, 7) === monat;
  const proTag = new Map();   // jour → Set(chantier | OHNE)
  const merke = (t, b) => { if (!proTag.has(t)) proTag.set(t, new Set()); proTag.get(t).add(b); };

  // (1) Fuhrpark-Periode : le véhicule est tenu ce jour-là.
  for (const z of zuordnungen || []) {
    if (!z || z.fahrzeugId !== fahrzeugId || !z.mitarbeiterId) continue;
    const von = isoTag(z.von), bis = z.bis ? isoTag(z.bis) : null;
    if (!von) continue;
    for (const t of tageDesMonats(monat)) if (von <= t && (!bis || t <= bis)) merke(t, OHNE);
  }
  // (2) Kasten : un Einsatz « mit Auto » qui compte, de l'homme qui tient le
  //     véhicule ce jour-là (période historisée, sinon le miroir courant —
  //     même règle que `fahrtenJeFahrzeug`).
  const idVonName = new Map((mitarbeiter || []).map((m) => [String(m.name || "").trim().toLowerCase(), m.id]));
  const spiegel = new Map();
  for (const f of fahrzeuge || []) if (f && f.mitarbeiterId) spiegel.set(f.mitarbeiterId, f.id);
  for (const e of einsaetze || []) {
    if (!e || !e.auto || (e.wirk && e.wirk.zaehlt === false)) continue;
    const t = isoTag(e.date || e.datumIso);
    if (!imMonat(t)) continue;
    const maId = clean(e.maId) || idVonName.get(String(e.name || "").trim().toLowerCase());
    if (!maId) continue;
    const fz = fahrzeugFuerMitarbeiterAm(zuordnungen, maId, t) || spiegel.get(maId);
    if (fz === fahrzeugId) merke(t, bsName(e.baustelle));
  }
  // (3) Kraftstoff-Anfrage genehmigt qui nomme le véhicule et son chantier.
  for (const a of anfragen || []) {
    if (!a || a.fahrzeugId !== fahrzeugId || !istGenehmigt(a.status)) continue;
    const t = isoTag(anfrageZeitpunkt(a));   // le jour de la Schicht, comme la position carburant (R3.4 K2)
    if (!imMonat(t)) continue;
    merke(t, bsName(a.schichtInfo && a.schichtInfo.baustelle));
  }

  const geplant = [...proTag.keys()].sort();
  const jeBaustelle = {}, tage = {};
  let ohneBaustelle = 0;
  for (const t of geplant) {
    const bs = [...proTag.get(t)].filter((b) => b !== OHNE);
    if (!bs.length) { ohneBaustelle += 1; continue; }
    for (const b of bs) {
      jeBaustelle[b] = (jeBaustelle[b] || 0) + 1 / bs.length;
      (tage[b] = tage[b] || []).push(t);
    }
  }
  return { geplant, jeBaustelle, tage, ohneBaustelle };
}

/** Répartit `gesamtCt` selon des poids, au centime, sans perte (plus forts restes). */
function teileCt(gesamtCt, gewichte) {
  const summe = gewichte.reduce((s, g) => s + g, 0);
  if (!(summe > 0)) return gewichte.map(() => 0);
  const roh = gewichte.map((g) => (gesamtCt * g) / summe);
  const teile = roh.map((x) => Math.trunc(x));
  let rest = gesamtCt - teile.reduce((s, x) => s + x, 0);
  const ordnung = roh.map((x, i) => [Math.abs(x - Math.trunc(x)), i]).sort((a, b) => b[0] - a[0]);
  const schritt = Math.sign(rest);
  for (let k = 0; rest !== 0 && k < ordnung.length; k++) { teile[ordnung[k][1]] += schritt; rest -= schritt; }
  return teile;
}

/** Une position véhicule → ses parts de chantier + le reste d'Umlage. */
export function fahrzeugPositionTeilen(kp, plan = {}) {
  const monat = (kp && kp.anteilMonat) || positionsMonat(kp);   // zurückgekommenes Geld : die Fahrzeugtage der Kosten, nicht die des Rückzahlungstags
  const t = fahrzeugTageImMonat({ ...plan, fahrzeugId: kp.fahrzeugId, monat });
  const namen = Object.keys(t.jeBaustelle).sort();
  if (!t.geplant.length || !namen.length) return [kp];
  const gesamtCt = Math.round((+kp.betrag || 0) * 100);
  const gewichte = [...namen.map((n) => t.jeBaustelle[n]), t.ohneBaustelle];
  const teile = teileCt(gesamtCt, gewichte);
  const fz = (plan.fahrzeuge || []).find((f) => f && f.id === kp.fahrzeugId) || null;
  const kennzeichen = (fz && fz.kennzeichen) || kp.fahrzeugId;
  const n = t.geplant.length;
  const zahl = (x) => String(Math.round(x * 10) / 10).replace(".", ",");
  const out = namen.map((name, i) => ({
    ...kp,
    id: `${kp.id}:fz:${name}`,
    betrag: teile[i] / 100,
    baustelle: name,
    verteilungsregel: "direkt",
    posten: "fahrzeug",
    bezeichnung: `Fahrzeug ${kennzeichen} — ${clean(kp.bezeichnung) || kp.kategorie || "Kosten"}`
      + ` (${zahl(t.jeBaustelle[name])} von ${n} Fahrzeugtagen ${monatZahl(monat)})`,
    fahrzeugAnteil: { fahrzeugId: kp.fahrzeugId, kennzeichen, monat, baustelle: name,
      tage: t.tage[name], tageBaustelle: t.jeBaustelle[name], tageGeplant: n,
      gesamtBetrag: gesamtCt / 100, ursprungId: kp.id },
  })).filter((p) => p.betrag !== 0);
  const umlageCt = teile[teile.length - 1];
  if (umlageCt !== 0) out.push({ ...kp, betrag: umlageCt / 100,
    fahrzeugAnteil: { fahrzeugId: kp.fahrzeugId, kennzeichen, monat, baustelle: null,
      tageOhneBaustelle: t.ohneBaustelle, tageGeplant: n, gesamtBetrag: gesamtCt / 100, ursprungId: kp.id } });
  return out;
}

/**
 * Applique la règle du 28.10 à une liste de positions de coût.
 * @param positionen  la liste consolidée (alleKosten, déjà dépliée)
 * @param plan        { einsaetze, fahrzeuge, zuordnungen, anfragen, mitarbeiter }
 * @param opt.decisions  les décisions du Statistiker, par id de position
 * @param opt.ausnehmen  (kp) => true pour laisser une position telle quelle
 */
export function fahrzeugKostenAnteilig(positionen = [], plan = {}, { decisions = {}, ausnehmen = null } = {}) {
  const out = [];
  for (const kp of positionen || []) {
    const d = kp && zuordnungVon(decisions, kp);
    const teilbar = kp && kp.fahrzeugId && FAHRZEUG_KOSTEN_QUELLEN.includes(kp.quelle)
      && !clean(kp.baustelle) && !clean(kp.zielAnr) && !kp.wirkung
      && !(Array.isArray(kp.aufteilung) && kp.aufteilung.length)
      && !(d && (d.status === "manuell" || d.status === "abgelehnt"))
      && kp.satzModus !== "satz"
      && !(ausnehmen && ausnehmen(kp));
    if (!teilbar) { out.push(kp); continue; }
    out.push(...fahrzeugPositionTeilen(kp, plan));
  }
  return out;
}

/** La trace lisible d'une part (le « Klick → Fahrzeug + Tage »). */
export function fahrzeugAnteilText(kp) {
  const a = kp && kp.fahrzeugAnteil;
  if (!a) return "";
  if (!a.baustelle) return `${a.kennzeichen} · ${a.monat} · ${a.tageOhneBaustelle} von ${a.tageGeplant} Fahrzeugtagen ohne Baustelle (Umlage)`;
  return `${a.kennzeichen} · ${a.baustelle} · ${a.monat} · Tage: ${(a.tage || []).map((t) => t.slice(8, 10) + "." + t.slice(5, 7) + ".").join(", ")}`;
}

/** La ligne de la Herkunft (Statistik, R3.4 S4) pour une part de véhicule :
 *  le véhicule, sa part des jours planifiés du mois, et ces jours. */
export function fahrzeugHerkunftText(a) {
  if (!a) return "";
  const n = String(Math.round((+a.tageBaustelle || 0) * 10) / 10).replace(".", ",");
  const tage = (a.tage || []).map((t) => t.slice(8, 10) + "." + t.slice(5, 7) + ".").join(", ");
  return `🚗 ${a.kennzeichen} · ${n} von ${a.tageGeplant} Fahrzeugtagen ${a.monat}${tage ? " · Tage: " + tage : ""}`;
}
