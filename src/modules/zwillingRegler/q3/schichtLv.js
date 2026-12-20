// ============================================================
//  Z1 · Q3 · ligne 167 (13.12.2026, clé zwilling:q3_konzept_1213 ; AUS : rien n'est appelé) — « une Schicht relie personne,
//  chantier, position LV, LN et heures ». Le maillon qui manquait : la POSITION DU LV d'une Schicht du plan.
//  Aucune règle neuve, la composition de celles de l'app :
//   · le projet : gehoertZuProjekt (Projekt-Nr, puis A-Nummer, puis Baustelle rattachée à la main — jamais le Kunde seul) ;
//   · le Los : losFuerLn (le seul Los, sinon le seul dont le Zeitraum contient le jour) ;
//   · la lettre du LN : la surcharge de la Schicht (perDay.lnwBuchstabe), sinon rollenCodeFuer(Kunde réglé, fonction) — la
//     même porte que la Vorbereitung du LN ; un Kunde sans décision inscrite = pas de lettre (jamais devinée) ;
//   · la position : ABRUF_TABELLE (décision 102), K → 01.02 sous projekte:ln_stand_massgeblich_1211 seulement ;
//   · présente dans le LV du Los, sinon « nicht im LV ».
//  Une source non lue = « nicht gemessen », jamais un zéro. Module PUR : aucune lecture, aucune date du jour, aucun calcul de paie.
// ============================================================
import { weekEinsaetzeLage as weekEinsaetze } from "../../../lib/weekEinsaetzeLage.js";   // fix:v2_lage_schnell3_1220 (AUS : weekEinsaetze de woche.js)
import { istKeinName } from "../../../lib/dispo/wocheErsetzenPlan.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { gehoertZuProjekt } from "../../projekte/logic.js";
import { losFuerLn } from "../../projekte/lnStandMassgeblich.js";
import { kundeEntscheidung, rollenCodeFuer } from "../../../lib/kunden.js";
import { ABRUF_TABELLE, K_BUEP_GRUPPE, kBuepAn, posNr } from "../../../lib/lv/lnAbrufTabelle.js";

const txt = (v) => (v == null ? "" : String(v).trim());

/** Les motifs, en allemand, tels que l'écran les montre. */
export const LV_GRUND = Object.freeze({
  kein_projekt: "Keinem Projekt zugeordnet",
  mehrere_projekte: "Mehreren Projekten zugeordnet",
  kein_los: "Los nicht eindeutig",
  kein_lv: "LV des Loses nicht erfasst",
  kunde_offen: "Kunde ohne LN-Vorlage",
  buchstabe_fehlt: "LN-Buchstabe fehlt",
  ohne_position: "Buchstabe ohne LV-Position",
  nicht_im_lv: "Position nicht im LV des Loses",
});

const LN_TEXT = Object.freeze({ akzeptiert: "LN unterschrieben", unterschrieben: "LN unterschrieben", abgeleitet: "LN unterschrieben",
  geprueft: "LN geprüft", abgelehnt: "LN abgelehnt" });

/** Le texte du LN d'une Schicht : lu ou non, sans jamais montrer un code brut. */
export function lnText(ln, lnGelesen) {
  if (!lnGelesen) return "LN nicht gelesen";
  if (!ln || !ln.st) return "kein LN";
  return LN_TEXT[ln.st] || "LN in Arbeit";
}

/** La position d'UNE lettre (décision 102). → { position } | { grund } */
export function positionFuerBuchstabe(b) {
  const L = txt(b).toUpperCase();
  if (!L) return { grund: "buchstabe_fehlt" };
  const g = L === "K" ? (kBuepAn() ? K_BUEP_GRUPPE : null) : ABRUF_TABELLE[L] || null;
  return g && g.stunden ? { position: g.stunden } : { grund: "ohne_position" };
}

/**
 *  Le lien d'UNE Schicht. `e` : un Einsatz de weekEinsaetze ; `lnwBuchstabe` : la surcharge de la cellule ; `projekte` : la liste
 *  (null = non lue) ; `sd` : les Stammdaten (null = non lus).
 *  → { gemessen, projekt, los, buchstabe, position, grund }
 */
export function schichtLv(e, iso, { lnwBuchstabe = "", projekte = null, sd = null } = {}) {
  if (!Array.isArray(projekte)) return { gemessen: false, projekt: null, los: null, buchstabe: null, position: null, grund: null };
  const treffer = projekte.filter((p) => p && !p.geloescht && !p.archiviert && gehoertZuProjekt(p, e));
  const aus = { gemessen: true, projekt: null, los: null, buchstabe: null, position: null, grund: null };
  if (!treffer.length) return { ...aus, grund: "kein_projekt" };
  if (treffer.length > 1) return { ...aus, grund: "mehrere_projekte" };
  const p = treffer[0];
  aus.projekt = txt(p.titel) || txt(p.pnr) || "Projekt";
  const los = losFuerLn(p, { zeitraum: { von: iso } });
  if (!los) return { ...aus, grund: "kein_los" };
  aus.los = txt(los.projektNr) || txt(los.titel) || txt(los.id) || null;
  // la lettre : la décision humaine sur la Schicht d'abord, puis la table du Kunde réglé (jamais la proposition incertaine)
  let b = txt(lnwBuchstabe).toUpperCase();
  if (!b) {
    if (sd == null) return { ...aus, gemessen: false };
    const k = kundeEntscheidung(sd, txt(e.kunde));
    if (!k || !k.geregelt || !k.kunde) return { ...aus, grund: "kunde_offen" };
    const r = rollenCodeFuer(k.kunde, e.funktion);
    if (!r || !r.bekannt || !r.code) return { ...aus, grund: "buchstabe_fehlt" };
    b = txt(r.code).toUpperCase();
  }
  aus.buchstabe = b;
  const pos = positionFuerBuchstabe(b);
  if (!pos.position) return { ...aus, grund: pos.grund };
  aus.position = pos.position;
  if (!Array.isArray(los.positionen) || !los.positionen.length) return { ...aus, grund: "kein_lv" };
  const imLv = new Set(los.positionen.map((x) => posNr(x && typeof x === "object" ? x.nr : x)).filter(Boolean));
  return imLv.has(posNr(pos.position)) ? aus : { ...aus, grund: "nicht_im_lv" };
}

/**
 *  Les Schichten nommées d'une Baustelle jusqu'à `heute` (le même périmètre que le drill-down du Leitstand), chacune reliée.
 *  → { gemessen, zeilen: [{ id, iso, name, funktion, stunden, ln, lv }], zugeordnet, stundenZugeordnet, stundenGesamt }
 */
export function schichtenMitLv({ weeks, baustelle, heute = "", projekte = null, sd = null, lnState = null } = {}) {
  const lnGelesen = !!(lnState && typeof lnState === "object");
  const zeilen = [];
  for (const week of Array.isArray(weeks) ? weeks : []) {
    if (!week || !Array.isArray(week.blocks)) continue;
    for (const e of weekEinsaetze(week)) {
      if (!e || istKeinName(e.name) || txt(e.baustelle) !== txt(baustelle)) continue;
      const d = dayDate(week.monday, e.tag);
      const iso = d ? isoDay(d) : "";
      if (!iso || (heute && iso > heute)) continue;
      const pers = week.blocks[e.block] && week.blocks[e.block].pers && week.blocks[e.block].pers[e.pi];
      const pd = (pers && pers.perDay && pers.perDay[e.tag]) || {};
      const rec = lnGelesen ? lnState[`${e.weekTag}|${e.block}|${e.tag}`] : null;
      zeilen.push({ id: e.id, iso, name: txt(e.name), funktion: txt(e.funktion), stunden: Math.round(((Number(e.net) || 0) / 60) * 10) / 10,
        ln: lnText(rec && typeof rec === "object" ? { st: txt(rec.st) } : null, lnGelesen),
        lv: schichtLv(e, iso, { lnwBuchstabe: pd.lnwBuchstabe, projekte, sd }) });
    }
  }
  zeilen.sort((a, b) => (a.iso < b.iso ? 1 : a.iso > b.iso ? -1 : a.name.localeCompare(b.name, "de")));
  const gemessen = Array.isArray(projekte);
  const zu = zeilen.filter((z) => z.lv.position && !z.lv.grund);
  const summe = (l) => Math.round(l.reduce((s, z) => s + z.stunden, 0) * 10) / 10;
  return { gemessen, zeilen, zugeordnet: zu.length, stundenZugeordnet: summe(zu), stundenGesamt: summe(zeilen) };
}
