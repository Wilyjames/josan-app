// 25.12.2026 · Was heute schon gedrückt wurde, bleibt an seiner Stelle stehen, auch wenn die Zeile neu gezeichnet wird : Ursache + genau diese Dinge + diese Person + dieser Tag. Nur im Speicher dieser Sitzung.
import { berlinTag } from "../../lib/dates.js";

const DA = new Map(), GEDRUECKT = new Set(), LAEUFT = new Set(), HOERER = new Set();
export const schluessel = (ursache, dinge, wer) => [berlinTag(wer.jetzt || new Date()), wer.id || wer.name || "", wer.drole || "", ursache, dinge.map((d) => d.id).sort().join("|")].join("¦");
export const erledigtLesen = (k) => DA.get(k) || null;
export function erledigtLegen(k, x) { if (x) DA.set(k, x); else DA.delete(k); for (const f of [...HOERER]) f(); }
export const erledigtAbonnieren = (f) => { HOERER.add(f); return () => HOERER.delete(f); };
/** An dieser Stelle läuft gerade ein Druck, auch wenn sie inzwischen neu eingehängt ist. */
export const laeuftSetzen = (k, an) => { if (an) LAEUFT.add(k); else LAEUFT.delete(k); };
export const laeuftHier = (k) => LAEUFT.has(k);
/** « Ja » zu Wily drückt einen Knopf ohne Klick, ein einziges Mal je Stelle, Lösung und `nr` (jedes neue « Ja » hat seine) : true nur beim ersten Fragen. */
export function einmalDruecken(k, id, nr = "") { const x = `${k}¦${id}¦${nr}`; if (GEDRUECKT.has(x)) return false; GEDRUECKT.add(x); return true; }
export const erledigtLeer = () => { DA.clear(); GEDRUECKT.clear(); LAEUFT.clear(); };
