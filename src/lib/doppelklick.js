// ============================================================
//  29.10.2026 · K4-PLUS (Leitstand K4 ; Koordinator #43 6493588420) —
//  EIN « + … » JE ABSICHT, NICHT JE KLICK.
//
//  Gemessen (Bank k4/k4-plus-doppelklick) : ein Doppelklick auf « + Baustelle »
//  (addB), auf « ＋ Baustelle » der Wochenmatrix (addForDay), auf « + Material »
//  und auf « + Zuschlag-Regel » legte ZWEI Einträge an. Die Sperre `addLaeuft`
//  von addB wurde im `finally` derselben Funktion wieder gelöst — sie hielt
//  keinen zweiten Klick.
//
//  DIE REGEL (Leitstand K4) : eine Geste mit demselben Schlüssel (Geste +
//  Kontext, z. B. Woche und Tag) ist gesperrt,
//   · solange ihr Schreiben läuft (bis zur Bestätigung oder zum Fehler,
//     höchstens `frist`) — ein langsames Netz lässt den zweiten Klick nach
//     1–2 s kommen, während das erste Schreiben noch offen ist ;
//   · und ZUSÄTZLICH `ms` nach dem angenommenen Klick (das Doppelklick-Fenster).
//  Danach legt ein Klick wieder an : zwei gewollte Einträge bleiben möglich.
//  Ein gesperrter Klick tut nichts — er ist dieselbe Absicht wie der erste.
//  Kein Recht, kein Schalter. Verwandt : modules/verwaltung/neueFiche.js
//  (K4-BUERO-NAME, dieselbe Regel für « + Mitarbeiter ») — Vereinheitlichung offen.
// ============================================================
export const DOPPELKLICK_MS = 800;
export const DOPPELKLICK_FRIST_MS = 20000;

export function doppelklickSperre({ ms = DOPPELKLICK_MS, frist = DOPPELKLICK_FRIST_MS, jetzt = () => Date.now() } = {}) {
  const offen = new Map();   // schlüssel → { seit, laeuft: Promise|null }
  const gesperrt = (k, t) => {
    const e = offen.get(k);
    if (!e) return false;
    const alter = t - e.seit;
    if (alter >= frist || (!e.laeuft && alter >= ms)) { offen.delete(k); return false; }
    return true;
  };
  return {
    /** Darf die Geste `schluessel` jetzt anlegen ? Wenn ja, ist sie ab jetzt gesperrt. */
    frei(schluessel) {
      const k = String(schluessel); const t = jetzt();
      if (gesperrt(k, t)) return false;
      offen.set(k, { seit: t, laeuft: null });
      if (offen.size > 100) for (const kk of [...offen.keys()]) gesperrt(kk, t);
      return true;
    },
    /** Hält die Sperre von `schluessel`, bis `schreiben` (Promise) fertig ist — Erfolg oder Fehler. */
    halten(schluessel, schreiben) {
      const e = offen.get(String(schluessel));
      if (!e || !schreiben || typeof schreiben.then !== "function") return schreiben;
      const p = Promise.resolve(schreiben).then(() => {}, () => {});
      e.laeuft = p;
      p.then(() => { if (e.laeuft === p) e.laeuft = null; });
      return schreiben;
    },
  };
}

/** Die eine Sperre der Plan- und Stammdaten-Schirme. */
export const doppelklick = doppelklickSperre();
