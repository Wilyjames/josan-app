// ============================================================
//  C4-PROGNOSE (23.12.2026) — LA CARTE « FESTGEHALTENE PROGNOSEN » (clé planspiel:prognose_datiert_1223, lue par Vorausblick.jsx ;
//  AUS : jamais montée). Trois portées (7, 30, 90 jours) ; chaque prévision avec son jour, sa période, ses hypothèses, et le résultat
//  réel dès qu'il est mesuré. Prévision et résultat ont chacun leur mot et leur colonne. Formes de la maison (premium/Teile.jsx).
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { Zp, ZpKarte, ZpKopf, ZpAbschnitt, ZpStatus, ZpLeer, ZpFehler, ZpFuss, ZpUmschalter } from "../premium/Teile.jsx";
import { datiertAuswerten, datiertLesen, datum, zahl } from "./prognoseDatiert.js";

const CSS = `
.pd-auf{border-top:1px solid var(--linie-weich);min-width:0}
.pd-auf>summary{display:flex;flex-wrap:wrap;gap:2px 12px;padding:12px 4px;min-height:44px;align-items:center;cursor:pointer;font-size:var(--fs-sm);color:var(--tx-body)}
.pd-auf>summary b{font-size:var(--fs-md);color:var(--tinte)}
.pd-tab{display:flex;flex-direction:column;margin:0 0 12px;padding:0;list-style:none;min-width:0;border:1px solid var(--linie-weich);border-radius:14px;overflow:hidden}
.pd-z{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr) minmax(0,1fr) minmax(0,1.4fr);align-items:center;gap:4px 14px;padding:12px 16px;border-top:1px solid var(--linie-weich);min-width:0;background:var(--flaeche);font-size:var(--fs-sm);color:var(--tx-body)}
.pd-z:first-child{border-top:0}
.pd-z[data-kopf]{padding-block:9px;background:var(--grund);font-size:var(--fs-xs);font-weight:700;color:var(--tx-muted)}
.pd-z>*{min-width:0;overflow-wrap:anywhere}
.pd-z b{display:block;font-size:var(--fs-md);font-weight:750;font-variant-numeric:tabular-nums;color:var(--tinte)}
.pd-z small{display:block;font-size:var(--fs-xs);color:var(--tx-muted)}
.pd-ann{margin:0 0 14px;padding:0 0 0 18px;font-size:var(--fs-sm);line-height:1.5;color:var(--tx-body);overflow-wrap:anywhere}
.pd-ann-t{margin:0 0 4px;font-size:var(--fs-sm);font-weight:700;color:var(--tinte)}
@container zp (max-width:640px){
  .pd-z{grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start;padding:12px}
  .pd-z[data-kopf]{display:none}
  .pd-z>.pd-n,.pd-z>.pd-e{grid-column:1/-1}
  .pd-w::before{content:attr(data-label);display:block;font-size:var(--fs-xs);color:var(--tx-muted)}
}
`;
const std = (n) => `${zahl(n)} ${tt("Std.")}`;
const STAND = { verglichen: null, offen: ["offen", "noch offen"], nicht_gemessen: ["ungemessen", "nicht gemessen"], keine_prognose: ["ungemessen", "keine Prognose"] };

function Zeile({ z }) {
  const s = STAND[z.stand];
  return (
    <li className="pd-z" data-stand={z.stand} data-glied={z.glied}>
      <div className="pd-n"><b>{tt(z.name)}</b></div>
      <div className="pd-w" data-label={tt("Vorhergesagt")}>{z.stunden == null ? <span>—</span> : <><b>{std(z.stunden)}</b><small>{z.von == null || z.bis == null ? tt("noch ohne Spanne") : <>{tt("Spanne")} {zahl(z.von)} {tt("bis")} {zahl(z.bis)}</>}</small>{z.basis ? <small>{tt("gestützt auf")} {z.basis === 1 ? tt("1 Woche") : <>{z.basis} {tt("Wochen")}</>}</small> : null}</>}</div>
      <div className="pd-w" data-label={tt("Eingetroffen")}>{z.ist == null ? <span>{tt(z.stand === "nicht_gemessen" ? "nicht gemessen" : "—")}</span> : <><b>{std(z.ist)}</b>{z.berichtigt ? <small>{tt("später berichtigt")}</small> : null}</>}</div>
      <div className="pd-e">{s ? <ZpStatus stand={s[0]}>{tt(s[1])}</ZpStatus> : z.inSpanne == null ? <ZpStatus stand="offen">{tt("verglichen, ohne Spanne")}</ZpStatus> : <ZpStatus stand={z.inSpanne ? "ok" : "warn"}>{tt(z.inSpanne ? "in der Spanne" : "außerhalb der Spanne")}</ZpStatus>}<small>{tt(z.satz)}</small></div>
    </li>
  );
}

function Aufnahme({ a, offen }) {
  const mit = a.zeilen.find((z) => z.stunden != null) || a.zeilen[0];
  const jeBahnhof = a.zeilen.filter((z) => z !== mit && z.annahmen[0] !== mit.annahmen[0]);
  return (
    <details className="pd-auf" open={offen} data-woche={a.woche}>
      <summary><b>{tt("Festgehalten am")} {datum(a.am)}</b><span>{tt("gilt für")} {datum(a.von)} {tt("bis")} {datum(a.bis)}</span></summary>
      <ul className="pd-tab" aria-label={`${tt("Prognose vom")} ${datum(a.am)}`}>
        <li className="pd-z" data-kopf="" aria-hidden="true"><span>{tt("Bahnhof")}</span><span>{tt("Vorhergesagt")}</span><span>{tt("Eingetroffen")}</span><span>{tt("Vergleich")}</span></li>
        {a.zeilen.map((z) => <Zeile key={z.glied} z={z} />)}
      </ul>
      <p className="pd-ann-t">{tt("Was dabei angenommen wurde")}</p>
      <ul className="pd-ann">
        <li>{tt(mit.name)}: {mit.annahmen[0]}</li>
        {mit.annahmen.slice(1).map((t) => <li key={t}>{t}</li>)}
        {jeBahnhof.map((z) => <li key={z.glied}>{tt(z.name)}: {z.annahmen[0]}</li>)}
      </ul>
    </details>
  );
}

async function echt() { const { supabase } = await import("../../../supabase.js"); return datiertLesen(supabase); }

/** La vue seule. v : undefined (en lecture) | { fehler } | datiertAuswerten(…). */
export function DatiertAnsicht({ v, tage = "7", onTage = () => {}, onErneut = null }) {
  const h = v && !v.fehler ? v.horizonte.find((x) => String(x.tage) === tage) : null;
  return (
    <Zp anker="zwilling.prognose_datiert">
      <style>{CSS}</style>
      <ZpKarte labelledby="pd-t">
        <ZpKopf marke={tt("Zwilling · Diagnose")} titel={tt("Festgehaltene Prognosen")} id="pd-t"
          satz={tt("Jede Woche hält die App fest, was sie erwartet und was sie dabei annimmt. Später steht das echte Ergebnis daneben.")} />
        {v === undefined ? <ZpLeer neutral titel={tt("Wird gelesen …")} /> : null}
        {v && v.fehler ? <ZpFehler titel="Festgehaltene Prognosen: nicht gelesen" onErneut={onErneut} /> : null}
        {h ? <>
          <ZpUmschalter label={tt("Zeitraum")} wert={tage} onWahl={onTage} optionen={v.horizonte.map((x) => ({ key: String(x.tage), label: tt(x.name) }))} />
          <ZpAbschnitt titel={tt(h.text)}>
            <p className="zp-satz">{tt(h.satz)}</p>
            {h.aufnahmen.map((a, i) => <Aufnahme key={`${h.tage}-${a.woche}`} a={a} offen={i === 0} />)}
          </ZpAbschnitt>
          <ZpFuss>{tt("Vorhergesagt ist gerechnet, nicht passiert. Eingetroffen kommt aus der gemessenen Kette der Stunde. Eine festgehaltene Prognose wird nie geändert.")}</ZpFuss>
        </> : null}
      </ZpKarte>
    </Zp>
  );
}

/** @param {{ lesen?: Function }} props — lesen : la porte (bancs : une réponse inventée) */
export default function PrognoseDatiertKarte({ lesen = echt }) {
  const [v, setV] = useState(undefined), [mal, setMal] = useState(0), [tage, setTage] = useState("7");
  useEffect(() => {
    let lebt = true;
    Promise.resolve().then(lesen).then((r) => { if (lebt) setV(datiertAuswerten(r)); }).catch(() => { if (lebt) setV({ fehler: true }); });
    return () => { lebt = false; };
  }, [lesen, mal]);
  const nochmal = () => { setV(undefined); setMal((n) => n + 1); };
  return <DatiertAnsicht v={v} tage={tage} onTage={setTage} onErneut={nochmal} />;
}
