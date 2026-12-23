// A1 (23.12.2026) — « Ersatz vorbereiten » : où en est la chaîne, et quel est le prochain pas. Pur.
/** Où en est-on ? `gewaehlt` → `schritt` (le prochain) → `null` (rien à dire). */
export function weiterLage({ ersatz = "", kette = null, schritte = [], kernJa = false } = {}) {
  if (!ersatz || !kette || kette.abgebrochen) return null;
  if (!kernJa) return schritte.length ? { art: "gewaehlt" } : null;
  const stand = (code) => ((kette.schritte || []).find((x) => x && x.code === code) || {});
  const s = schritte.find((x) => x && stand(x.code).stand !== "erledigt");
  if (!s) return null;
  const st = stand(s.code);
  return { art: "schritt", code: s.code, nr: s.nr, label: s.label, text: st.stand === "fehlgeschlagen" ? "fehlgeschlagen" : st.freigabe ? "ausfuehren" : "ja" };
}
