// S2 26.12.2026 (COORD : jeder Betrag, den Wily sagt, steht auf dem Schirm) — « Zur Quelle » öffnet den Schirm mit dem Zeitraum und dem Reiter der Antwort.
// Wer den Schirm öffnet, legt den Wunsch hier ab ; der Schirm liest ihn beim Öffnen. Er gilt kurz, liegt nur im Speicher der Seite, und die Rechte prüft weiter die Tür der App.
const FRIST = 15000; let wunsch = null; const hoerer = new Set();
/** @param ziel {view, reiter?, zeit?: {periode, anker}} ; ohne Reiter und Zeit bleibt der Schirm, wie er war. */
export function zielWuenschen(ziel, jetzt = Date.now()) {
  wunsch = ziel && ziel.view && (ziel.reiter || ziel.zeit) ? { view: ziel.view, reiter: ziel.reiter || null, zeit: ziel.zeit || null, um: jetzt } : null;
  if (wunsch) for (const h of [...hoerer]) h(); return ziel;
}
/** Der Wunsch für einen dieser Schirme, solange er frisch ist. */
export const zielWunsch = (views, jetzt = Date.now()) => (wunsch && jetzt - wunsch.um >= 0 && jetzt - wunsch.um <= FRIST && [].concat(views).includes(wunsch.view) ? wunsch : null);
/** Ist der Schirm schon offen, meldet sich der neue Wunsch hier. */
export function zielWunschHoeren(h) { hoerer.add(h); return () => { hoerer.delete(h); }; }
