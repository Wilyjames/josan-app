// W1-j (Audit 30.10.2026) — der Lesefehler eines Bereichs, auf Deutsch, mit
// „Erneut versuchen“ (refetch, kein Neuladen der Seite). Gleiche Form wie die
// kompakte LadeWache von K4-MA-SPINNER. `veraltet`: ein Band über dem letzten
// Stand statt eines Ersatzschirms. Regel: lib/leseZustand.js.
import { tt } from "../i18n.js";

export default function LeseFehler({ text, onErneut, veraltet = false, anker = "lese.fehler" }) {
  const knopf = typeof onErneut === "function"
    && <button type="button" className={veraltet ? "btn-ghost sm" : "btn-prim"} style={{ width: "auto" }}
      onClick={() => onErneut()}>↻ {tt("Erneut versuchen")}</button>;
  if (veraltet) return (
    <div className="hint" role="status" data-anker={anker} data-zustand="veraltet"
      style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
      <span>⚠ {tt("Keine Verbindung — angezeigt wird der zuletzt gelesene Stand.")}</span>{knopf}
    </div>);
  return (
    <div role="alert" data-anker={anker} data-zustand="fehler" style={{ padding: 16, lineHeight: 1.6 }}>
      <div style={{ fontWeight: 700 }}>⚠ {tt(text || "Die Daten konnten nicht geladen werden")}</div>
      <div style={{ opacity: 0.8, margin: "4px 0 10px" }}>{tt("Bitte Verbindung prüfen und erneut versuchen. Bleibt der Fehler, bitte die Disposition informieren.")}</div>
      {knopf}
    </div>);
}
