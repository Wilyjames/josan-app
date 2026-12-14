// ============================================================
//  AUTO-TERRAIN lot 2 (14.12.2026) — carte « Mitarbeiter-App » : « Heute automatisch erledigt: n », et en « wartet auf
//  dich » le seul vrai humain : les gestes annoncés encore dans leur délai d'Einspruch, avec « Nicht ausführen ».
//  Clés AUS : aucune lecture, rien n'est rendu. Styles : jetons du thème ; aucun px hors 1px ; aucun texte technique.
// ============================================================
import { useCallback, useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { terrainKarteSicht, terrainHeuteLesen, terrainEinspruch, terrainMeldungGfSetzen } from "../autopilotTerrain.js";

const S = Object.freeze({
  karte: { display: "grid", gap: "var(--sp-3)", minWidth: 0, padding: "var(--sp-4)", background: "var(--flaeche)", color: "var(--tinte)",
    border: "1px solid var(--linie)", borderRadius: "var(--r2)", boxShadow: "var(--sh-1)", overflowWrap: "anywhere" },
  h: { margin: 0, fontSize: "var(--fs-md)", fontWeight: 800, lineHeight: 1.25 },
  satz: { margin: 0, fontSize: "var(--fs-md)", fontWeight: 700, lineHeight: 1.35 },
  liste: { margin: 0, padding: 0, listStyle: "none", display: "grid", gap: "var(--sp-2)" },
  zeile: { display: "grid", gap: "var(--sp-1)", fontSize: "var(--fs-sm)", lineHeight: 1.45 },
  muted: { margin: 0, fontSize: "var(--fs-sm)", color: "var(--tx-muted)" },
  schalter: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--sp-2)", fontSize: "var(--fs-sm)", lineHeight: 1.45,
    paddingTop: "var(--sp-2)", borderTop: "1px solid var(--linie)" },
});

export function AutopilotTerrainKarteAnsicht({ sicht, onEinspruch = null, onSchalter = null, laeuft = false }) {
  if (!sicht) return null;
  return (
    <section style={S.karte} aria-label={tt(sicht.titel)} data-autopilot-terrain="">
      <h3 style={S.h}>{tt(sicht.titel)}</h3>
      <p style={S.satz}>{tt(sicht.erledigt)}</p>
      {sicht.wartet.length ? <ul style={S.liste} aria-label={tt("Wartet auf dich")}>{sicht.wartet.map((w) => (
        <li key={w.id} style={S.zeile}><strong>{tt(w.titel)}</strong><span>{tt(w.grund)}</span><span style={S.muted}>{tt(w.frist)}</span>
          {onEinspruch && <span><button type="button" className="btn sm" disabled={laeuft} onClick={() => onEinspruch(w.id)} data-anker={"autopilot.terrain.einspruch." + w.id}>{tt("Nicht ausführen")}</button></span>}</li>))}</ul>
        : <p style={S.muted}>{tt(sicht.leer)}</p>}
      {sicht.schalter && <div style={S.schalter}><span>{tt(sicht.schalter.text)}</span>
        <button type="button" className={"btn sm" + (sicht.schalter.an ? " pri" : "")} role="switch" aria-checked={sicht.schalter.an}
          disabled={laeuft || !onSchalter} onClick={() => onSchalter && onSchalter(!sicht.schalter.an)} data-anker="autopilot.terrain.meldung-gf">
          {tt(sicht.schalter.an ? "Ein" : "Aus")}</button></div>}
    </section>
  );
}

export default function AutopilotTerrainKarte({ lesen = terrainHeuteLesen, einspruch = terrainEinspruch, schalten = terrainMeldungGfSetzen, toast = null }) {
  const [sicht, setSicht] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const [runde, setRunde] = useState(0);
  useEffect(() => { let lebt = true; lesen().then((d) => { if (lebt) setSicht(terrainKarteSicht(d)); }, () => {}); return () => { lebt = false; }; }, [lesen, runde]);
  const onEinspruch = useCallback(async (id) => {
    setLaeuft(true);
    try {
      const ok = await einspruch(id);
      if (toast) toast(tt(ok ? "Wird nicht ausgeführt" : "Nicht mehr möglich — die Frist ist vorbei"), ok ? undefined : "warn");
    } catch { if (toast) toast(tt("Nicht gespeichert — bitte erneut versuchen"), "err"); }
    finally { setLaeuft(false); setRunde((n) => n + 1); }
  }, [einspruch, toast]);
  const onSchalter = useCallback(async (an) => {
    setLaeuft(true);
    try { await schalten(an); if (toast) toast(tt(an ? "Eingeschaltet" : "Ausgeschaltet")); }
    catch { if (toast) toast(tt("Nicht gespeichert — bitte erneut versuchen"), "err"); }
    finally { setLaeuft(false); setRunde((n) => n + 1); }
  }, [schalten, toast]);
  return <AutopilotTerrainKarteAnsicht sicht={sicht} onEinspruch={onEinspruch} onSchalter={onSchalter} laeuft={laeuft} />;
}
