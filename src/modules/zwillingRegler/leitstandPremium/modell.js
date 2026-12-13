// ============================================================
//  Z1 · Leitstand ULTRA PREMIUM (13.12.2026) — le modèle (pur). Les MÊMES calculs que la vue de fix2 (LeitstandAnsicht) :
//  ketteVoll, bedingungenMessen, sollJeGliederVoll, ausnahmen, profilSollAusGesamt, zustandKacheln — ici réunis en une
//  fonction, plus la phrase du héros et l'âge de chaque exception (jamais inventé : sans date, rien).
// ============================================================
import { dayDate, isoDay } from "../../../lib/dates.js";
import { bedingungenMessen, bedingungsEinsaetze } from "../stundenKette.js";
import { wahrheitAn } from "../kettePremium/wahrheit.js";
import { katalogProfileFuerRegel } from "../stand.js";
import { ketteVoll, anteileAusHistorie, sollJeGliederVoll, profilSollAusGesamt } from "../leitstand/kette.js";
import { ausnahmen, zustandKacheln, zeitraumFenster, ausnahmenDeckel } from "../leitstand/ausnahmen.js";
import { aeltesterFall, alterText } from "../q6/alter.js";
import { q1Rechnen } from "../q1Konzept/rechnen.js";   // Q1 (zwilling:q1_konzept_1213) ; AUS : null

const isoVonWoche = (w) => { const m = w && w.monday ? dayDate(w.monday, 0) : null; return m ? isoDay(m) : ""; };

/** Le Leitstand d'une période : null sans plan lu. */
export function leitstandRechnen(daten, faelle = [], heute, zeitraum = "woche") {
  if (!daten || !Array.isArray(daten.weeks)) return null;
  const fenster = zeitraumFenster(zeitraum, heute);
  const w = daten.weeks.filter((x) => isoVonWoche(x) === fenster.montag);
  const v = ketteVoll(w, { lnState: daten.lnState, istState: daten.istState, projekte: daten.projekte, bis: fenster.bis, stand: daten.stand, vorschau: fenster.vorschau, wahr: daten.wahr || null, historie: daten.historie });   // ligne 44 : le même chemin que le Leitstand classique · MESURE ligne 53 : historie
  const q1 = q1Rechnen(daten, faelle, v, heute);
  const fq = q1 ? q1.faelle : faelle;
  // HF1 ligne C #34 (fix:stundenkette_wahrheit_1213) : les conditions sur les 4 semaines À VENIR (hier : jours échus) ; Vorwoche rejouée
  const bed = bedingungenMessen(fq, wahrheitAn() && zeitraum !== "vorwoche" ? bedingungsEinsaetze(daten.weeks, heute, { lnState: daten.lnState, stand: daten.stand || null }) : v.einsaetze);
  const soll = sollJeGliederVoll(daten.soll ? daten.soll.soll : [], anteileAusHistorie(daten.historie ? daten.historie.zeilen : []), { gemessen: v.gemessen, ...(q1 ? { fristen: q1.fristen, vertrag: q1.vertrag } : {}) });
  const aus = ausnahmen(fq, { einsaetze: v.einsaetze, fenster, deckel: ausnahmenDeckel(v.kette), katalogProfile: (regel) => katalogProfileFuerRegel(regel), engpass: q1 ? q1.engpass : null })
    .map((a) => { const seit = aeltesterFall(faelle, a.regel); return { ...a, seit, alter: alterText(seit, heute) }; });
  const gewichte = profilSollAusGesamt(v.kette, soll, q1 ? [...bed, q1.organisation] : bed, { leitung: daten.soll ? daten.soll.soll : null });   // HF1 ligne 13 : Soll des conditions
  return { ...v, fenster, bed, soll, aus, gewichte, kacheln: zustandKacheln({ kette: v.kette, bed, aus }), ...(q1 ? { bilanz: q1.bilanz } : {}) };
}

/** La phrase du héros : { satz, ton } — le goulot et ce qu'il coûte, ou « die Kette hält ». */
export function heldSatz(r) {
  if (!r) return null;
  const k = r.kette;
  const basis = k.glieder[0] && k.glieder[0].gemessen ? k.glieder[0].wirksam : null;
  const eng = k.engpass ? k.glieder[k.engpass - 1] : null;
  if (basis == null) return { art: "leer", basis: null, luecke: null, eng: null };
  // ligne 44 (fix:stundenkette_wahrheit_1213, repris par MESURE) : ce qui est encore offen au dernier maillon mesuré n'est pas
  // « arrivé » — le chiffre du héros = la part PROUVÉE au bout de la chaîne ; « die Kette hält » ne se dit pas tant que des
  // heures sont offen. AUS (aucun offen posé) : la phrase d'hier.
  const gem = k.glieder.filter((g) => g.gemessen);
  const letzte = gem.length ? gem[gem.length - 1] : null;
  if (wahrheitAn() && letzte && letzte.offen > 0) {
    const ende = typeof letzte.ist === "number" ? letzte.ist : Math.max(0, (letzte.wirksam || 0) - letzte.offen);
    return { art: eng ? "engpass" : "offen", basis, luecke: k.luecke, eng, offen: letzte.offen, anteil: basis > 0 ? Math.max(0, Math.min(1, ende / basis)) : null };
  }
  return { art: eng ? "engpass" : "ok", basis, luecke: k.luecke, eng, anteil: basis > 0 && k.luecke != null ? Math.max(0, 1 - k.luecke / basis) : null };
}
