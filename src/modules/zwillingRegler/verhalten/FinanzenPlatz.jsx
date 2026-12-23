// CSS-BUERO (23.12.2026) — « Kosten & Erlöse » : la carte de la Wirtschaftlichkeit (AppZwilling.jsx, inchangé) dans son cadre.
// Sa place est gardée tant qu'elle se charge et lit. Clé zwilling:modul_verhalten_1213 AUS, ou profil sans droit : l'élément d'hier.
import { modulVerhaltenAn } from "./schalter.js";
import { FinanzenZwilling as Karte } from "./AppZwilling.jsx";
import ZvhPlatz from "./ZvhPlatz.jsx";

export function FinanzenZwilling(p) {
  const ein = p.an === undefined ? modulVerhaltenAn() : !!p.an;
  if (!ein || !p.recht) return <Karte {...p} />;
  return <ZvhPlatz name="finanzen" hoehe={616}><Karte {...p} /></ZvhPlatz>;
}
