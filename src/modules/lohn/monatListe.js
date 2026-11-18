// ============================================================
//  18.11.2026 · LOHN — DIE MONATSLEISTE DES LOHN-MONATS OHNE LOCH ZWISCHEN ZWEI MONATEN (Entscheid des Inhabers).
//  Seit K-1417 (02.09.2026) trägt die Leiste nur Monate MIT gezählten Einsätzen, dazu den laufenden und (Entscheid 43)
//  den folgenden Monat : « die Leiste sagt, was stattgefunden hat ». Im Staging (R9, Befund 1a67) sprang « ‹ » von
//  November auf September : der Oktober ohne Einsatz war nicht erreichbar. Ein Monat ohne Einsatz kann aber Lohn
//  tragen — bezahlte Abwesenheiten (Urlaub, Krank), AZK-Geld, Ausgleich, Abzüge.
//  Der Inhaber am 18.11.2026 (QCM, Frage « Mois vide ») : « Combler entre deux mois » — ein leerer Monat ZWISCHEN zwei
//  Monaten der Leiste wird erreichbar ; nichts kommt vor dem ersten und nichts nach dem letzten dazu.
//  Gerechnet auf den Schlüsseln « JJJJ-MM », ohne Datum und ohne Zeitzone.
//  Schalter lohn:monat_liste_lueckenlos_1118 (app_config.read_from = "an") ; AUS = die Leiste von K-1417.
// ============================================================
import { lohnEntscheidAn } from "../../lib/lohnEntscheide1111.js";

export const MONAT_LISTE_LUECKENLOS_SCHALTER = "lohn:monat_liste_lueckenlos_1118";
const RE = /^(\d{4})-(0[1-9]|1[0-2])$/;
const danach = (mk) => { const m = RE.exec(mk); return +m[2] === 12 ? `${+m[1] + 1}-01` : `${m[1]}-${String(+m[2] + 1).padStart(2, "0")}`; };

/** `liste` : sortierte Monatsschlüssel. Rend dieselbe Liste (dasselbe Objekt), wenn der Schalter AUS ist, kein Monat
 *  dazwischen fehlt oder ein Schlüssel nicht lesbar ist ; sonst die Liste mit den Monaten dazwischen. */
export function monateLueckenlos(liste) {
  if (!Array.isArray(liste) || liste.length < 2 || !lohnEntscheidAn(MONAT_LISTE_LUECKENLOS_SCHALTER)) return liste;
  if (!liste.every((mk) => RE.test(String(mk)))) return liste;
  const erster = liste[0], letzter = liste[liste.length - 1], out = [];
  for (let mk = erster, n = 0; mk <= letzter && n < 600; mk = danach(mk), n++) out.push(mk);
  return out.length === liste.length ? liste : out;
}
