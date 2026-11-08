// « Frag Josan » sous la coque MA palette : le champ de l'assistant (assistent.feld) reste caché tant qu'on ne le
// demande pas ; on le montre, on l'amène, on y met le curseur. Le bouton rond (josan-knopf) est caché sous la coque
// (la palette n'en a pas) mais reste dans le DOM : le menu avatar l'actionne, MÊME onClick (retour à Heute), puis
// ouvre le champ dès qu'il est rendu (A 05:02Z).
export function josanFeldOeffnen() {
  try {
    const el = document.querySelector('[data-anker="assistent.feld"]'); if (!el) return false;
    el.setAttribute("data-mx-offen", "");
    if (el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "center" });
    const f = el.querySelector("textarea,input"); if (f && f.focus) f.focus({ preventScroll: true });
    return true;
  } catch { return false; }
}

export function josanUeberKnopf() {
  try {
    const k = document.querySelector('[data-anker="josan-knopf"]'); if (k && k.click) k.click();
    let n = 0; const tick = () => { if (josanFeldOeffnen() || ++n > 60) return; requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  } catch { /* rien */ }
}
