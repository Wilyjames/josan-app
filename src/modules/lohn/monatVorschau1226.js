// ============================================================
//  A6 · 26.12.2026 — DIE LAGE LIEST DEN MONAT SELBST (Verbot 13 des Chefs : « nicht gelesen » heißt lesen, nicht löschen).
//  Bis heute kannte die Lohnbuchhaltung die Zeile « Monatsabschluss » erst, wenn der Schirm « Lohn (automatisch) » einmal offen war. Ab dem 25. liest die Lage jetzt
//  dieselbe Prüfung : lohnKetteLesen (nur Lesen, Rechte von heute), geteilt mit dem Zwilling und fünf Minuten gemerkt (ablaeufe/lohnSicht.js). Kein zweites Rechnen, nichts wird geschrieben.
//  Eine Lücke bleibt « nicht gelesen » und wird nachgeholt ; nie eine erfundene 0. Der Schirm Lohn meldet weiter wie bisher (LohnBereich.jsx, onVorschau).
// ============================================================
import { useEffect } from "react";
import { berlinTag } from "../../lib/dates.js";
import { LOHN_ABSCHLUSS_AB_TAG, monatAbschlussQuelle } from "../../lib/vorschau/lohn.js";

const NOCHMAL_MS = Object.freeze([20000, 60000, 180000]), RUHE_MS = 1500;
/** PUR. Was die Kette gelesen hat → { monatNichtAbschliessbar } ; null : nicht gelesen (kein Recht, anderer Monat, Abschluss, Klärungen oder Prüfung fehlen). */
export function vorschauAus(D, jetzt = new Date()) {
  const m = berlinTag(jetzt).slice(0, 7); if (!D || D.darf === false || D.monat !== m || !D.abschluss) return null;
  const zu = !!(D.abschluss[m] && D.abschluss[m].status === "geschlossen"); if (!zu && (!D.klaerungen || !D.pruefung)) return null;
  const l = monatAbschlussQuelle({ monat: m, pruefung: D.pruefung, geschlossen: zu, jetzt }); return l ? { monatNichtAbschliessbar: l } : null;
}
/** Der laufende Monat ; ist der vorige noch dran (monatDran), liest die Kette ihn eigens. */
export async function vorschauLesen(profil, { jetzt = new Date(), geteilt = null, lesen = null } = {}) {
  const heute = berlinTag(jetzt), g = await (geteilt || (await import("../zwillingNeu/ablaeufe/lohnSicht.js")).lohnMonatGeteilt)(profil); let D = g && g.D;
  if (D && D.darf !== false && D.monat !== heute.slice(0, 7)) D = await (lesen || (await import("./kette1223/lesen.js")).lohnKetteLesen)({ profil, monat: heute.slice(0, 7), heute });
  return vorschauAus(D, jetzt);
}
export const abHeute = (jetzt = new Date()) => +berlinTag(jetzt).slice(8, 10) >= LOHN_ABSCHLUSS_AB_TAG;

/** `an` : die Lohnbuchhaltung steht auf der Lage. Erst wenn der Schirm steht ; danach nur, wenn sich am Lohn etwas geändert hat oder eine Lücke blieb. */
export function useMonatVorschau({ an, profil, setzen }) {
  useEffect(() => {
    if (!an || !abHeute()) return undefined;
    let lebt = true, t = null, ab = null, n = 0, laeuft = false, wieder = false;
    const plan = (ms) => { clearTimeout(t); t = setTimeout(los, ms); };
    async function los() {
      if (!lebt) return; if (laeuft) { wieder = true; return; } if (typeof document !== "undefined" && document.hidden) { plan(NOCHMAL_MS[0]); return; }
      laeuft = true; let q = null;
      try { if (!ab) { const S = await import("../zwillingNeu/ablaeufe/lohnSicht.js"); if (!lebt) return; ab = S.lohnHoeren(() => { n = 0; plan(RUHE_MS); }); } q = await vorschauLesen(profil); } catch (e) { console.warn("[lage] Monat:", String((e && e.message) || e).slice(0, 160)); } finally { laeuft = false; }
      if (!lebt) return; if (q) setzen((alt) => (JSON.stringify(alt) === JSON.stringify(q) ? alt : q));
      if (wieder) { wieder = false; plan(RUHE_MS); } else if (!q && n < NOCHMAL_MS.length) { plan(NOCHMAL_MS[n]); n += 1; }
    }
    plan(RUHE_MS);
    return () => { lebt = false; clearTimeout(t); if (ab) ab(); };
  }, [an, profil, setzen]);
}
