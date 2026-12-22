// ============================================================
//  C2-PLAN-QUELLEN · 22.12.2026 — LA LIGNE « QUELLEN » SOUS LA VILLE (clé fix:planspiel_quellen_halten_1222 ; montée par
//  host/appDaten.jsx, clé AN seulement). En un regard : tout est lu, ou quelle source manque, pourquoi, et de quand date ce qui
//  est montré. Cinq mots distincts : « gelesen », « noch nichts erfasst », « Stand von … », « kein Recht », « nicht gelesen ».
//  « Neu lesen » = la relecture complète que la ville fait déjà après un réglage. Rien n'est écrit.
// ============================================================
import { useState, useSyncExternalStore } from "react";
import { quellenStand, quellenStandAbonnieren } from "./halten.js";
import { quellenSumme, quelleZeile, RANG, LEISTE_CSS } from "./leisteText.js";

export function QuellenLeiste({ app, offenStart = false, jetzt = () => new Date() }) {
  const liste = useSyncExternalStore(quellenStandAbonnieren, quellenStand, quellenStand);
  const [offen, setOffen] = useState(offenStart), [laeuft, setLaeuft] = useState(false);
  if (!liste.length) return null;
  const s = quellenSumme(liste), t = jetzt();
  const neu = () => { if (laeuft || !app || typeof app.quellenNeuLesen !== "function") return; setLaeuft(true); Promise.resolve().then(() => app.quellenNeuLesen()).then(() => setLaeuft(false), () => setLaeuft(false)); };
  return (
    <section className="pq1222" data-anker="planspiel-quellen-1222" data-heil={s.heil ? "ja" : "nein"} aria-label="Daten der Stadt">
      <style>{LEISTE_CSS}</style>
      <div className="pq1222-kopf">
        <button type="button" className="pq1222-auf" data-geste="planspiel-quellen-auf" aria-expanded={offen} onClick={() => setOffen(!offen)}><b>Daten</b>: <span role="status">{s.text}</span> <i aria-hidden="true">{offen ? "▴" : "▾"}</i></button>
        <button type="button" data-geste="planspiel-quellen-neu" disabled={laeuft} onClick={neu}>{laeuft ? "wird gelesen …" : "Neu lesen"}</button>
      </div>
      {offen ? <ul>{[...liste].sort((a, b) => RANG[a.zustand] - RANG[b.zustand] || a.name.localeCompare(b.name, "de")).map((x) => { const z = quelleZeile(x, t); return (
        <li key={x.quelle} data-quelle={x.quelle} data-zustand={x.zustand}><b><i aria-hidden="true">{z.zeichen}</i> {x.name}</b>: {z.wort}{z.satz ? <small>{z.satz}</small> : null}</li>); })}</ul> : null}
    </section>
  );
}
