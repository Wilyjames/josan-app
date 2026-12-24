// A5 (24.12.2026, ABNAHME-3) — « Lohnabrechnung hochladen » direkt nach dem Abschluss des Vormonats : das Feld « Monat » stand auf dem laufenden Monat,
//  und die Abrechnung von November landete unter Dezember. Schlüssel lohn:ablage_monat_1224 (AUS = der laufende Monat, wie bisher).
import { useEffect } from "react";
import { schalterAn } from "../../lib/schalterKarte.js";
import { abschlussRepository } from "../abschluss/repository.js";

export const ABLAGE_MONAT = "lohn:ablage_monat_1224";
export function vormonatVon(monat) {
  const [j, m] = String(monat || "").split("-").map(Number);
  if (!j || !m) return "";
  return m === 1 ? `${j - 1}-12` : `${j}-${String(m - 1).padStart(2, "0")}`;
}
/** Der Vormonat, wenn er abgeschlossen ist und der laufende noch nicht ; sonst der laufende. Unlesbar : der laufende. */
export async function ablageMonat(jetzt, istGeschlossen = (m) => abschlussRepository.istGeschlossen(m)) {
  try {
    const vor = vormonatVon(jetzt);
    return vor && !(await istGeschlossen(jetzt)) && (await istGeschlossen(vor)) ? vor : jetzt;
  } catch { return jetzt; }
}
/** Schlägt den Monat einmal vor ; wer schon einen anderen gewählt hat, behält ihn. Rückgabe : aufhören. */
export function monatVorschlagen(jetzt, setMonat, istGeschlossen) {
  if (!schalterAn(ABLAGE_MONAT)) return undefined;
  let lebt = true;
  ablageMonat(jetzt, istGeschlossen).then((m) => { if (lebt && m !== jetzt) setMonat((alt) => (alt === jetzt ? m : alt)); });
  return () => { lebt = false; };
}
export function useAblageMonat(jetzt, setMonat) {
  // eslint-disable-next-line react-hooks/exhaustive-deps -- einmal beim Öffnen
  useEffect(() => monatVorschlagen(jetzt, setMonat), []);
}
