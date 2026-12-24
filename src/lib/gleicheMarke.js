// ============================================================
//  Z3 · 24.12.2026 (F2) — DERSELBE INHALT NOCH EINMAL GESENDET: DIESELBE MARKE.
//  Gemessen (App, « Notiz an die GF ») : die Notiz kommt an, die Antwort geht verloren, der Schirm sagt « bitte später erneut
//  versuchen », die Person drückt noch einmal — und die GF hat sie zweimal. Der Server erkennt eine schon gesehene Marke, aber jeder
//  Druck zog eine neue. Hier : blieb der letzte Versuch mit genau diesem Inhalt ohne Antwort, geht seine Marke wieder mit.
//  Eine Antwort des Servers (ja oder nein) gibt sie frei : derselbe Text später ist eine neue Notiz. Nur im Speicher dieses Tabs.
// ============================================================
export const MARKE_GILT_MS = 30 * 60_000;

/** `neueMarke()` zieht eine Marke ; `ohneAntwort(r)` : hat der Server nichts gesagt ? (eine geworfene Ausnahme gilt immer so). */
export function gleicheMarke({ neueMarke, ohneAntwort, jetzt = Date.now }) {
  const offen = new Map();
  return async (inhalt, senden) => {
    const k = JSON.stringify(inhalt), alt = offen.get(k);
    const marke = alt && jetzt() - alt.am < MARKE_GILT_MS ? alt.marke : neueMarke();
    offen.set(k, { marke, am: jetzt() });
    const r = await senden(marke);          // wirft es, bleibt die Marke stehen
    if (!ohneAntwort(r)) offen.delete(k);
    return r;
  };
}
