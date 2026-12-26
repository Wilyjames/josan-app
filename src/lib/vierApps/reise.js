// ============================================================
//  VIER APPS · LE VOYAGE (SMART-3, 26.12.2026) — avec quelle chose on arrive, d'où l'on vient, et le retour au même endroit.
//  Seulement dans la mémoire de la page : aucun nom dans l'adresse, rien sur l'appareil ni au serveur. Une demi-heure, puis il s'oublie.
//  STELLE = { app, pfad, hoehe, eintrag } : l'adresse, la hauteur de la surface qui défile, la ligne (data-eintrag) d'où l'on est parti.
// ============================================================
import { stelleMerken, stelleVon } from "../zwilling/rueckStelle1225.js";
import { flaecheVon, hoeheSetzen } from "../../modules/zwillingNeu/mein/rollen.js";

export const REISE_MS = 30 * 60000;
const FRIST = 8000, RUHE = 900, GESTEN = ["wheel", "touchstart", "pointerdown", "keydown"];
let reise = null, nr = 0; const hoerer = new Set(), ruf = () => { for (const f of [...hoerer]) f(); };
export const reiseAbo = (f) => { hoerer.add(f); return () => { hoerer.delete(f); }; };

/** Vor dem Weg : wo die Person gerade ist. `el` : das Element, das sie gedrückt hat, oder null. */
export function stelleJetzt(app, el = null, fenster = window) {
  const f = el && !el.closest("dialog") ? flaecheVon(el) : fenster.document.scrollingElement, z = stelleVon(el);
  return { app, pfad: fenster.location.pathname + fenster.location.search, hoehe: f ? Math.max(0, Math.round(f.scrollTop)) : 0, eintrag: z ? z.eintrag : null, wo: z ? z.wo || "" : "" };
}
/** Der Weg ist offen : { app (Ziel), sache, von: STELLE, mehr? } */
export function reiseLegen({ app, sache, von = null, ...mehr }, jetzt = Date.now()) { reise = { ...mehr, app, sache, von, um: jetzt, nr: (nr += 1) }; ruf(); return reise; }
/** Später gelesen (welcher Chat, wer zur Wahl steht) : es kommt nur zu DIESER Reise dazu. */
export function reiseNachtragen(n, mehr) { if (!reise || reise.nr !== n) return false; reise = { ...reise, ...mehr }; ruf(); return true; }
/** Mit welcher Sache kam die Person in diese Anwendung ? → { sache, von, … } | null. Liest nur. */
export function reiseFuer(app, jetzt = Date.now()) { return reise && reise.app === app && jetzt - reise.um < REISE_MS ? reise : null; }
export function reiseWeg() { if (!reise) return; reise = null; ruf(); }

/** Zur Höhe von vorhin, solange der Bildschirm noch wächst ; die Person rollt oder tippt : es hört auf. → anhalten */
function zurHoehe(hoehe, fenster) {
  if (!(hoehe > 0)) return () => {}; const t0 = Date.now(); let gut = 0, uhr = null;
  const halt = () => { fenster.clearInterval(uhr); for (const g of GESTEN) fenster.removeEventListener(g, halt, true); };
  const schritt = () => { const t = Date.now(), f = fenster.document.scrollingElement; if (t - t0 > FRIST || (gut && t - gut > RUHE)) { halt(); return; } if (!f) return; if (Math.abs(f.scrollTop - hoehe) > 2) { hoeheSetzen(f, hoehe); gut = 0; } if (Math.abs(f.scrollTop - hoehe) <= 2) gut ||= t; };
  for (const g of GESTEN) fenster.addEventListener(g, halt, { capture: true, passive: true }); uhr = fenster.setInterval(schritt, 120); return halt;
}
/** Zurück : dieselbe Adresse, dieselbe Zeile, sonst dieselbe Höhe. false : es gibt keinen Rückweg. */
export function zurueckGehen(app, fenster = window, stadt = null) {
  const r = reiseFuer(app), v = r && r.von; if (!v || !v.pfad) return false;
  try {
    if (v.app === "zwilling" && stadt) { if (!stadt(r.sache)) return false; reiseWeg(); return true; }   // die Stadt hat keine eigene Adresse : sie geht wieder auf dieser Sache auf
    if (v.eintrag) stelleMerken({ eintrag: v.eintrag, pfad: v.pfad.split("?")[0], wo: v.wo || "" });
    fenster.history.pushState(fenster.history.state, "", v.pfad); fenster.dispatchEvent(new fenster.PopStateEvent("popstate", { state: fenster.history.state }));
    if (!v.eintrag) zurHoehe(v.hoehe, fenster); reiseWeg(); return true;
  } catch (e) { console.warn("[vier-apps] zurück", e && e.message); return false; }
}
