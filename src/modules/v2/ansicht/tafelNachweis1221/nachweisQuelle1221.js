// ============================================================
//  C2-NICHT-GELESEN P9 (22.12.2026, compte 2) — clé fix:v2_tafel_nachweis_1221 (AUS par défaut ; avec concept:v2_echte_daten_1217 AN).
//  Constat (NICHT-GELESEN-1221.md n° 68, 72 à 74, 78, 79) : la ligne « Nachweis im Zeitraum » de la Tafel (concept 6.4 : « Std. mit
//  rechtzeitig angenommenem Nachweis ÷ Std., deren Nachweis fällig ist ») reste « nicht gelesen » : aucune échéance n'existait pour un LN.
//  Décision COORD2 (22.12 08:47Z) : une Frist RÉGLABLE au même endroit que les autres (Einstellen › Fristen), Standard 7 Tage, dite
//  « Annahme » tant que personne ne l'a réglée.
//  AN : les Schichten qui portent un LN et dont l'échéance (fin de la Schicht + Frist) tombe dans la semaine de la Lage ; heures de la
//  Schicht, comme les autres lignes. Échéance passée et LN accepté à temps → numérateur ; échéance à venir → « noch nicht fällig ».
//  Accepté sans date connue : ni à temps ni en retard — hors du compte, et dit. Aucun nom.
//  Non lu (plan, LN), sans droit « plan », copie, clé AUS : la même source, « nicht gelesen ».
// ============================================================
import { useEffect, useMemo, useState } from "react"; import { gemeinsamLesen, neueRuhe } from "./nachweisRuhig1223.js";
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { v2EchteDatenAn } from "../../anschluss/schalter.js";
import { appTorTeil } from "../../kern/appTor.js";
import { heuteIso } from "../../anschluss/QuellenBand.jsx";
import { wocheEntpacken } from "../../ziel/lesen/wocheEntpacken.js";
import { schichtenAusWochen } from "../../personal/lesen/wocheLesen.js";
import { berlinMinuten, istIsoTag, plusTage, tagVon } from "../../kern/zeit.js";

export const TAFEL_NACHWEIS_SCHALTER = "fix:v2_tafel_nachweis_1221";
export const tafelNachweisAn = () => { try { return schalterAn(TAFEL_NACHWEIS_SCHALTER) === true && v2EchteDatenAn() === true; } catch { return false; } };

const UHR = /^\d{1,2}:\d{2}$/;
const de = (x) => String(Math.round(x * 10) / 10).replace(".", ",");
/** Lundi et dimanche de la semaine d'un jour. */
export function wocheVon(tag) {
  if (!istIsoTag(tag)) return null;
  const von = plusTage(tag, -((new Date(tag + "T12:00:00Z").getUTCDay() + 6) % 7));
  return { von, bis: plusTage(von, 6) };
}
export const fristText = (f) => (f.gesetzt ? `Frist: ${de(f.tage)} Tage nach der Schicht` : f.gelesen ? `Annahme: ${de(f.tage)} Tage, in Einstellen änderbar` : `Annahme: ${de(f.tage)} Tage, Einstellung nicht gelesen`);

/** Le résultat de la porte → { leistungen, nachweisText } ou null. PUR. */
export function nachweisAus(roh, woche) {
  if (!roh || !Array.isArray(roh.weeks) || !roh.ln || !roh.frist || !woche) return null;
  const weeks = roh.weeks.map((w) => { try { return wocheEntpacken(w); } catch { return null; } });
  if (weeks.some((w) => !w)) return null;
  const leistungen = [];
  let ohneDatum = 0, ohneZeit = 0;
  for (const s of schichtenAusWochen(weeks)) {
    const l = s && !s.storniert ? roh.ln[s.engagementId] : null;
    if (!l) continue;                                                  // storniert, ou aucune fonction qui porte un LN
    let von = null, bis = null;
    try { if (UHR.test(String(s.von)) && UHR.test(String(s.bis))) { von = berlinMinuten(s.datum, s.von); bis = berlinMinuten(s.datum, s.bis); if (bis <= von) bis = berlinMinuten(plusTage(s.datum, 1), s.bis); } } catch { von = null; }
    if (von == null || bis == null) { ohneZeit += 1; continue; }
    const faelligAm = Math.round(bis + roh.frist.tage * 1440);
    const tag = tagVon(faelligAm);
    if (tag < woche.von || tag > woche.bis) continue;
    if (l.ohneDatum) { ohneDatum += 1; continue; }
    leistungen.push({ stunden: (bis - von) / 60, faelligAm, ...(l.am != null ? { nachweisAm: l.am } : {}) });
  }
  const teile = [fristText(roh.frist)];
  if (ohneDatum) teile.push(`${ohneDatum} angenommen ohne Datum, nicht gezählt`);
  if (ohneZeit) teile.push(`${ohneZeit} ohne lesbare Uhrzeit, nicht gezählt`);
  return { leistungen, nachweisText: teile.join(" · ") };
}

/** Le crochet : la source complétée, ou LA MÊME source. Relue avec les verdicts (une nouvelle Lage = une nouvelle lecture). */
export function useNachweisQuelle(quelle, darf) {
  const an = !!quelle && !quelle.kopie && darf === true && tafelNachweisAn();
  const heute = an ? heuteIso() : "";
  const verdikte = an ? quelle.verdikte : null;
  const [erg, setErg] = useState(null); const [ruhe] = useState(() => neueRuhe());
  useEffect(() => {
    const w = heute ? wocheVon(heute) : null;
    const laden = w ? appTorTeil("v2Zufuhr") : null;
    if (typeof laden !== "function") { setErg(null); return undefined; }
    let weg = false;
    const halt = ruhe(() => Promise.resolve().then(() => laden())
      .then((m) => (m && typeof m.v2LnNachweisLaden === "function" ? gemeinsamLesen(w.von, () => m.v2LnNachweisLaden(w)) : null))
      .then((r) => { if (!weg) setErg(nachweisAus(r, w)); }, () => { if (!weg) setErg(null); }));
    return () => { weg = true; halt(); };
  }, [heute, verdikte, ruhe]);
  return useMemo(() => (an && erg ? { ...quelle, ...erg } : quelle), [an, quelle, erg]);
}
