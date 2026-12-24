// A1 SMART (24.12.2026, V5 §7.4.7) — en tête de « Zu tun » : ce que Josan a remarqué dans la semaine affichée, une phrase par personne ou par Baustelle, avec « Zur Schicht », « Später » et « Warum? ».
import { useMemo, useState, useSyncExternalStore } from "react";
import { tt } from "../../../i18n.js";
import { aufschuebeLesen, spaeter } from "../../../lib/smart/aufschub.js";
import { geraeteSpeicher } from "../../smart/speicher.js";
import { planHinweiseHoeren, planHinweiseStand, hinweisZeilen } from "./planHinweise.js";
import "./planungSmart.css";

export function HinweiseImPlan({ week, punkte, onKastenOeffnen }) {
  const st = useSyncExternalStore(planHinweiseHoeren, planHinweiseStand, planHinweiseStand); const [n, setN] = useState(0);
  const zeilen = useMemo(() => (week && st.tag === week.tag ? hinweisZeilen({ week, saetze: st.saetze, fahrten: st.fahrten, punkte, aufschuebe: aufschuebeLesen(geraeteSpeicher()), t: tt }) : []), [week, st, punkte, n]);
  if (!zeilen.length) return null;
  return (
    <section className="ps-hinweise" data-anker="planung.hinweise">
      <b>{tt("Im Plan aufgefallen")} <span className="pa2-zahl">{zeilen.length}</span></b>
      {zeilen.map((z) => (
        <div key={z.id} className={"ps-hinweis" + (z.schwere === "rot" ? " ps-hinweis-rot" : "")} data-anker="planung.hinweis">
          <p className="ps-satz ps-klar"><b>{[z.wer || z.wo, z.tage].filter(Boolean).join(" · ")}</b><br />{z.text}{z.zusatz ? ` (${z.zusatz})` : ""}{z.wer && z.wo ? ` · ${z.wo}` : ""}</p>
          <div className="pa2-akt">
            {onKastenOeffnen && z.bi != null ? <button type="button" className="pa2-btn" data-anker="planung.hinweis-schicht" onClick={() => onKastenOeffnen(z.bi)}>{tt("Zur Schicht")}</button> : null}
            <button type="button" className="pa2-btn" data-anker="planung.hinweis-spaeter" title={tt("Kommt morgen früh wieder.")} onClick={() => { spaeter(geraeteSpeicher(), { aufgabe: { id: z.id, gleiche: z.glieder } }); setN((x) => x + 1); }}>{tt("Später")}</button>
            {z.ursache ? <details className="ps-nicht"><summary>{tt("Warum?")}</summary><p className="ps-satz">{tt(z.ursache)}</p></details> : null}
          </div>
        </div>
      ))}
    </section>
  );
}
