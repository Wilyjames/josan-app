// MA-TELEFON · 23.12.2026 — un bloc fermé : une ligne qui dit ce qu'il contient, le contenu au toucher (ma:platz_1223).
import { tt } from "../../i18n.js";

const ZEILE = { cursor: "pointer", minHeight: "2.75rem", padding: "var(--sp-3) var(--sp-4)", boxSizing: "border-box", fontWeight: "var(--fw-text)", color: "var(--tinte)" };

export default function PlatzZu({ titel, anker, karte = true, text = "", children = null }) {
  return (
    <details className={karte ? "mx-card" : undefined} data-anker={anker} style={karte ? { padding: 0 } : undefined}>
      <summary style={ZEILE}>{tt(titel)}</summary>
      {text ? <p className="mx-lead" style={{ marginTop: 0 }}>{tt(text)}</p> : null}
      {children}
    </details>
  );
}
