// ============================================================
//  30.10.2026 · K3 Bereich 16 (Audit Business 16-M2) — DER DATEV-EXPORT DES
//  BÜROS SAGT DEN STAND DES BÜRO-MONATS, NICHT DEN DER BAUSTELLE.
//
//  Le bouton « DATEV (Büro) » formait son vermerk depuis le Monatsabschluss
//  du CHANTIER (`abschlussRepository.fuerMonat`) : un fichier pouvait porter
//  « geschlossen » pendant que le mois du bureau (`state:bueroabschluss`)
//  était ouvert — et il partait sans un mot. Désormais :
//   · le vermerk naît du Büro-Abschluss (`bAbschluss`), statut seul : la
//     photo du bureau n'a pas la forme de celle du chantier, aucun écart n'est
//     inventé ;
//   · Büro-Monat ouvert → une question avant d'écrire le fichier.
//  14.11.2026 · P1 P29 (train 41, couloir LE-a) : repris de
//  fix/k3-sperre-failclosed f497b31eec, derrière read_from["buero:datev_vermerk_monat"]
//  (AUS = le vermerk d'avant, celui du chantier, et pas de question).
//  + P1 P31 (16-K2) : l'interrupteur « taux Büro à un seul endroit » vit ici aussi
//  (read_from["lohn:buero_satz_ein_ort"]), pour ne pas créer un fichier de plus.
//  Bancs : src/__tests__/t41-le-a/p29-p31-buero-datev-satz.test.js
//  Fiches : docs/schalter/buero-datev-vermerk-monat.md, lohn-buero-satz-ein-ort.md
// ============================================================
import { abschlussVermerk } from "../abschluss/logic.js";
import { tt } from "../../i18n.js";
import { schalterAn } from "../../data/backendFlag.js";

export const DATEV_VERMERK_MONAT_SCHALTER = "buero:datev_vermerk_monat";
export function datevVermerkMonatAn() { try { return schalterAn(DATEV_VERMERK_MONAT_SCHALTER); } catch { return false; } }
export const BUERO_SATZ_EIN_ORT_SCHALTER = "lohn:buero_satz_ein_ort";
export function bueroSatzEinOrtAn() { try { return schalterAn(BUERO_SATZ_EIN_ORT_SCHALTER); } catch { return false; } }

/** Le vermerk du fichier DATEV Büro, depuis le verrou du bureau. Sans fiche : « offen ». */
export function bueroExportVermerk(bAbschluss) {
  const status = bAbschluss && bAbschluss.status && bAbschluss.status !== "offen" ? "geschlossen" : "offen";
  return abschlussVermerk({ status }, null);
}

/** Büro-Monat ouvert : on demande avant d'exporter. Rend vrai quand on peut écrire le fichier. */
export async function bueroExportOffenBestaetigt({ geschlossen, monat, frage }) {
  if (geschlossen) return true;
  if (typeof frage !== "function") return false;
  return !!(await frage({
    titel: tt("Büro-Monat ist noch offen"),
    text: `${monat} — ${tt("Der Büro-Monat ist nicht geschlossen. Die Datei trägt den Vermerk „offen“; Stunden können sich noch ändern.")}`,
    okLabel: tt("Trotzdem exportieren"),
  }));
}

/** 26.12.2026 (A6) : was der Büro-Abschluss festhält, für die Frage davor. Gezählt wird die Rechnung selbst
 *  (Fixgehalt und bezahlte Abwesenheit mit), nicht nur die erfassten Einträge. */
export function bueroMonatZahl(buero, monat) {
  const z = Object.values(buero || {});
  return { monat, stunden: z.reduce((s, b) => s + (+b.stunden || 0) + (+(b.abwesenheit && b.abwesenheit.stunden) || 0), 0), personen: z.filter((b) => +b.betrag > 0 || +b.stunden > 0).length };
}
