// ============================================================
//  30.10.2026 · K4-L-FEHLERTEXTE (Audit G6, 37-2) — « KONNTE NICHT GELADEN
//  WERDEN » STATT « KEINE EINTRÄGE ».
//
//  `useLeseFehler(quelle)` (lib/leseFehlerHook.js) hört auf den Lesefehler-Stand
//  (`lib/leseFehler.js`, gespeist von `sGet`). `LeseFehlerHinweis` ist die Fehlerform eines leeren
//  Zustands : deutscher Satz, « Erneut laden ». Ohne eigenes `onErneut` liest
//  der Knopf die gefallenen Schlüssel neu und invalidiert deren Abfragen.
// ============================================================
import { useState } from "react";
import { tt } from "../i18n.js";
import { useLeseFehler, quelleNeuLaden } from "../lib/leseFehlerHook.js";

/**
 * Die Fehlerform eines leeren Zustands.
 * `fehler` erzwingt sie (z. B. `q.isError`), sonst zählt der Lesefehler-Stand von `quelle`.
 */
export function LeseFehlerHinweis({ quelle = null, fehler = false, onErneut = null, text = null, className = "empty" }) {
  const f = useLeseFehler(quelle);
  const [laeuft, setLaeuft] = useState(false);
  if (!f && !fehler) return null;
  const erneut = async () => {
    setLaeuft(true);
    try { if (onErneut) await onErneut(); else await quelleNeuLaden(quelle); } finally { setLaeuft(false); }
  };
  return (
    <div className={className + " lese-fehler"} role="alert">
      <span>{text || tt("Konnte nicht geladen werden — die Daten wurden nicht gelesen, die Liste ist also nicht unbedingt leer.")}</span>{" "}
      <button type="button" className="btn-ghost sm" onClick={erneut} disabled={laeuft}>
        {laeuft ? tt("Wird geladen …") : tt("Erneut laden")}</button>
    </div>);
}

/** Ein leerer Zustand, der bei einem Lesefehler von `quelle` zur Fehlerform wird.
 *  K1-FEHLERTEXTE (30.10) : `fehler` (z. B. `q.isError` einer Abfrage) erzwingt sie ebenso. */
export function LeerOderFehler({ quelle = null, fehler = false, onErneut = null, className = "empty", children }) {
  const f = useLeseFehler(quelle);
  if (f || fehler) return <LeseFehlerHinweis quelle={quelle} fehler={!!fehler} onErneut={onErneut} className={className} />;
  return <div className={className}>{children}</div>;
}

/** K1-FEHLERTEXTE-2 (30.10) — MEHRERE QUELLEN EINER ANSICHT. Je Quelle
 *  `[Name, isError, refetch]` ; fällt eine, nennt der Hinweis sie beim Namen,
 *  « Erneut laden » holt die gefallenen neu. Sonst rechnet die Ansicht ohne sie
 *  (ein Lohn ohne Abwesenheiten, ein Dossier ohne Klärungen …) und sagt nichts. */
export function QuellenFehler({ quellen = [], className = "hint", text = null }) {
  const fehlt = quellen.filter((x) => x && x[1]);
  if (!fehlt.length) return null;
  return <LeseFehlerHinweis fehler className={className} onErneut={() => Promise.all(fehlt.map((x) => (typeof x[2] === "function" ? x[2]() : null)))}
    text={`${tt("Nicht geladen")}: ${fehlt.map((x) => tt(x[0])).join(", ")} — ${text || tt("die Anzeige ist unvollständig.")}`} />;
}
