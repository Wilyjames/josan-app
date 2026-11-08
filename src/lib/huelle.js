// ============================================================
//  30.10.2026 · AUDIT 15-K3 — LÄUFT DIE APP IN DER APP-HÜLLE (Capacitor) ?
//
//  In der Hülle (iOS-WKWebView) löst `window.print()` keinen Druck aus ; eine
//  native Druckbrücke gibt es nicht. Wer drucken anbietet, fragt hier, ob der
//  Knopf dort überhaupt etwas tut. Im Browser (Desktop und mobil) : `false`.
//  Die Hülle setzt `window.Capacitor` mit `isNativePlatform()` selbst.
// ============================================================
export function inAppHuelle(w = typeof window !== "undefined" ? window : null) {
  try {
    const c = w && w.Capacitor;
    return !!(c && typeof c.isNativePlatform === "function" && c.isNativePlatform());
  } catch { return false; }
}
