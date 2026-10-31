// ============================================================
//  B-04 v3 (Auflage 4, Urteil K4-PRÜFER-29 #43 6539912547) — ESCAPE
//  SCHLIESST DIE UNTERSCHRIFT-ANSICHT IM QUERFORMAT.
//
//  Quer ist das Pad eine Vollbild-Ansicht (styles/signatur-quer.js) ; der
//  Lesemodus darüber schließt sich mit Escape, die Ansicht bisher nicht.
//  Jetzt wie « Abbrechen ». NUR quer (dieselbe Abfrage wie die Ansicht) :
//  hochkant und am Desktop bleibt es beim heutigen Verhalten — dort ist das
//  Pad ein Block in der Seite, und ein versehentliches Escape soll keinen
//  gezeichneten Zug verwerfen. Das Hostbauteil schaltet die Wache ab, solange
//  der Lesemodus offen ist oder gespeichert wird.
//
//  Eigene Datei : DokumentAnsicht.jsx ist zeilengebunden (1824).
// ============================================================
import { useEffect } from "react";
import { SIGNATUR_QUER_MEDIA } from "../styles/signatur-quer.js";

/** @param offen       ist die Ansicht offen und darf sie jetzt schließen ?
 *  @param schliessen  was « Abbrechen » tut */
export function usePadEscape(offen, schliessen) {
  useEffect(() => {
    if (!offen || typeof window === "undefined" || typeof window.addEventListener !== "function") return undefined;
    const taste = (e) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if (typeof window.matchMedia !== "function" || !window.matchMedia(SIGNATUR_QUER_MEDIA).matches) return;
      schliessen();
    };
    window.addEventListener("keydown", taste);
    return () => window.removeEventListener("keydown", taste);
  }, [offen, schliessen]);
}
