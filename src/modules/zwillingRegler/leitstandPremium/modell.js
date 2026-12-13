// ============================================================
//  Z1 · Leitstand ULTRA PREMIUM (13.12.2026) — le modèle (pur). Les MÊMES calculs que la vue de fix2 (LeitstandAnsicht) :
//  ketteVoll, bedingungenMessen, sollJeGliederVoll, ausnahmen, profilSollAusGesamt, zustandKacheln — ici réunis en une
//  fonction, plus la phrase du héros et l'âge de chaque exception (jamais inventé : sans date, rien).
// ============================================================
import { dayDate, isoDay } from "../../../lib/dates.js";
import { bedingungenMessen } from "../stundenKette.js";
import { katalogProfileFuerRegel } from "../stand.js";
import { ketteVoll, anteileAusHistorie, sollJeGliederVoll, profilSollAusGesamt } from "../leitstand/kette.js";
import { ausnahmen, zustandKacheln, zeitraumFenster } from "../leitstand/ausnahmen.js";
import { aeltesterFall, alterText } from "../q6/alter.js";

const isoVonWoche = (w) => { const m = w && w.monday ? dayDate(w.monday, 0) : null; return m ? isoDay(m) : ""; };

/** Le Leitstand d'une période : null sans plan lu. */
export function leitstandRechnen(daten, faelle = [], heute, zeitraum = "woche") {
  if (!daten || !Array.isArray(daten.weeks)) return null;
  const fenster = zeitraumFenster(zeitraum, heute);
  const w = daten.weeks.filter((x) => isoVonWoche(x) === fenster.montag);
  const v = ketteVoll(w, { lnState: daten.lnState, istState: daten.istState, projekte: daten.projekte, bis: fenster.bis, stand: daten.stand, vorschau: fenster.vorschau, historie: daten.historie, ...(daten.wahr ? { wahr: daten.wahr } : {}) });   // MESURE · ligne 44
  const bed = bedingungenMessen(faelle, v.einsaetze);
  const soll = sollJeGliederVoll(daten.soll ? daten.soll.soll : [], anteileAusHistorie(daten.historie ? daten.historie.zeilen : []), { gemessen: v.gemessen });
  const aus = ausnahmen(faelle, { einsaetze: v.einsaetze, katalogProfile: (regel) => katalogProfileFuerRegel(regel) })
    .map((a) => { const seit = aeltesterFall(faelle, a.regel); return { ...a, seit, alter: alterText(seit, heute) }; });
  const gewichte = profilSollAusGesamt(v.kette, soll, bed);
  return { ...v, fenster, bed, soll, aus, gewichte, kacheln: zustandKacheln({ kette: v.kette, bed, aus }) };
}

/** La phrase du héros : { satz, ton } — le goulot et ce qu'il coûte, ou « die Kette hält ». */
export function heldSatz(r) {
  if (!r) return null;
  const k = r.kette;
  const basis = k.glieder[0] && k.glieder[0].gemessen ? k.glieder[0].wirksam : null;
  const eng = k.engpass ? k.glieder[k.engpass - 1] : null;
  if (basis == null) return { art: "leer", basis: null, luecke: null, eng: null };
  // MESURE · ligne 44 (sous la clé : les maillons portent leur offen) : ce qui est encore en route n'est pas « arrivé ».
  // Le chiffre du héros = la part CONFIRMÉE au bout de la chaîne ; « die Kette hält » ne se dit pas tant que des heures sont offen.
  const gem = k.glieder.filter((g) => g.gemessen);
  const letzte = gem.length ? gem[gem.length - 1] : null;
  if (letzte && typeof letzte.offen === "number" && letzte.offen > 0) {
    const ende = typeof letzte.wirksam === "number" ? letzte.wirksam : 0;
    return { art: eng ? "engpass" : "offen", basis, luecke: k.luecke, eng, offen: letzte.offen, anteil: basis > 0 ? Math.max(0, Math.min(1, ende / basis)) : null };
  }
  return { art: eng ? "engpass" : "ok", basis, luecke: k.luecke, eng, anteil: basis > 0 && k.luecke != null ? Math.max(0, 1 - k.luecke / basis) : null };
}
