import { useEffect, useState } from "react";
// 17.11.2026 · ui:kaskade_leiste_kompakt (AUS) — la clé et la mesure du téléphone de KaskadeListe.jsx (fichier .js : react-refresh).
export const KASKADE_LEISTE_KOMPAKT_SCHALTER = "ui:kaskade_leiste_kompakt";
export const KASKADE_TELEFON_MEDIA = "(max-width: 640px)";

/** Au téléphone ? Sans fenêtre (banc, rendu serveur) : non. */
export function kaskadeTelefon(fenster = (typeof window !== "undefined" ? window : null)) {
  try { return !!(fenster && typeof fenster.matchMedia === "function" && fenster.matchMedia(KASKADE_TELEFON_MEDIA).matches); } catch { return false; }
}


// ------------------------------------------------------------
//  18.11.2026 · R9 staging 1b38 (M6 02:39Z) — 1280 FAIL : ouverte au bureau, la liste monte à 184 px
//  (4 lignes) et la barre (`.off-leiste`, sticky, z-index 9800) COUVRE le haut d'un dialogue ouvert
//  (LN drehen : « Speichern », voile `.datei-vorschau-bg` z-index 120).
//  Remède, sous la MÊME clé (rien ne change sous AUS) : tant qu'un dialogue MODAL est ouvert
//  (`[aria-modal="true"]` ou `<dialog open>`), la liste se REPLIE à toute largeur, et la barre passe
//  SOUS le voile (kaskadeListe.css, `data-unter-dialog`). Le dialogue fermé : comme avant.
// ------------------------------------------------------------
export const KASKADE_DIALOG_SELEKTOR = '[aria-modal="true"], dialog[open]';

/** Un dialogue modal est-il ouvert dans `doc` ? Sans document, ou à la moindre erreur : non. */
export function kaskadeDialogOffen(doc = (typeof document !== "undefined" ? document : null)) {
  try { return !!(doc && typeof doc.querySelector === "function" && doc.querySelector(KASKADE_DIALOG_SELEKTOR)); } catch { return false; }
}

/** Suit l'ouverture des dialogues. N'observe QUE si `aktiv` (clé allumée et liste repliable) : sinon rien n'est posé. */
export function useKaskadeDialogOffen(aktiv) {
  const [offen, setOffen] = useState(false);
  useEffect(() => {
    if (!aktiv || typeof document === "undefined" || !document.body || typeof MutationObserver === "undefined") return undefined;
    const pruefen = () => setOffen(kaskadeDialogOffen(document));
    const mo = new MutationObserver(pruefen);
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-modal", "open"] });
    queueMicrotask(pruefen);
    return () => { mo.disconnect(); };
  }, [aktiv]);
  return !!aktiv && offen;
}
