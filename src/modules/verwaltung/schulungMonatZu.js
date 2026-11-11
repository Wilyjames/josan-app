// ============================================================
//  AUDIT-1111 · AV-17 (M2) — UNE SCHULUNG QUI TRAVERSE UN MOIS CLOS.
//
//  `schulungSpeichern` (repository.js) juge le mois de `von` et celui de `bis`.
//  Une Schulung du 28.09 au 02.11 traversait donc octobre CLOS sans refus, et y
//  posait des journées non planifiables et des heures de paie.
//
//  Le refus est NEUF, donc derrière un interrupteur client AUS par défaut :
//  `app_config.read_from["verwaltung:av17_schulung_monat_zu"] = "ein"`.
//  AUS (absent ou toute autre valeur) : `schulungZwischenMonate` rend [], la
//  porte juge exactement comme avant. EIN : chaque mois ENTRE `von` et `bis`
//  (bornes exclues, elles sont déjà jugées) passe aussi par `monatsWache`.
//  Fiche : docs/schalter/verwaltung-av17-schulung-monat-zu.md.
//  Fichier NEUF : repository.js est cité par numéro de ligne.
// ============================================================
import { readFromKarte } from "../../data/backendFlag.js";

export const AV17_SCHALTER = "verwaltung:av17_schulung_monat_zu";

/** L'interrupteur. Une carte illisible = AUS (jamais un refus par accident). */
export function av17SchulungMonatZuAn() {
  try { return readFromKarte()[AV17_SCHALTER] === "ein"; } catch { return false; }
}

const MONAT = /^(\d{4})-(\d{2})/;

/** Les mois (« AAAA-MM-01 ») strictement ENTRE le mois de `von` et celui de `bis`.
 *  [] sous AUS, sans `bis`, ou pour une date illisible. Borne : 120 mois. */
export function schulungZwischenMonate(von, bis) {
  if (!av17SchulungMonatZuAn()) return [];
  const a = MONAT.exec(String(von || "")), b = MONAT.exec(String(bis || ""));
  if (!a || !b) return [];
  let j = Number(a[1]), m = Number(a[2]);
  const ende = Number(b[1]) * 12 + Number(b[2]);
  const raus = [];
  for (let n = 0; n < 120; n++) {
    m += 1; if (m > 12) { m = 1; j += 1; }
    if (j * 12 + m >= ende) break;
    raus.push(`${j}-${String(m).padStart(2, "0")}-01`);
  }
  return raus;
}
