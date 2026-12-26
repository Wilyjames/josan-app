// WILY · « WER IST FREI? » HÖRT AUF DIE EINSATZLEITUNG (A1, 26.12.2026 ; clé plan:verfuegbarkeit_woche_1226) — PUR. Die Regel steht in lib/verfuegbarkeit, hier nur ihr Wort für einen Zeitraum.
// Hat niemand etwas gesagt, ist der Schlüssel aus oder die Liste nicht gelesen : dieselbe Antwort wie zuvor (Chef, 26.12. 17:23 : die Liste der Mitarbeiter gilt).
import { verfWirksam, werDaStand, wortAm } from "../verfuegbarkeit/wirksam1226.js";

const tageVon = (von, bis) => { const l = []; for (let t = Date.parse(`${von}T12:00:00Z`), e = Date.parse(`${bis || von}T12:00:00Z`); t <= e && l.length < 400; t += 864e5) l.push(new Date(t).toISOString().slice(0, 10)); return l; };
/** Das Wort, das an einem dieser Tage « nein » sagt ; sonst null. */
export const sagtNein = (m, von, bis = von) => { if (!werDaStand()) return null; for (const t of tageVon(von, bis)) { const w = wortAm(m, t); if (w && w.wort === "nein") return w; } return null; };
/** Die gemeldeten Tage, mit dem Wort der Einsatzleitung darüber (auch ihr « doch da »). */
export const verfMit = (verf, leute, von, bis = von) => (werDaStand() ? verfWirksam(verf || {}, leute, tageVon(von, bis)) : verf || {});
/** Der Satz unter der Liste ; "" : niemand. */
export const neinSatz = (l) => { const n = l.map((m) => String(m.name || "").trim()).filter(Boolean).sort((a, b) => a.localeCompare(b, "de")); return n.length ? `Nicht verfügbar laut Einsatzleitung: ${n.slice(0, 8).join(", ")}${n.length > 8 ? ` und ${n.length - 8} weitere` : ""}.` : ""; };
