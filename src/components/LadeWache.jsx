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
  const knopf = { padding: "11px 22px", minHeight: 44, borderRadius: 12, fontWeight: 800, cursor: "pointer", fontFamily: "inherit" };
  return (<>
    {/* 24.12 : dans l'écran de démarrage (.boot, fond foncé), le texte était noir sur bleu nuit */}
    {kompakt ? <style>{'.boot [data-anker="lade.wache"]{color:#D8DFE9}'}</style> : null}
    <div role="alert" data-anker="lade.wache" data-grund={grund || "zeit"} style={kompakt
      ? { padding: 16, lineHeight: 1.6 }
      : { minHeight: "100svh", background: "#0A1523", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: 24, textAlign: "center", color: "#D8DFE9", fontFamily: "var(--jf)" }}>
      <div style={{ fontWeight: 700, fontSize: kompakt ? undefined : "var(--fs-2xl)" }}>{tt(ladeWacheText(grund))}</div>
      <div style={{ opacity: 0.8, maxWidth: 360, lineHeight: 1.55 }}>{tt("Bitte neu laden. Bleibt der Fehler, bitte die Disposition informieren.")}</div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
        <button type="button" className={kompakt ? "btn-prim" : undefined} onClick={neuLaden} style={kompakt ? undefined : { ...knopf, border: "1px solid rgba(212,188,133,.5)", background: "linear-gradient(135deg,#D4BC85,#B99A56)", color: "#12253D" }}>{tt("Neu laden")}</button>
        {typeof onAbmelden === "function" && (
          <button type="button" onClick={onAbmelden} style={{ ...knopf, border: "1px solid rgba(255,255,255,.2)", background: "rgba(255,255,255,.08)", color: "#fff" }}>{tt("Abmelden")}</button>
        )}
      </div>
    </div>
  </>);
}
