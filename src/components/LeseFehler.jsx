// ============================================================
//  30.10.2026 · K4-L-FEHLERTEXTE (Audit G6, 37-2) — « KONNTE NICHT GELADEN
//  WERDEN » STATT « KEINE EINTRÄGE ».
//
//  `useLeseFehler(quelle)` (lib/leseFehlerHook.js) hört auf den Lesefehler-Stand
//  (`lib/leseFehler.js`, gespeist von `sGet`). `LeseFehlerHinweis` ist die Fehlerform eines leeren
//  Zustands : deutscher Satz, « Erneut laden ». Ohne eigenes `onErneut` liest
//  der Knopf die gefallenen Schlüssel neu und invalidiert deren Abfragen.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../i18n.js";
import { useLeseFehler, quelleNeuLaden } from "../lib/leseFehlerHook.js";

/** Solange der Hinweis steht : ein « online » → einmal neu lesen. Gibt das Abmelden zurück. */
export function beiNetzNeuLesen(zeigt, lesen, fenster = typeof window === "undefined" ? null : window, warten = 1500) {
  if (!zeigt || !fenster || !fenster.addEventListener) return undefined;
  let t = 0;
  const an = () => { clearTimeout(t); t = setTimeout(lesen, warten); };
  fenster.addEventListener("online", an);
  return () => { clearTimeout(t); fenster.removeEventListener("online", an); };
}

/** MA-TELEFON 23.12 : kommt das Netz zurück, liest der Hinweis von allein neu — derselbe Weg wie der Knopf. Vorher blieb
 *  « konnte nicht geladen werden » stehen, bis jemand tippte. 1,5 s Abstand : zuerst geht die Warteschlange raus. */
function NetzNochmal({ lesen }) {
  const letzte = useRef(lesen);
  useEffect(() => { letzte.current = lesen; });
  useEffect(() => beiNetzNeuLesen(true, () => letzte.current()), []);
  return null;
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
    try { if (onErneut) await onErneut(); else await quelleNeuLaden(quelle); } catch (e) { console.warn("[lese-fehler] erneut", e); } finally { setLaeuft(false); }   // REV-COMPONENTS 8 = mod-components 9 : la panne reste dite par le texte, le rejet ne s'échappe plus du clic
  };
  return (
    <div className={className + " lese-fehler"} role="alert">
      <span>{text || tt("Konnte nicht geladen werden — die Daten wurden nicht gelesen, die Liste ist also nicht unbedingt leer.")}</span>{" "}
      <button type="button" className="btn-ghost sm" onClick={erneut} disabled={laeuft}>
        {laeuft ? tt("Wird geladen …") : tt("Erneut laden")}</button>
      <NetzNochmal lesen={erneut} />
    </div>);
}

/** Ein leerer Zustand, der bei einem Lesefehler von `quelle` zur Fehlerform wird. */
export function LeerOderFehler({ quelle, onErneut = null, children }) {
  const f = useLeseFehler(quelle);
  if (f) return <LeseFehlerHinweis quelle={quelle} onErneut={onErneut} />;
  return <div className="empty">{children}</div>;
}
