// SMART-2 · 26.12.2026 (clé plan:verfuegbarkeit_woche_1226) — was der Woche fehlt, für Smart. Gerechnet wird wie im Blatt « Wer ist da? » (verfuegbarkeit1226/mangel.js), dieselbe Zahl, dieselben Worte.
// Hat für die Woche niemand etwas gesagt, ist sie nicht gelesen, oder fehlt niemand: null, und Smart bleibt, wie es war.
import { tt } from "../../../i18n.js";
import { werDaStand } from "../../../lib/verfuegbarkeit/wirksam1226.js";

/** `stand` : der Stand, mit dem gerechnet wurde ; `tage` : 1 für die Probe von morgen (am Sonntag ist das die nächste Woche). */
export async function mangelFuerSmart(stand, { jetzt = Date.now(), tage = 0 } = {}) {
  if (!werDaStand() || !stand || !Array.isArray(stand.weeks)) return null;
  try {
    const [{ mangelDerWoche }, { montagHeute }] = await Promise.all([import("../../verfuegbarkeit1226/mangel.js"), import("../../einsatzsteuerung/besterPlan/sicht.js")]);
    const m = mangelDerWoche({ woche: montagHeute(jetzt + tage * 864e5), stand: null, weeks: stand.weeks, sd: stand.sd, verf: stand.verf, antraege: stand.antraege, qualis: stand.qualis, vw: { schulungen: stand.schulungen, maDokumente: stand.maDokumente, dokumentTypen: stand.dokumentTypen, maFunktionen: stand.maFunktionen }, jetzt: new Date(jetzt) });
    return m && m.summe > 0 ? m : null;
  } catch (e) { console.warn("[smart] Mangel nicht gerechnet", e); return null; }
}
/** « Es fehlen Leute: 3 Schichten ohne Person, 2 Sakra, 1 Sicherungsposten. » ; "" ohne Mangel. */
export const mangelWort = (m) => (!m ? "" : `${tt("Es fehlen Leute")}: ${m.summe} ${tt(m.summe === 1 ? "Schicht ohne Person" : "Schichten ohne Person")}${(m.jeFunktion || []).length ? ` (${m.jeFunktion.map((f) => `${f.anzahl} ${tt(f.funktion)}`).join(", ")})` : ""}.`);
