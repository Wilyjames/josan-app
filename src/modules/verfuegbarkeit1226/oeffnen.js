// « Wer ist da? » · ouvrir la feuille d'ailleurs (Wily, une carte) : elle vit dans le Wochenplan, on y va d'abord. Sans import lourd.
let stand = Object.freeze({ offen: false, woche: null }); const hoerer = new Set();
const setzen = (n) => { stand = Object.freeze(n); for (const f of [...hoerer]) f(); };
export const blattStand = () => stand;
export const blattAbo = (f) => { hoerer.add(f); return () => hoerer.delete(f); };
export const blattSchliessen = () => setzen({ offen: false, woche: null });
export const blattWoche = (woche) => setzen({ offen: true, woche });
/** `woche` : ein Montag (ISO) ; nichts = die Woche des Plans. */
export function werIstDaOeffnen(woche = null) {
  setzen({ offen: true, woche: /^\d{4}-\d{2}-\d{2}$/.test(String(woche || "")) ? woche : null });
  if (typeof window === "undefined" || /^\/plan(\/|$)/.test(window.location.pathname)) return;
  window.history.pushState({ josanOrt: "/plan" }, "", "/plan"); window.dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: "/plan" } }));
}
