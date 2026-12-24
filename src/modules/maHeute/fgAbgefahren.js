// AUDIT2-1113 (remarque de la fiche M1.a2-ma, OUI M1 08:10Z) — Heute « Fahrgemeinschaft: Ich komme? · bis heute Abend »
// restait pour une voiture d'AUJOURD'HUI déjà partie (départ passé). Interrupteur read_from["heute:fg_abgefahren_weg"] = "an"
// (docs/schalter/heute-fg-abgefahren-weg.md). AUS (Standard, Prod) : rien ne change. EIN : la voiture du jour dont l'heure
// de départ (fixée, sinon recommandée) est passée n'est plus une tâche « Ich komme? ». Les autres jours ne bougent pas.
import { schalterAn } from "../../data/backendFlag.js";
import { isoDay } from "../../lib/dates.js"; import { berlinWand } from "../../lib/zeitBerlinMa1218.js";   // 24.12 : l'heure de Berlin

export const FG_ABGEFAHREN_SCHALTER = "heute:fg_abgefahren_weg";
export const fgAbgefahrenAn = () => { try { return schalterAn(FG_ABGEFAHREN_SCHALTER); } catch { return false; } };
const zwei = (n) => String(n).padStart(2, "0");

/** `fg` (fgOffen) sans les voitures du jour déjà parties — seulement sous EIN. L'heure de Berlin (berlinWand). */
export function ohneAbgefahrene(fg, zeit, an = fgAbgefahrenAn()) {
  if (!an || !(zeit instanceof Date) || isNaN(zeit)) return fg;
  zeit = berlinWand(zeit); const tag = isoDay(zeit), jetztHM = `${zwei(zeit.getHours())}:${zwei(zeit.getMinutes())}`;
  return (fg || []).filter((f) => {
    const ab = String((f && (f.abfahrtZeit || f.abfahrtEmpfohlen)) || "");
    return !(String((f && f.datum) || "").slice(0, 10) === tag && /^\d{2}:\d{2}$/.test(ab) && ab <= jetztHM);
  });
}

/** MA-1 (23.12) : la Frist de « Ich komme? » pour AUJOURD'HUI ou demain. Demain → « bis heute Abend ». Une voiture qui part
 *  aujourd'hui à 07:00 n'attend pas « heute Abend » : « bis 07:00 ». Départ inconnu ou passé : le mot d'avant. */
export function fgFrist(f, zeit) {
  const ab = String((f && (f.abfahrtZeit || f.abfahrtEmpfohlen)) || ""); if (zeit instanceof Date && !isNaN(zeit)) zeit = berlinWand(zeit);
  const heute = zeit instanceof Date && !isNaN(zeit) && String((f && f.datum) || "").slice(0, 10) === isoDay(zeit);
  return heute && /^\d{2}:\d{2}$/.test(ab) && ab > `${zwei(zeit.getHours())}:${zwei(zeit.getMinutes())}` ? `bis ${ab}` : "bis heute Abend";
}
