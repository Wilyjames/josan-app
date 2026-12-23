// MA-2 · 23.12.2026 — eine ohne Netz gesetzte Unterschrift geht von JEDEM Schirm aus hinaus. Bisher schickte sie nur die Leiste auf « Heute »
// (UnterwegsLeiste) : wer auf dem Dokument oder im Plan blieb, behielt sie auf dem Gerät, obwohl der Satz « wird übertragen, sobald Netz da ist » dastand.
// Hier steht nur der Anstoß ; geprüft und gesendet wird wie immer in unterwegs-sync.js (ein Durchgang zur Zeit, jede Geste genau einmal).
import { gestenLesen, GESTE_STATUS } from "../unterwegs-mappe.js";
import { kontoAktuell } from "../storage.js";

export const NACH_START = Object.freeze([5000, 15000, 40000]);
export const NACH_NETZ = Object.freeze([1500, 6000, 20000, 60000]);
const wartendeLesen = () => { const k = kontoAktuell(); const g = k ? gestenLesen({ konto: k }) : null; return Array.isArray(g) ? g.filter((x) => x.status === GESTE_STATUS.AUSSTEHEND).length : 0; };
const sendenEcht = async () => {
  const r = await (await import("./unterwegs-sync.js")).synchronisieren({ konto: kontoAktuell() });
  if (r && r.gelaufen) (await import("../../data/queryClient.js")).queryClient.invalidateQueries({ queryKey: ["dokumente"] });
};

/** Bindet die Anstöße an (Start, Netz zurück). Rend die Funktion, die sie wieder löst. */
export function unterschriftNachsendenAnbinden({ fenster = typeof window === "undefined" ? null : window, wartende = wartendeLesen, senden = sendenEcht,
  online = () => typeof navigator === "undefined" || navigator.onLine !== false } = {}) {
  if (!fenster || typeof fenster.addEventListener !== "function") return () => {};
  let uhren = [];
  const loesen = () => { uhren.forEach(clearTimeout); uhren = []; };
  const gang = () => { if (online() && wartende() > 0) Promise.resolve().then(senden).catch((e) => console.warn("[unterschrift] nachsenden", e)); };
  const planen = (zeiten) => { loesen(); uhren = zeiten.map((ms) => setTimeout(gang, ms)); };
  const an = () => planen(NACH_NETZ);
  fenster.addEventListener("online", an); planen(NACH_START);
  return () => { loesen(); fenster.removeEventListener("online", an); };
}
