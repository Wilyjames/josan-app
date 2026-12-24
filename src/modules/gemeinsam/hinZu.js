/** Se pose sur un bloc de l'écran, l'ouvre s'il est replié, et y met le focus. */
export function hinZu(wahl) {
  const el = typeof document === "undefined" ? null : document.querySelector(wahl);
  if (!el) return false;
  for (let d = el.closest("details"); d; d = d.parentElement && d.parentElement.closest("details")) d.open = true;
  try { el.dispatchEvent(new CustomEvent("josan:hin", { bubbles: true })); } catch { /* vieux moteur */ }   // Stammdaten au téléphone : la section repliée s'ouvre
  el.scrollIntoView({ block: "start", behavior: "smooth" });
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
  return true;
}
