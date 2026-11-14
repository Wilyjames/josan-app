// ============================================================
//  09.11.2026 · LAUF 4, FUHRPARK-SUCHE — LA RECHERCHE EN TÊTE DU MODULE.
//  Rendue par FuhrparkBereich au-dessus de CHACUN de ses onze écrans, hors du
//  `<fieldset disabled>` de la lecture seule : chercher n'écrit rien, le
//  Kraftstoff-Manager cherche comme le Fuhrpark-Manager.
// ============================================================
import { useEffect, useMemo } from "react";
import { tt } from "../../../i18n.js";
import ModulSuche from "../../gemeinsam/ModulSuche.jsx";
import ZentraleKopf from "../../gemeinsam/ZentraleKopf.jsx";
import { fuhrparkSuchQuellen } from "./quellen.js";
import { zuSchirm, zielNehmen, zielAnwenden, ZIEL_EREIGNIS } from "./ziel.js";

/** Les essais pour trouver la ligne : l'écran arrivé peut peindre en deux temps. */
const VERSUCHE = 12;
const TAKT_MS = 80;

export default function FuhrparkSuche({ fp, mitarbeiter, view, dokArtLabel }) {
  const quellen = useMemo(() => fuhrparkSuchQuellen({
    fp, mitarbeiter, dokArtLabel,
    oeffnen: (v, schluessel) => zuSchirm(v, schluessel, { aktuelleView: view }),
  }), [fp, mitarbeiter, dokArtLabel, view]);

  // L'écran arrivé PREND sa cible et se pose sur la ligne.
  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    let uhr = null;
    const anwenden = () => {
      const z = zielNehmen(view);
      if (!z) return;
      let n = 0;
      const versuch = () => {
        if (zielAnwenden(document, z.schluessel) || ++n >= VERSUCHE) return;
        uhr = setTimeout(versuch, TAKT_MS);
      };
      versuch();
    };
    anwenden();
    window.addEventListener(ZIEL_EREIGNIS, anwenden);
    return () => { window.removeEventListener(ZIEL_EREIGNIS, anwenden); if (uhr) clearTimeout(uhr); };
  }, [view]);

  return (<>
    <ZentraleKopf anker="fuhrpark-zentrale" titel="Fuhrpark" />{/* T32 : sous ui:zentrale_kopf (AUS : null) — ici, et non dans FuhrparkBereich, dont la ligne du kopf est épinglée (lauf4-fuhrpark-suche ⑤) */}
    <ModulSuche modulId="fuhrpark" quellen={quellen}
      label={tt("Fuhrpark durchsuchen")}
      platzhalter={tt("Kennzeichen, Modell, Mitarbeiter, Nummer oder Stichwort suchen")}
      kurz={tt("Fuhrpark durchsuchen")} />
  </>);
}
