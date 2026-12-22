// ============================================================
//  PLANSPIEL · PLAN 1222 · SIMKERN — « Auffällig » : les Tankbelege contre le Wochenplan (moteur : optimum/anormal.js, il n'y en a qu'un).
//  Lu seulement si la clé fix:planspiel_belege_heute_1222 est AN et si le profil a déjà l'écran Kraftstoff ET le Wochenplan ; par la
//  lecture existante de l'intérieur (host/innenQuellen1220.js : sans paie ; tombée → null). Les Ist-Zeiten (Zeitbefunde, paie) ne sont
//  JAMAIS lues ici, et c'est dit. Un signal porte sur un Beleg à vérifier, jamais sur une personne. N'écrit rien.
// ============================================================
import { hatRecht } from "../../../../../lib/rechte.js";
import { montagVon } from "../../../../v2/anschluss/echt.js";
import { namenFuer } from "../../../../v2/anschluss/namenSicht.js";
import { JE_QUELLEN_1220 } from "../../innenQuellen1220.js";
import { belegeHeuteAn } from "../belege/belege.js";
import { auffaelligkeiten } from "../optimum/anormal.js";
import { datenAusApp } from "../optimum/lesen.js";
import { liste, weltLesen, montagDes, plusTage } from "./lesen.js";

export const WOCHEN_ZURUECK = 4;
/** Le lecteur des Belege, ou null : rien n'est alors ni lu ni montré. */
export function belegeLeser(leser, { an = belegeHeuteAn, recht = hatRecht, lesen = JE_QUELLEN_1220.kraftstoff.leitstand } = {}) {
  try { return leser && leser.darf && leser.darf.plan && an() && recht("ansicht.fuel", leser.profil) ? lesen : null; } catch { return null; }
}
/** Les lundis réellement lus, sans trou, de cette semaine vers le passé : une semaine absente de la lecture n'accuse aucun Beleg. */
export function gelesenWochen(stand, heute) {
  const da = new Set(liste(stand && stand.weeks).map((w) => { try { return montagVon(w); } catch { return null; } })), out = [];
  for (let m = montagDes(heute), i = 0; i <= WOCHEN_ZURUECK && da.has(m); i += 1, m = plusTage(m, -7)) out.unshift(m);
  return out;
}
/** @returns { gelesen:false, grund } | { gelesen, punkte: [{ id, titel, text, wer }], geprueft, seit, ungeprueft: [« 2 ohne lesbares Datum »] } */
export function auffaelligBauen(eingang, leitstand, { leser, selbst = null, ort = () => true }) {
  const wochen = gelesenWochen(eingang.stand, eingang.heute);
  if (!leitstand) return { gelesen: false, grund: "Die Tankbelege sind nicht gelesen." };
  if (!wochen.length) return { gelesen: false, grund: "Der Wochenplan ist nicht gelesen." };
  const w = weltLesen(eingang.stand, wochen);
  if (!w.gelesen) return { gelesen: false, grund: w.grund };
  const daten = datenAusApp({ welt: w.welt, von: w.von, bis: w.bis, fuelreq: leitstand, fuhrpark: eingang.stand.fuhrpark || null, jetzt: eingang.jetzt });
  // un nom porté par deux personnes : on ne sait pas laquelle travaillait, son Beleg n'est donc pas jugé
  const doppelt = new Set([...w.mehrdeutig.values()].flat());
  const r = auffaelligkeiten({ ...daten, belege: daten.belege.map((b) => (doppelt.has(b.personId) ? { ...b, personId: null } : b)) });
  const orte = new Map(w.welt.engagements.map((e) => [e.engagementId, e.baustelle]));
  const wer = (id) => (w.namen.get(id) ? namenFuer({ id, name: w.namen.get(id) }, leser.profil, selbst) : null);
  return { gelesen: true, seit: w.von, geprueft: r.geprueft.belege, ungeprueft: r.stumm.filter((s) => s.art === "BELEG" && /^ohne /.test(s.grund)).map((s) => `${s.anzahl} ${s.grund}`),   // un Beleg d'avant les semaines lues n'est pas une lacune
    punkte: r.signale.filter((s) => s.engagementIds.every((id) => ort(orte.get(id)))).map((s) => ({ id: s.id, titel: s.titel, text: s.text, wer: s.personIds.length === 1 ? wer(s.personIds[0]) : null })) };
}
