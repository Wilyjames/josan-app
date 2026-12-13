// ============================================================
//  Z1 · C16 + C-reste (13.12.2026) — SOUS LA « KETTE DER STUNDE » DU LEITSTAND (clé zwilling:concept_reste_1213 ;
//  AUS : jamais monté, la chaîne d'hier au caractère près).
//   · Feux et tendance (ch. 2) : chaque maillon contre son Soll, vert / orange / rouge ; la Lücke de la semaine contre
//     celle d'avant, et la prévision de la suivante (« geschätzt ») ; une mesure trop vieille se dit « veraltet » (ch. 4).
//   · Drill-down (ch. 3, ch. 15) : maillon → projet → profil → action, chaque niveau en heures.
//   · Temps mort (ch. 2, ch. 12) : pour chaque boucle, le délai mesuré entre l'événement et sa mesure ; au-delà du seuil,
//     la boucle s'appuie sur l'observateur.
//  Jetons du design (tb-modul[data-design] de la chaîne), clair et sombre, 390 à 1440 px. Aucune donnée de paie.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { GLIEDER, ketteSumme, wochenMessen, frische } from "../stundenKette.js";
import { planSchichten } from "./plan.js";
import { ketteAmpel, lueckenTrend } from "./ampel.js";
import { drillGlied, GLIED_VIEW } from "./drill.js";
import { totzeitMessen, dauerText } from "./totzeit.js";
import { useConceptPlan } from "./laden.js";

const fmt = (h) => (h == null ? "—" : `${new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 }).format(h)} h`);
const pz = (a) => (a == null ? "—" : `${new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 }).format(a * 100)} %`);
const FEU = Object.freeze({ gruen: "im Soll", orange: "knapp unter Soll", rot: "unter Soll" });
const TREND = Object.freeze({ steigt: "Lücke wächst", faellt: "Lücke schrumpft", gleich: "Lücke gleichbleibend" });

const CSS = `
.zkr{display:flex;flex-direction:column;gap:var(--tbd-s3);min-width:0}
.zkr-zeile{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2);min-width:0}
.zkr-feu{display:inline-flex;align-items:center;gap:6px;min-height:26px;padding:0 10px;border-radius:999px;border:1px solid var(--tbd-line-weich);background:var(--tbd-bg);font-size:var(--tbd-t-xs);color:var(--tbd-body);font-variant-numeric:tabular-nums;white-space:nowrap}
.zkr-feu::before{content:"";width:8px;height:8px;border-radius:999px;background:var(--tbd-muted)}
.zkr-feu[data-feu=gruen]::before{background:var(--tbd-ok)}.zkr-feu[data-feu=orange]::before{background:var(--tbd-warn)}.zkr-feu[data-feu=rot]::before{background:var(--tbd-gefahr)}
.zkr-feu[data-feu=rot]{background:var(--tbd-gefahr-fl);border-color:transparent;color:var(--tbd-gefahr)}
.zkr-feu[data-feu=orange]{background:var(--tbd-warn-fl);border-color:transparent;color:var(--tbd-warn)}
.zkr-feu b{color:inherit;font-weight:700}
.zkr-marke{display:inline-flex;align-items:center;min-height:24px;padding:0 9px;border-radius:999px;background:var(--tbd-info-fl);color:var(--tbd-info);font-size:var(--tbd-t-xs);font-weight:650;white-space:nowrap}
.zkr-marke[data-ton=warn]{background:var(--tbd-warn-fl);color:var(--tbd-warn)}
.zkr-marke[data-ton=gefahr]{background:var(--tbd-gefahr-fl);color:var(--tbd-gefahr)}
.zkr-marke[data-ton=ok]{background:var(--tbd-ok-fl);color:var(--tbd-ok)}
.zkr-block{display:flex;flex-direction:column;gap:var(--tbd-s2);padding:var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-bg);min-width:0}
.zkr-block h4{margin:0;font-size:var(--tbd-t-sm);font-weight:650;color:var(--tbd-ink)}
.zkr-block p{margin:0;font-size:var(--tbd-t-sm);line-height:1.45;color:var(--tbd-body)}
.zkr-pfad{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zkr-pfad b{color:var(--tbd-ink);font-weight:650;overflow-wrap:anywhere}
.zkr-liste{display:flex;flex-direction:column;margin:0;padding:0;list-style:none;min-width:0}
.zkr-liste>li{border-top:1px solid var(--tbd-line-weich)}.zkr-liste>li:first-child{border-top:0}
.zkr .zkr-k{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:var(--tbd-s3);width:100%;min-height:42px;padding:var(--tbd-s2) var(--tbd-s1);box-sizing:border-box;border:0;background:transparent;color:var(--tbd-ink);font:inherit;font-size:var(--tbd-t-sm);text-align:left;cursor:pointer;border-radius:var(--tbd-r)}
.zkr-k:hover:not(:disabled){background:color-mix(in oklab,var(--tbd-gold) 8%,transparent)}
.zkr-k:disabled{cursor:default;color:var(--tbd-body)}
.zkr-k[aria-pressed=true]{background:var(--tbd-gold-blass)}
.zkr-k:focus-visible{outline:2px solid var(--tbd-ring);outline-offset:-2px}
.zkr-k>span{min-width:0;overflow-wrap:anywhere;line-height:1.4}
.zkr-k small{display:block;font-size:var(--fs-xs);color:var(--tbd-muted)}
.zkr-k b{font-variant-numeric:tabular-nums;white-space:nowrap;color:var(--tbd-gefahr)}
.zkr-k b[data-null]{color:var(--tbd-muted)}
.zkr-profil{display:flex;flex-direction:column;gap:2px;padding:var(--tbd-s2) 0}
.zkr-profil h5{display:flex;justify-content:space-between;gap:var(--tbd-s3);margin:0;font-size:var(--tbd-t-sm);font-weight:650;color:var(--tbd-ink)}
.zkr-tz{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s2);margin:0;padding:0;list-style:none}
@container zsk (min-width:900px){.zkr-tz{grid-template-columns:repeat(3,minmax(0,1fr))}}
.zkr-tz li{display:flex;flex-direction:column;gap:4px;padding:var(--tbd-s3);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r);background:var(--tbd-card);min-width:0}
.zkr-tz li>span{font-size:var(--tbd-t-xs);color:var(--tbd-muted);overflow-wrap:anywhere}
.zkr-tz strong{font-size:var(--tbd-t-lg);font-weight:700;font-variant-numeric:tabular-nums;color:var(--tbd-ink)}
.zkr-tz .zkr-marke{white-space:normal;align-self:flex-start;min-height:0;padding:3px 9px;line-height:1.35;max-width:100%;box-sizing:border-box}
.zkr-tz strong[data-leer]{font-size:var(--tbd-t-sm);font-weight:600;color:var(--tbd-muted)}
.zkr .zkr-zurueck{display:inline-flex;align-items:center;justify-content:center;min-height:38px;padding:0 var(--tbd-s4);box-sizing:border-box;border:1px solid var(--tbd-line);border-radius:999px;background:var(--tbd-card);color:var(--tbd-ink);font:inherit;font-size:var(--tbd-t-sm);font-weight:600;cursor:pointer;white-space:nowrap}
.zkr-zurueck:hover{border-color:var(--tbd-gold);background:var(--tbd-gold-blass)}
.zkr-zurueck:focus-visible{outline:2px solid var(--tbd-ring);outline-offset:2px}
@media(pointer:coarse){.zkr-k,.zkr-zurueck{min-height:48px}}
`;

/**
 * @param {{ daten, faelle, heute, jetzt, offen, soll, onGehZu, durchState? }} p
 * `durchState`, `projektStart` : bancs et scènes ; sinon l'état lu par useConceptPlan (même lecture que les autres écrans du reste).
 */
export default function KetteReste({ daten, faelle = [], heute = "", jetzt = new Date(), offen = null, soll = {}, onGehZu = null, durchState = undefined, projektStart = null }) {
  const geladen = useConceptPlan(durchState === undefined);
  const durch = durchState !== undefined ? durchState : geladen ? geladen.durchState : null;
  const [projekt, setProjekt] = useState(projektStart);
  const rechnung = useMemo(() => {
    if (!daten || !Array.isArray(daten.weeks)) return null;
    const m = wochenMessen(daten.weeks, { lnState: daten.lnState, bis: heute, stand: daten.stand || null });
    const kette = ketteSumme(m.jeProjekt);
    const schichten = planSchichten(daten.weeks, { lnState: daten.lnState, durchState: durch });
    return { kette, schichten, ampel: ketteAmpel(kette, soll), trend: lueckenTrend(daten.weeks, { lnState: daten.lnState, bis: heute }),
      totzeit: totzeitMessen(schichten, { jetzt, gelesen: { durch: !!durch, ln: !!(daten.lnState && typeof daten.lnState === "object") } }) };
  }, [daten, heute, soll, durch, jetzt]);
  if (!rechnung) return null;
  const { kette, schichten, ampel, trend, totzeit } = rechnung;
  const f = frische(daten.stand, jetzt);
  const g = offen ? kette.glieder[offen - 1] : null;
  const drill = g && projekt ? drillGlied(g.nr, projekt, { schichten, faelle, heute, lnGelesen: !!daten.lnState }) : null;
  const geh = (view, anker) => (onGehZu && view ? () => onGehZu({ view, anker: anker || null }) : undefined);
  return (
    <div className="zkr" data-anker="zwilling.kette.reste">
      <style>{CSS}</style>
      <div className="zkr-zeile" aria-label={tt("Glieder gegen Soll")} data-anker="zwilling.kette.ampel">
        {GLIEDER.filter((x) => x.nr > 1).map((x) => {
          const a = ampel[x.nr] || {};
          return <span key={x.nr} className="zkr-feu" data-feu={a.feu || "keins"} data-glied={x.key} title={a.feu ? tt(FEU[a.feu]) : tt("nicht gemessen")}>
            {x.nr}. {tt(x.label)} <b>{a.feu ? pz(a.anteil) : tt("nicht gemessen")}</b>{a.soll != null && a.feu ? ` / ${pz(a.soll)}` : ""}</span>;
        })}
        {trend.tendenz ? <span className="zkr-marke" data-ton={trend.tendenz === "steigt" ? "gefahr" : trend.tendenz === "faellt" ? "ok" : undefined} data-anker="zwilling.kette.trend">{tt(TREND[trend.tendenz])}</span> : <span className="zkr-marke">{tt("Tendenz: zu wenig Wochen gemessen")}</span>}
        {trend.prognose != null ? <span className="zkr-marke" data-anker="zwilling.kette.prognose">{tt("Prognose nächste Woche")}: {pz(trend.prognose)} {tt("Lücke")} · {tt("geschätzt")}</span> : null}
        {f.stufe === "veraltet" ? <span className="zkr-marke" data-ton="warn" data-anker="zwilling.kette.veraltet">{tt("veraltet")} — {tt("keine sichere Zahl")}</span> : null}
      </div>
      {g && g.nr > 1 && g.gemessen && GLIED_VIEW[g.nr] ? (
        <div className="zkr-block" data-anker="zwilling.kette.drill" data-glied={g.key}>
          <div className="zkr-pfad"><span>{tt("Lücke")}</span>›<b>{g.nr}. {tt(g.label)}</b>{projekt ? <>›<b>{projekt}</b></> : null}{drill ? <>›<span>{tt("Profil")}</span>›<span>{tt("Aktion")}</span></> : null}</div>
          {!projekt ? (
            g.jeProjekt && g.jeProjekt.length ? (
              <ul className="zkr-liste" aria-label={tt("Verlust je Projekt")}>
                {g.jeProjekt.slice(0, 10).map((p) => (
                  <li key={p.projekt}><button type="button" className="zkr-k" data-geste="drill-projekt" onClick={() => setProjekt(p.projekt)}><span>{p.projekt}<small>{tt("Profile und Aktionen öffnen")}</small></span><b>− {fmt(p.verlust)}</b></button></li>
                ))}
              </ul>
            ) : <p>{tt("Kein Verlust an diesem Glied.")}</p>
          ) : drill ? (
            <>
              <p>{drill.schichten.length} {tt(drill.schichten.length === 1 ? "Schicht verloren" : "Schichten verloren")} · {fmt(drill.verlustPlan)}</p>
              {drill.profile.length ? drill.profile.map((pr) => (
                <div key={pr.profil} className="zkr-profil" data-profil={pr.profil}>
                  <h5><span>{tt(DROLE_LABEL[pr.profil] || pr.profil)}</span><span>{pr.stunden != null ? fmt(pr.stunden) : ""}</span></h5>
                  <ul className="zkr-liste">
                    {pr.aktionen.slice(0, 4).map((a, i) => (
                      <li key={i}><button type="button" className="zkr-k" data-geste="drill-aktion" disabled={!geh(a.view, a.anker)} onClick={geh(a.view, a.anker)}>
                        <span>{tt(a.text)}</span>{a.stunden != null ? <b>{fmt(a.stunden)}</b> : <b data-null="">{tt("Std. unbekannt")}</b>}</button></li>
                    ))}
                  </ul>
                </div>
              )) : <p>{tt("Kein Profil hat hier eine offene Aktion.")}</p>}
              <div><button type="button" className="zkr-zurueck" data-geste="drill-zurueck" onClick={() => setProjekt(null)}>{tt("Zurück zu den Projekten")}</button></div>
            </>
          ) : null}
        </div>
      ) : null}
      <div className="zkr-block" data-anker="zwilling.kette.totzeit">
        <h4>{tt("Totzeit je Regelkreis")}</h4>
        <ul className="zkr-tz">
          {totzeit.map((t) => (
            <li key={t.key} data-totzeit={t.key} {...(t.beobachter ? { "data-beobachter": "" } : {})}>
              <span>{tt(t.label)}</span>
              {t.gemessen ? <strong>{dauerText(t.medianH)}</strong> : <strong data-leer="">{tt("nicht gemessen")}</strong>}
              <span>{t.gemessen ? `${tt("Median")} · ${t.n} ${tt(t.n === 1 ? "Messung" : "Messungen")} · 90 %: ${dauerText(t.p90H)}` : ""}
                {t.wartend ? `${t.gemessen ? " · " : ""}${t.wartend} ${tt("warten")} · ${tt("älteste")} ${dauerText(t.aeltesteWartendH)}` : ""}</span>
              {t.beobachter ? <span className="zkr-marke" data-ton="warn">{tt("über")} {dauerText(t.grenzeH)} — {tt("die Schätzung trägt diese Schleife")}</span> : null}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
