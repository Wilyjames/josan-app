// 25.12.2026 (Chef : « Tout doit être remis comme c'était avant ») — Leitwerk, « Entscheidungen & Abläufe » : l'écran des Abläufe (Lage, Probleme,
// Steuerung, Verbindungen, Kanal, Funktionen, Autopilot) est de nouveau ouvert, à sa place ; depuis le 23.12 il fallait trouver « Vorschläge ».
// La page neuve (Laufend, Katalog, Lohn-Monat, + Neu) vient après lui. Seule exception : la « Auszahlung » demandée depuis une décision ouvre la
// feuille du Lohn-Monat, alors en tête.
import { useState } from "react";
import { lohnBlattWunsch } from "../../zwillingNeu/ablaeufe/lohnBlattWunsch.js";

export default function AblaufTafel({ neu, children }) {
  const [lohn] = useState(() => !!neu && lohnBlattWunsch());
  return neu ? (lohn ? <>{neu}{children}</> : <>{children}{neu}</>) : children;
}
