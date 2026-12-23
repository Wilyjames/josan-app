// A3-PERSONAL (23.12.2026) — der Verlauf hält fest, DASS Geburtstag, Adresse, Telefon oder E-Mail geändert wurde, nicht den Wert.
// Schalter `verlauf:personendaten_ohne_wert_1223` = « an » ; sonst wie gestern. Die alten Zeilen verdeckt der Server (20261223520300).
import { schalterAn } from "./schalterKarte.js";

export const PERSON_OHNE_WERT = "verlauf:personendaten_ohne_wert_1223";
const WORT = Object.freeze({ geburtstag: "Geburtstag", geburtsdatum: "Geburtstag", start: "Adresse", adresse: "Adresse", tel: "Telefon", telefon: "Telefon", email: "E-Mail" });

/** `null` = nichts zu tun ; sonst `{ vorher, nachher }` ohne den Wert. */
export function personOhneWert(aktion, details) {
  if (aktion !== "mitarbeiter_geaendert") return null;
  const wort = WORT[String((details && details.feld) || "").toLowerCase()];
  if (!wort) return null;
  try { if (schalterAn(PERSON_OHNE_WERT) !== true) return null; } catch { return null; }
  return { vorher: null, nachher: `${wort} geändert` };
}
