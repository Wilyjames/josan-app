// Gestes de clavier et de fichier des feuilles Einreichen (audit 11.11) — rien n'est écrit ici, rien n'est lu de l'identité.
import { useEffect } from "react";

/** Échap ferme la feuille, comme AntragModal (recette APRÈS-A 2c) : le geste remonte à l'hôte sous « w-sheetx ». */
export function escapeAktion(e, onAktion) {
  if (!e || e.defaultPrevented || (e.key !== "Escape" && e.key !== "Esc")) return false;
  if (onAktion) onAktion({ a: "w-sheetx", v: null });
  return true;
}
export function useC2Escape(onAktion) {
  useEffect(() => {
    const h = (e) => { escapeAktion(e, onAktion); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onAktion]);
}

/** Le nom du fichier que le champ #wf-file vient de recevoir ("" si la personne a annulé le choix). */
export function dateiName(e) {
  const f = e && e.target && e.target.files && e.target.files[0];
  return f ? String(f.name || "Datei") : "";
}
/** « Datei entfernen » : vide le champ fichier de CE bloc (le bouton vit dans le <label>, on ne rouvre pas le sélecteur). */
export function dateiLeeren(e) {
  if (e && e.preventDefault) e.preventDefault();
  const l = e && e.currentTarget && e.currentTarget.closest ? e.currentTarget.closest("label") : null;
  const i = l && l.querySelector('input[type="file"]');
  if (i) i.value = "";
  return "";
}
