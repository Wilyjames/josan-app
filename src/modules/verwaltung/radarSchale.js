// ============================================================
//  LOT C (11.11.2026) · P076-F1 / 046-2 — LES DEUX SOURCES DU RADAR POUR LA COQUE.
//
//  La Lage et la QM-Übersicht lisent `menueWelt` (legacy/App.jsx). Elle ne
//  portait ni `maNichtPlanbar` ni `nachweisLaeuftAb` : les deux règles
//  restaient « nicht gemessen » pour toujours, alors que « Dokumente &
//  Befähigungen » nommait les personnes — seul le GF-Cockpit les mesurait.
//
//  MÊME CALCUL que GfCockpit.jsx (nichtPlanbar, ablaufVorschau → vorschauQuelle).
//  Une source n'est écrite QUE si elle a été lue : tant que la Verwaltung
//  charge, ou que les Nachweise ne sont pas là, la clé reste absente
//  (« nicht gemessen »), jamais « rien à faire ».
//  Banc : src/__tests__/lot-c-app-1111/p076-f1-lage-radar-gemessen.test.js
// ============================================================
import { brauchtQuelle } from "../../lib/entscheidungen.js";
import { nichtPlanbar } from "./logic.js"; import { dossierGelesen } from "./dossierGelesen.js";
import { ablaufVorschau, vorschauQuelle } from "../../lib/vorschauAblauf.js";
import { mitNachweisErinnerungen } from "../datencenter/deckungLage.js"; import { nurBeantwortet } from "./medizinUrteil.js";

export function radarQuellenFuerSchale({ drole, verwaltung, stammdaten, weeks, qualis, jetzt = new Date() } = {}) {
  const aus = {};
  const vw = verwaltung || {};
  if (!dossierGelesen(vw) || !Array.isArray(vw.maDokumente) || !Array.isArray(vw.dokumentTypen) || !stammdaten) return aus;
  if (brauchtQuelle(drole, ["maNichtPlanbar"])) {
    const npl = nurBeantwortet(nichtPlanbar(stammdaten.mitarbeiter || [], vw.maDokumente, vw.dokumentTypen, vw.maFunktionen, jetzt, stammdaten));
    if (npl) aus.maNichtPlanbar = npl.length;   // M2 23.12.2026 : tant que le serveur n'a pas répondu pour tous, « nicht gemessen »
  }
  if (brauchtQuelle(drole, ["nachweisLaeuftAb"]) && Array.isArray(qualis)) {
    const q = vorschauQuelle(ablaufVorschau({ weeks: Array.isArray(weeks) ? weeks : null, sd: stammdaten,
      maDokumente: vw.maDokumente, dokumentTypen: vw.dokumentTypen, maFunktionen: vw.maFunktionen, qualis, jetzt }));
    if (q !== undefined) aus.nachweisLaeuftAb = mitNachweisErinnerungen(q, { verwaltung: vw, stammdaten, weeks, jetzt });
  }
  return aus;
}
