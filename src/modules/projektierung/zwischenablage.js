// ============================================================
//  PROJEKTIERUNG · COPIER UN TEXTE DANS LE PRESSE-PAPIERS
//
//  Sorti de FaAbschnitt1.jsx (19.11.2026) pour servir aussi à l'Abschnitt 1
//  des signaux Lf (LfAbschnitt1.jsx) ; le comportement est le même.
// ============================================================

/** Copie `text` ; rend true si la copie a réussi. */
export async function inZwischenablage(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* ancien navigateur : la voie classique */ }
  try {
    const t = document.createElement("textarea");
    t.value = text; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
    document.body.appendChild(t); t.select();
    const ok = document.execCommand("copy");
    t.remove();
    return ok;
  } catch { return false; }
}
