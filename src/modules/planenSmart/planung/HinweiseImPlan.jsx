// A1 SMART (24.12.2026, V5 §7.4.7) — en tête de « Zu tun » : ce que Josan a remarqué dans la semaine affichée, une ligne par sujet qui nomme déjà tout le monde avec ses jours ; ouverte, elle dit pourquoi et offre « Zur Schicht » et « Später » pour chacun.
import { useMemo, useState, useSyncExternalStore } from "react";
import { tt } from "../../../i18n.js";
import { aufschuebeLesen, spaeter } from "../../../lib/smart/aufschub.js";
import { geraeteSpeicher } from "../../smart/speicher.js";
import { planHinweiseHoeren, planHinweiseStand, hinweisZeilen, hinweisGruppen } from "./planHinweise.js";
import "./planungSmart.css";

/** Une Baustelle dont des Schichten sont incomplètes : « 3 Schichten, Do bis So, Treffpunkt fehlt ». */
const ortSatz = (z) => `${z.schichten} ${z.schichten === 1 ? tt("Schicht") : tt("Schichten")}, ${z.tage}, ${z.zusatz}`;
const ORTE_ZU = 4;   // fermé : quatre lieux, puis « und N weitere » ; ouvert : tous

export function HinweiseImPlan({ week, punkte, onKastenOeffnen }) {
  const st = useSyncExternalStore(planHinweiseHoeren, planHinweiseStand, planHinweiseStand); const [n, setN] = useState(0);
  const zeilen = useMemo(() => (week && st.tag === week.tag ? hinweisZeilen({ week, saetze: st.saetze, fahrten: st.fahrten, punkte, aufschuebe: aufschuebeLesen(geraeteSpeicher()), t: tt }) : []), [week, st, punkte, n]);
  if (!zeilen.length) return null;
  const gruppen = hinweisGruppen(zeilen);
  return (
    <section className="ps-hinweise" data-anker="planung.hinweise">
      <b>{tt("Im Plan aufgefallen")} <span className="pa2-zahl">{zeilen.length}</span></b>
      {gruppen.map((g) => (
        <details key={g.text} className={"ps-hinweis" + (g.schwere === "rot" ? " ps-hinweis-rot" : "")} data-anker="planung.hinweis">
          {g.zeilen[0].schichten ? (
            <summary><b>{g.text}</b>{g.zeilen.slice(0, ORTE_ZU).map((z) => <span key={z.id} className="ps-hinweis-ort">{z.wo}: {ortSatz(z)}</span>)}
              {g.zeilen.length > ORTE_ZU ? <span className="ps-hinweis-ort">{tt("und")} {g.zeilen.length - ORTE_ZU} {tt("weitere")}</span> : null}</summary>
          ) : <summary><b>{g.text}</b>: {g.zeilen.map((z) => [z.wer || z.wo, z.tage].filter(Boolean).join(" ")).join(", ")}</summary>}
          {g.ursache ? <p className="ps-satz">{tt(g.ursache)}</p> : null}
          {g.zeilen.map((z) => (
            <div key={z.id} className="ps-hinweis-zeile" data-anker="planung.hinweis-zeile">
              <p className="ps-satz ps-klar">{z.schichten ? <><b>{z.wo}</b>: {ortSatz(z)}</> : <><b>{[z.wer || z.wo, z.tage].filter(Boolean).join(" · ")}</b>{[z.wer ? z.wo : "", z.zusatz].filter(Boolean).map((x) => ` · ${x}`).join("")}</>}</p>
              <div className="pa2-akt">
                {onKastenOeffnen && z.bi != null ? <button type="button" className="pa2-btn" data-anker="planung.hinweis-schicht" onClick={() => onKastenOeffnen(z.bi)}>{tt("Zur Schicht")}</button> : null}
                <button type="button" className="pa2-btn" data-anker="planung.hinweis-spaeter" title={tt("Kommt morgen früh wieder.")} onClick={() => { spaeter(geraeteSpeicher(), { aufgabe: { id: z.id, gleiche: z.glieder } }); setN((x) => x + 1); }}>{tt("Später")}</button>
              </div>
            </div>
          ))}
        </details>
      ))}
    </section>
  );
}
