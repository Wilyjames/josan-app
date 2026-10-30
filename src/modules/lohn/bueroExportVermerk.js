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
//  Banc : src/__tests__/k3-sperre/bereich16-mittel.test.js
// ============================================================
import { abschlussVermerk } from "../abschluss/logic.js";
import { tt } from "../../i18n.js";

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
