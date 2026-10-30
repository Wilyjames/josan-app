// ============================================================
//  30.10.2026 · K4-L-FEHLERTEXTE (Audit G6, 37-2) — « KONNTE NICHT GELADEN
//  WERDEN » STATT « KEINE EINTRÄGE ».
//
//  `useLeseFehler(quelle)` hört auf den Lesefehler-Stand (`lib/leseFehler.js`,
//  gespeist von `sGet`). `LeseFehlerHinweis` ist die Fehlerform eines leeren
//  Zustands : deutscher Satz, « Erneut laden ». Ohne eigenes `onErneut` liest
//  der Knopf die gefallenen Schlüssel neu und invalidiert deren Abfragen.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../i18n.js";
import { aufLeseFehler, leseFehlerFuer, leseFehlerErneut } from "../lib/leseFehler.js";
import { invalidierungFuer } from "../lib/echtzeitAbgleich.js";
import { queryClient } from "../data/queryClient.js";

const schluessel = (quelle) => (quelle == null ? [] : Array.isArray(quelle) ? quelle : [quelle]).filter((k) => typeof k === "string" && k);

/** Der aktuelle Lesefehler einer Quelle (Schlüssel oder Liste), sonst `null`. */
export function useLeseFehler(quelle) {
  const kennung = schluessel(quelle).join("|");
  const [f, setF] = useState(() => (kennung ? leseFehlerFuer(kennung.split("|")) : null));
  useEffect(() => {
    if (!kennung) { setF(null); return undefined; }
    const keys = kennung.split("|");
    setF(leseFehlerFuer(keys));
    return aufLeseFehler(() => setF(leseFehlerFuer(keys)));
  }, [kennung]);
  return f;
}

/** Die gefallenen Schlüssel neu lesen und ihre Abfragen auffrischen. */
export function quelleNeuLaden(quelle) {
  return leseFehlerErneut(schluessel(quelle), (keys) => {
    const inv = invalidierungFuer({ keys });
    if (inv.alle) return queryClient.invalidateQueries();
    return Promise.all(inv.queryKeys.map((qk) => queryClient.invalidateQueries({ queryKey: qk })));
  });
}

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

/** Ein leerer Zustand, der bei einem Lesefehler von `quelle` zur Fehlerform wird. */
export function LeerOderFehler({ quelle, onErneut = null, children }) {
  const f = useLeseFehler(quelle);
  if (f) return <LeseFehlerHinweis quelle={quelle} onErneut={onErneut} />;
  return <div className="empty">{children}</div>;
}
