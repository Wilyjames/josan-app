// 24.12.2026 — ein Urlaubstag zählt überall gleich : die Schalter und ihre kleinen Regeln, jeder für sich, AUS ohne « an ».
//  Fiches : docs/schalter/urlaub-einheit-jahreswechsel-1224.md
import { schalterAn } from "../../lib/schalterKarte.js";
import { EINHEIT_PERSON, kontoEinheit, kontoFolgtPerson } from "./urlaubEinheit.js";

export const EINHEIT_JAHRESWECHSEL = "urlaub:einheit_jahreswechsel_1224";
const an = (k) => { try { return schalterAn(k) === true; } catch { return false; } };

/** Der Wechsel ins nächste Jahr nimmt einem LEEREN Konto die Arbeitstage der Person nicht weg : was vorher galt, wird vermerkt. */
export const einheitBeimWechsel = (vorher) => (an(EINHEIT_JAHRESWECHSEL) && kontoFolgtPerson(vorher) && kontoEinheit(vorher) !== EINHEIT_PERSON
  ? { einheit: EINHEIT_PERSON, convertiRegel: "compte vide" } : {});
