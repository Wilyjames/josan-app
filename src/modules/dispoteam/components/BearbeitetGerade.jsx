/* eslint-disable react-refresh/only-export-components -- der Hook und sein Hinweis gehören zusammen */
// ============================================================
//  11.11.2026 · LOT E — der Hinweis « <Vorname> bearbeitet gerade ».
//
//  <BearbeitetGerade art="fahrzeug" id={f.id} ich />   im Formular (ich melde mich UND sehe die anderen)
//  <BearbeitetGerade art="fahrzeug" id={f.id} />       in der Ansicht (ich sehe nur)
//
//  Ein Satz, keine Sperre : nichts wird deaktiviert, nichts aufgehalten.
//  role="status" (aria-live polite) : ein Vorleser sagt ihn einmal an, ohne
//  die Eingabe zu unterbrechen. Ohne Kanal (Mitarbeiter-Sitzung, Demo, kein
//  Netz) : nichts — die Komponente rendert null und kostet nichts.
//  Logik und Speicher : ../bearbeitung.js. Kanal : ../hooks.js.
// ============================================================
import { useCallback, useEffect, useSyncExternalStore } from "react";
import { tt } from "../../../i18n.js";
import { bearbeitungAbonnieren, bearbeiterRoh, bearbeitungBeginnen, bearbeitetSatz, ficheKennung } from "../bearbeitung.js";

/** Die Namen derer, die diese Fiche gerade bearbeiten (ohne mich). `ich` = ich bearbeite sie selbst. */
export function useBearbeitetGerade(art, id, ich = false) {
  const kennung = ficheKennung(art, id);
  useEffect(() => (ich && kennung ? bearbeitungBeginnen(art, id) : undefined), [ich, kennung]);   // eslint-disable-line react-hooks/exhaustive-deps -- die Kennung trägt Art und Id
  const lesen = useCallback(() => bearbeiterRoh(kennung), [kennung]);
  const roh = useSyncExternalStore(bearbeitungAbonnieren, lesen, lesen);
  return roh ? roh.split("\u0001") : [];
}

export default function BearbeitetGerade({ art, id, ich = false, className = "" }) {
  const namen = useBearbeitetGerade(art, id, ich);
  if (!namen.length) return null;
  return (
    <span className={"hint" + (className ? " " + className : "")} role="status" data-anker="bearbeitet-gerade" data-art={art}>
      <span aria-hidden="true">✎ </span>{tt(bearbeitetSatz(namen))}
    </span>
  );
}
