// ZWILLING NEU — « ZURÜCK » RAMÈNE À LA CARTE (réception h98, point 7). Un bouton de cette page ouvre un autre écran ; au retour, l'app remonte la page
// depuis le haut et la carte touchée était perdue. Avant de partir, la carte s'écrit dans l'entrée d'historique de CETTE page : seul « Zurück »
// la retrouve, le menu ouvre une page neuve, par le haut. Rien n'est gardé sur l'appareil. La personne touche ou roule : on arrête.
import { flaecheVon, hoeheSetzen } from "./rollen.js";

export const FRIST = 25000, RUHE = 1500;
const GESTEN = ["wheel", "touchstart", "pointerdown", "keydown"];
const schreiben = (f, karte) => { try { const st = { ...(f.history.state || {}) }; delete st.znKarte; f.history.replaceState(karte ? { ...st, znKarte: karte } : st, ""); } catch { /* historique refusé : « Zurück » ouvre la page par le haut, comme avant */ } };

/** @param karte { id, ids, alle, stufe } : la ligne touchée avec tous ses numéros (pendant le calcul, la même chose se montre sous celui de sa Meldung), et la liste entière si elle était ouverte */
export const merken = (karte, f = globalThis.window) => { if (f && karte && karte.id) schreiben(f, karte); };
export const vergessen = (f = globalThis.window) => { if (f && gemerkt(f)) schreiben(f, null); };
export function gemerkt(f = globalThis.window) { try { const k = f && f.history && f.history.state && f.history.state.znKarte; return k && k.id ? k : null; } catch { return null; } }

const TRAEGT = ["data-eintrag", "data-danach", "data-thema"];
const suche = (wurzel, ids) => { const da = [...wurzel.querySelectorAll(TRAEGT.map((a) => `[${a}]`).join(","))]; for (const id of ids) { const el = da.find((x) => TRAEGT.some((a) => x.getAttribute(a) === id)); if (el) return el; } return null; };

/** Pose la carte au milieu dès qu'elle est là, et la repose tant que la liste se remplit au-dessus d'elle. → la fonction qui arrête */
export function zurKarte(wurzel, karte, { fenster = globalThis.window, frist = FRIST, ruhe = RUHE } = {}) {
  if (!fenster || !wurzel) return () => {};
  const ids = [karte.id, ...(Array.isArray(karte.ids) ? karte.ids : [])], t0 = Date.now(); let zuletzt = 0, uhr = null;
  const halt = () => { fenster.clearInterval(uhr); for (const g of GESTEN) fenster.removeEventListener(g, halt, true); };
  const schritt = () => {
    const t = Date.now(); if (!wurzel.isConnected || t - t0 > frist || (zuletzt && t - zuletzt > ruhe)) { halt(); return; }
    const el = suche(wurzel, ids); if (!el) return;
    for (let d = el.closest("details:not([open])"); d; d = d.parentElement && d.parentElement.closest("details:not([open])")) d.open = true;
    const rolle = el.closest(".zn-rolle"), b = rolle ? rolle.getBoundingClientRect() : { top: 0, bottom: fenster.innerHeight }, oben = Math.max(0, b.top), h = Math.min(fenster.innerHeight, b.bottom) - oben, r = el.getBoundingClientRect(); if (zuletzt && r.top >= oben && r.bottom <= oben + h) return;   // la liste roule dans son cadre : c'est là que la carte doit se voir
    zuletzt = t; const f = flaecheVon(el); if (f) hoeheSetzen(f, Math.max(0, f.scrollTop + r.top - oben - Math.max(0, (h - r.height) / 2)));
  };
  for (const g of GESTEN) fenster.addEventListener(g, halt, { capture: true, passive: true });
  uhr = fenster.setInterval(schritt, 120); return halt;
}
