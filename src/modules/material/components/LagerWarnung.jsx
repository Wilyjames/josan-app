// r35 M2 (27.10.2026, Écran-Tester) — le Lager se dit DÈS LE PLAN, en
// avertissement (ambre), jamais en blocage. Une seule pastille pour le
// Kasten et pour la proposition « Bedarf aus der Historie ».
import { zeichen } from "../../gemeinsam/SecIkone.jsx"; import { tt } from "../../../i18n.js";
import { lagerHinweis, lagerHinweisText } from "../logic.js";

export default function LagerWarnung({ lager, menge, anker = "wochenplan.material.lager" }) {
  const h = lagerHinweis(lager, menge);
  if (!h) return null;
  return <span className="wchip amber" data-anker={anker} title={tt("Warnung — die Planung bleibt möglich")}>{zeichen("⚠")} {lagerHinweisText(h, tt)}</span>;
}
