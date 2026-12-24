// 25.12.2026 · Was heute schon gedrückt wurde, bleibt an seiner Stelle stehen, auch wenn die Zeile neu gezeichnet wird : Ursache + genau diese Dinge + diese Person + dieser Tag. Nur im Speicher dieser Sitzung.
import { berlinTag } from "../../lib/dates.js";

const DA = new Map();
export const schluessel = (ursache, dinge, wer) => [berlinTag(wer.jetzt || new Date()), wer.id || wer.name || "", wer.drole || "", ursache, dinge.map((d) => d.id).sort().join("|")].join("¦");
export const erledigtLesen = (k) => DA.get(k) || null;
export function erledigtLegen(k, x) { if (x) DA.set(k, x); else DA.delete(k); }
export const erledigtLeer = () => DA.clear();
