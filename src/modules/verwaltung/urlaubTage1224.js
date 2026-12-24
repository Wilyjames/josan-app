// 24.12.2026 — ein Urlaubstag zählt überall gleich : die Schalter und ihre kleinen Regeln, jeder für sich, AUS ohne « an ».
//  Fiches : docs/schalter/urlaub-einheit-jahreswechsel-1224.md, urlaub-rueckgabe-einheit-1224.md, urlaub-uebertrag-halbtag-1224.md
import { schalterAn } from "../../lib/schalterKarte.js";
import { EINHEIT_PERSON, kontoEinheit, kontoFolgtPerson } from "./urlaubEinheit.js";

export const EINHEIT_JAHRESWECHSEL = "urlaub:einheit_jahreswechsel_1224";
export const RUECKGABE_EINHEIT = "urlaub:rueckgabe_einheit_1224";
export const UEBERTRAG_HALBTAG = "urlaub:uebertrag_halbtag_1224";
const an = (k) => { try { return schalterAn(k) === true; } catch { return false; } };

/** Der Wechsel ins nächste Jahr nimmt einem LEEREN Konto die Arbeitstage der Person nicht weg : was vorher galt, wird vermerkt. */
export const einheitBeimWechsel = (vorher) => (an(EINHEIT_JAHRESWECHSEL) && kontoFolgtPerson(vorher) && kontoEinheit(vorher) !== EINHEIT_PERSON
  ? { einheit: EINHEIT_PERSON, convertiRegel: "compte vide" } : {});

/** Tage kommen in der Einheit zurück, in der sie abgezogen wurden : ein Konto auf Montag bis Freitag → `null` (urlaubstageListe zählt dann so). */
export const maFuerRueckgabe = (ma, konto) => (konto && an(RUECKGABE_EINHEIT) && !kontoFolgtPerson(konto) ? null : ma);

/** Für Liste, CSV und Personalbuch : die Person, wenn ihr Konto in ihren Arbeitstagen zählt, sonst `null` (Montag bis Freitag).
 *  `konten` fehlt = nicht gelesen → `null`. Ohne `maId` nur ein eindeutiger Name. */
export function maFuerListe(a, mitarbeiter, konten) {
  if (!a || !konten) return null;
  const leute = (mitarbeiter || []).filter(Boolean), gleich = a.maId ? leute.filter((m) => m.id === a.maId) : leute.filter((m) => m.name && m.name === a.name);
  return gleich.length === 1 && kontoFolgtPerson(konten[gleich[0].id]) ? gleich[0] : null;
}

/** Wie viele Tage diese Liste verbraucht : eine halbe Buchung zählt 0,5. `halbe()` = die halben Tage des Kontos. */
export const verbrauchteTage = (tage, halbe) => { if (!an(UEBERTRAG_HALBTAG)) return tage.length; const h = halbe(); return tage.reduce((n, t) => n + (h.has(t) ? 0.5 : 1), 0); };
