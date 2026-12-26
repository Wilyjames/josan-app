// Z2-GELD (25.12.2026) — la proposition sous les champs « Verbrauch » : la valeur, la raison en une phrase, « Übernehmen » ou « Rückgängig ».
// Rien à dire (pas de mesure, valeur juste, droit ou porte absents) : rien à l'écran. `onWert(feld, wert)` : l'écran montre la valeur sans attendre.
import { useCallback, useEffect, useRef, useState } from "react";
import { tt, ttSatz } from "../../i18n.js";
import { geldwertFeld, geldwertUebernehmen, geldwertZeilen, geldwertZurueck, geldwerteLesen } from "./geldwerte.js";
import "./geldwert1225.css";

export default function GeldwertVorschlag({ toast = () => {}, onWert = null, start = null }) {
  const [werte, setWerte] = useState(start), [laeuft, setLaeuft] = useState(false), da = useRef(true);
  const laden = useCallback(() => geldwerteLesen().then((w) => { if (da.current) setWerte(w); }, () => {}), []);
  useEffect(() => { da.current = true; if (!start) laden(); return () => { da.current = false; }; }, [laden, start]);
  const zeilen = geldwertZeilen(werte);
  if (!zeilen.length) return null;
  const tun = async (z) => {
    if (laeuft) return; setLaeuft(true);
    try {
      const neu = z.art === "vorschlag"; await (neu ? geldwertUebernehmen(z) : geldwertZurueck(z));
      if (onWert) onWert(geldwertFeld(z.key), neu ? z.wert : z.zurueck);
      toast(tt(neu ? "Übernommen." : "Zurückgenommen."));
    } catch (e) { toast(tt(e && e.code === "42501" ? "Dafür fehlt dir das Recht." : e && ["PT409", "40001"].includes(e.code) ? "Inzwischen hat jemand diesen Wert geändert." : "Nicht gespeichert. Bitte noch einmal versuchen."), "warn"); }
    await laden(); if (da.current) setLaeuft(false);
  };
  return (
    <ul className="gw-liste no-print" data-anker="geldwert.vorschlag">
      {zeilen.map((z) => (
        <li key={z.key} className="gw-zeile" data-key={z.key} data-art={z.art}>
          <span className="gw-text"><b>{ttSatz(z.satz)}</b>{z.grund ? <span className="gw-grund">{ttSatz(z.grund)}</span> : null}</span>
          <button type="button" className="btn-ghost sm" disabled={laeuft} onClick={() => tun(z)}>{tt(z.art === "vorschlag" ? "Übernehmen" : "Rückgängig")}</button>
        </li>
      ))}
    </ul>
  );
}
