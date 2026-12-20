// T32 (M3.css37b, 13.11) — le kopf d'une Zentrale, rendu SEULEMENT sous read_from["ui:zentrale_kopf"] = "an".
// AUS (standard) : null — la Zentrale rend comme aujourd'hui. Les chiffres viennent de la Zentrale (déjà comptés).
// Fiche : docs/schalter/ui-zentrale-kopf.md
import { tt } from "../../i18n.js";
import ModulKopf from "./ModulKopf.jsx";
import { zentraleKopfAn } from "./zentraleKopf.js";
import { zentraleKopfKompaktAn } from "./zentraleKopfKompakt.js";   // HF8
import { enteteModellAn } from "./enteteModell.js";   // audit 05.12 (M11, décision M3) : sous l'entête modèle, pas de ModulKopf (la propriétaire le refuse)

export default function ZentraleKopf({ anker, titel, satz = "", kennzahl = null }) {
  if (!zentraleKopfAn() || enteteModellAn()) return null;
  return <ModulKopf anker={anker} ueber={tt("Ressort")} titel={titel} satz={satz} kennzahl={kennzahl} kompakt={zentraleKopfKompaktAn()} />;
}
