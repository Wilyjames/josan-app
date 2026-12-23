// ============================================================
//  S4-VERBUNDEN · 23.12.2026 — L'ÉCRAN « AUDIT-PROBE » (groupe SMART ; clé josan:zwilling_eins_1223).
//  « Was würde ein Prüfer morgen finden? » : chaque Baustelle, sa part couverte et ses lacunes, la plus faible d'abord ; un
//  toucher ouvre son Akte, où la probe se lance et montre ses six points. UNE lecture (`audit_probe_lage`, le serveur juge le
//  droit), la même clé que le volet « Verbunden ». Rien n'est écrit ici.
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { tt } from "../../../i18n.js";
import { heuteIso } from "../../../lib/dates.js";
import { phaseCOeffnen } from "../../../lib/phasec.js";
import { tagWort } from "../../../lib/smart/verbundenEins.js";
import { herkunftEins } from "../../../lib/smart/herkunftEins.js";
import { RADAR_LAGE_QK, radarLageLesen, radarZusammenfassung } from "../radarRepository.js";
import { auditProbeListe } from "../auditProbeListe.js";
import { verbundenEinsStil } from "../verbundenEinsStil.js";
import Herkunft from "./Herkunft.jsx";

verbundenEinsStil();
const lesen = async () => { const r = await radarLageLesen(); if (!r) throw new Error("Audit-Probe nicht gelesen"); return r; };
const akte = (key) => phaseCOeffnen({ schirm: "akte", baustelleKey: key });

function Zeile({ z, gemessen }) {
  const farbe = !gemessen ? "text" : z.luecken ? (z.score < 50 ? "rot" : "gelb") : "ok";
  const inhalt = (<>
    <span className="vbe-haupt">{z.name}{gemessen && <span className="vbe-neben"><span className={`vbe-${farbe}`}>{z.luecken ? <>{z.luecken} {tt(z.luecken === 1 ? "Lücke" : "Lücken")}</> : tt("alles gedeckt")}</span> · {z.gedeckt} {tt("von")} {z.gesamt} {tt("Punkten")}{z.am ? ` · ${tagWort(z.am, tt)}` : ""}</span>}</span>
    <span className="vbe-rechts">{gemessen && <b className={`vbe-${farbe} vbe-zahl`}>{z.score} %</b>}{z.akte && <span className="vbe-pfeil" aria-hidden="true">›</span>}</span>
  </>);
  return <li>{z.akte ? <button type="button" className="vbe-zeile" data-anker="audit-probe.akte" onClick={() => akte(z.akte)}>{inhalt}</button> : <div className="vbe-zeile">{inhalt}</div>}</li>;
}

export default function AuditProbeSchirm({ weeks = null, vorab = undefined }) {
  const q = useQuery({ queryKey: RADAR_LAGE_QK, queryFn: lesen, retry: 1, staleTime: 30000, ...(vorab !== undefined ? { initialData: vorab, enabled: false } : {}) }, queryClient);
  const heute = heuteIso(), proben = Array.isArray(q.data) ? q.data : null;
  const l = useMemo(() => auditProbeListe({ proben, weeks, heute }), [proben, weeks, heute]);
  const s = radarZusammenfassung(proben);
  const herkunft = herkunftEins({ regel: "Der Anteil der gedeckten Prüfpunkte an allen Prüfpunkten der geprüften Baustellen. Ein nicht bewerteter Punkt zählt als Lücke.",
    wert: s.score ?? null, einheit: "%", quellen: [{ name: "Audit-Proben der Baustellen", gelesen: !!proben, zahl: proben ? proben.length : null }],
    rechnung: [{ text: "Gedeckte Punkte", zahl: l.gemessen.reduce((x, z) => x + z.gedeckt, 0) }, { text: "Alle Punkte", zahl: l.gemessen.reduce((x, z) => x + z.gesamt, 0) }] });
  return (
    <section className="vbe vbe-schirm" data-anker="audit-probe.schirm" aria-busy={q.isPending}>
      {q.isPending ? <p className="vbe-still" role="status">{tt("Wird gelesen")} …</p>
        : !proben ? <p className="vbe-still" data-anker="audit-probe.ungelesen">{tt("Die Audit-Proben wurden nicht gelesen.")}<button type="button" onClick={() => q.refetch()}>{tt("Erneut lesen")}</button></p>
          : <>
            <header className="vbe-kopf">
              {s.gemessen ? <><p className="vbe-gross"><b>{s.score} %</b> {tt("gedeckt")}</p><p className="vbe-still">{s.luecken} {tt(s.luecken === 1 ? "Lücke" : "Lücken")} · {l.gemessen.length} {tt(l.gemessen.length === 1 ? "Baustelle geprüft" : "Baustellen geprüft")}</p><Herkunft herkunft={herkunft} titel="Gedeckt" /></>
                : <p className="vbe-still">{tt("Noch keine Baustelle geprüft. Öffne eine Akte und starte dort die Audit-Probe.")}</p>}
            </header>
            {!!l.gemessen.length && <div className="vbe-gruppe" data-anker="audit-probe.gemessen"><h5>{tt("Geprüft")}</h5><ul>{l.gemessen.map((z) => <Zeile key={z.id} z={z} gemessen />)}</ul></div>}
            {!!l.offen.length && <div className="vbe-gruppe" data-anker="audit-probe.offen"><h5>{tt("Noch nicht geprüft")}</h5><ul>{l.offen.map((z) => <Zeile key={z.name} z={z} />)}</ul></div>}
          </>}
    </section>
  );
}
