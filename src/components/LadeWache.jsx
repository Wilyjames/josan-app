// K4-MA-SPINNER · NOTFALL-HOTFIX Nr. 15 (30.10.2026) — kein Spinner dreht länger als ≈ 10 s.
// Bis zur Frist zeigt die Wache, was sie umschließt (den Spinner) ; danach einen deutschen
// Fehlertext mit dem Grund und „Neu laden“. Regeln und Texte: lib/ladeWache.js.
import { useEffect, useState } from "react";
import { tt } from "../i18n.js";
import { LADE_WACHE_MS, ladeWacheText } from "../lib/ladeWache.js";

const neuLaden = () => { try { window.location.reload(); } catch { /* ohne Fenster nichts zu tun */ } };

export default function LadeWache({ children = null, grund = null, ms = LADE_WACHE_MS, onAbmelden = null, kompakt = false }) {
  const [abgelaufen, setAbgelaufen] = useState(false);
  useEffect(() => {
    const uhr = setTimeout(() => setAbgelaufen(true), ms);
    return () => clearTimeout(uhr);
  }, [ms]);
  if (!abgelaufen) return children;
  // 25.12.2026 (Chef) : auf dem Weg zur Anmeldung kein Fehlertext. Der ganze Schirm behält sein Bild ; darunter nur die Knöpfe (der Grund steht für das Vorlesen im Namen des Bereichs).
  const knopf = { padding: "11px 22px", minHeight: 44, borderRadius: 12, fontWeight: 800, cursor: "pointer", fontFamily: "inherit" };
  return (<>
    {/* 24.12 : dans l'écran de démarrage (.boot, fond foncé), le texte était noir sur bleu nuit */}
    {kompakt ? <style>{'.boot [data-anker="lade.wache"]{color:#D8DFE9}'}</style> : null}
    {kompakt ? null : children}
    <div role={kompakt ? "alert" : "status"} aria-label={kompakt ? undefined : tt(ladeWacheText(grund))} data-anker="lade.wache" data-grund={grund || "zeit"} style={kompakt
      ? { padding: 16, lineHeight: 1.6 }
      : { position: "fixed", insetInline: 0, bottom: "max(28px, env(safe-area-inset-bottom))", zIndex: 41, display: "flex", justifyContent: "center", padding: "0 24px", fontFamily: "var(--jf)" }}>
      {kompakt ? <>
        <div style={{ fontWeight: 700 }}>{tt(ladeWacheText(grund))}</div>
        <div style={{ opacity: 0.8, maxWidth: 360, lineHeight: 1.55 }}>{tt("Bitte neu laden. Bleibt der Fehler, bitte die Disposition informieren.")}</div>
      </> : null}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
        <button type="button" className={kompakt ? "btn-prim" : undefined} onClick={neuLaden} style={kompakt ? undefined : { ...knopf, border: "1px solid rgba(212,188,133,.5)", background: "linear-gradient(135deg,#D4BC85,#B99A56)", color: "#12253D" }}>{tt("Neu laden")}</button>
        {typeof onAbmelden === "function" && (
          <button type="button" onClick={onAbmelden} style={{ ...knopf, border: "1px solid rgba(255,255,255,.2)", background: "rgba(255,255,255,.08)", color: "#fff" }}>{tt("Abmelden")}</button>
        )}
      </div>
    </div>
  </>);
}
