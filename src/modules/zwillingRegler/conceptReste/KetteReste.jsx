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
import { wochenEinFenster, montagDer } from "../../../lib/einFenster1222.js";   // PLAN 1222 (fix:ein_fenster_1222 ; AUS : toutes les semaines lues)
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { GLIEDER, ketteSumme, wochenMessen, frische } from "../stundenKette.js";
import { planSchichten } from "./plan.js";
import { ketteAmpel, lueckenTrend } from "./ampel.js";
import { drillGlied, GLIED_VIEW } from "./drill.js";
import { totzeitMessen, dauerText } from "./totzeit.js";
import { BeobachterBlock } from "../q6/Beobachter.jsx";   // Z1 Q6 l.168 : l'observateur — zwilling:q6_konzept_1213 AUS : rien
import { useConceptPlan } from "./laden.js"; import { std } from "../premium/zahlen.js";
import SchichtLv from "../q3/SchichtLv.jsx"; import { glossarWort } from "../../../lib/kohaerenz1216.js"; /* C4 (hotfix:glossar_1216) ; AUS : tel quel */   // Q3 · 167 : Schicht → LV-Position (AUS : null)

const fmt = (h) => std(h);   // PORTE-3 13.12 : durées en « Std. »
const pz = (a) => (a == null ? "—" : `${new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 }).format(a * 100)} %`);
const FEU = Object.freeze({ gruen: "im Soll", orange: "knapp unter Soll", rot: "unter Soll" });
const TREND = Object.freeze({ steigt: "Lücke wächst", faellt: "Lücke schrumpft", gleich: "Lücke gleichbleibend" });

const CSS = `
.zkr{display:flex;flex-direction:column;gap:var(--tbd-s3);min-width:0}
.zkr-zeile{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2);min-width:0}
.zkr-feu{display:inline-flex;align-items:center;gap:6px;min-height:30px;padding:0 12px;border-radius:999px;border:1px solid var(--tbd-line-weich);background:var(--tbd-bg);font-size:var(--tbd-t-sm);color:var(--tbd-body);font-variant-numeric:tabular-nums;white-space:nowrap}
.zkr-feu::before{content:"";width:8px;height:8px;border-radius:999px;background:var(--tbd-muted)}
.zkr-feu[data-feu=gruen]::before{background:var(--tbd-ok)}.zkr-feu[data-feu=orange]::before{background:var(--tbd-warn)}.zkr-feu[data-feu=rot]::before{background:var(--tbd-gefahr)}
.zkr-feu[data-feu=rot]{background:var(--tbd-gefahr-fl);border-color:transparent;color:var(--tbd-gefahr)}
.zkr-feu[data-feu=orange]{background:var(--tbd-warn-fl);border-color:transparent;color:var(--tbd-warn)}
.zkr-feu b{color:inherit;font-weight:700}
.zkr-kopf{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s3);min-width:0}
@container zsk (min-width:620px){.zkr-kopf{grid-template-columns:repeat(2,minmax(0,1fr))}.zkr-warn{grid-column:1/-1}}
@container zsk (min-width:1400px){.zkr{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);align-items:center;column-gap:var(--tbd-s5)}.zkr>*{grid-column:1/-1}.zkr>.zkr-kopf{grid-column:1}.zkr>.zkr-zeile{grid-column:2;align-content:center}.zkr-profil{max-width:880px}}
.zkr-kachel{display:flex;flex-direction:column;gap:4px;padding:var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-bg);min-width:0}
.zkr-kachel>span{font-size:var(--tbd-t-xs);font-weight:650;letter-spacing:.04em;text-transform:uppercase;color:var(--tbd-muted)}
.zkr-kachel strong{font-size:var(--tbd-t-xxl);font-weight:700;line-height:1.1;font-variant-numeric:tabular-nums;color:var(--tbd-ink);overflow-wrap:anywhere}
.zkr-kachel strong[data-leer]{font-size:var(--tbd-t-lg);color:var(--tbd-muted)}
.zkr-kachel small{font-size:var(--tbd-t-sm);color:var(--tbd-body);line-height:1.4}
.zkr-kachel[data-ton=gefahr]{border-color:color-mix(in oklab,var(--tbd-gefahr) 45%,var(--tbd-line-weich));background:var(--tbd-gefahr-fl)}.zkr-kachel[data-ton=gefahr] strong{color:var(--tbd-gefahr)}
.zkr-kachel[data-ton=ok] strong{color:var(--tbd-ok)}
.zkr-warn{margin:0;padding:var(--tbd-s3) var(--tbd-s4);border-radius:var(--tbd-r);background:var(--tbd-warn-fl);color:var(--tbd-warn);font-size:var(--tbd-t-sm);font-weight:600}
.zkr-ungemessen{font-size:var(--tbd-t-sm);color:var(--tbd-muted)}
.zkr-tz-zahl{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--tbd-s2)}
.zkr-chip{display:inline-flex;align-items:center;min-height:26px;padding:0 10px;border-radius:999px;font-size:var(--tbd-t-xs);font-weight:650;white-space:nowrap;background:var(--tbd-ok-fl);color:var(--tbd-ok)}
.zkr-chip[data-ton=warn]{background:var(--tbd-warn-fl);color:var(--tbd-warn)}
.zkr-leer,.zkr-fuss{margin:0;font-size:var(--tbd-t-sm);line-height:1.45;color:var(--tbd-body)}
.zkr-fuss{color:var(--tbd-muted)}
.zkr-drill-zahl{display:flex;align-items:baseline;gap:var(--tbd-s3);flex-wrap:wrap}
.zkr-drill-zahl strong{font-size:var(--tbd-t-xxl);font-weight:700;color:var(--tbd-gefahr);font-variant-numeric:tabular-nums}
.zkr-drill-zahl span{font-size:var(--tbd-t-sm);color:var(--tbd-body)}
.zkr .zkr-k[data-haupt]{padding:var(--tbd-s2) var(--tbd-s4);background:var(--tbd-ink);color:var(--tbd-card)}.zkr .zkr-k[data-haupt] b{color:var(--tbd-card)}
.zkr .zkr-k[data-haupt]:hover{background:color-mix(in oklab,var(--tbd-ink) 86%,var(--tbd-gold))}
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
.zkr-tz strong[data-leer]{font-size:var(--tbd-t-sm);font-weight:600;color:var(--tbd-muted)}
.zkr .zkr-zurueck{display:inline-flex;align-items:center;justify-content:center;min-height:38px;padding:0 var(--tbd-s4);box-sizing:border-box;border:1px solid var(--tbd-line);border-radius:999px;background:var(--tbd-card);color:var(--tbd-ink);font:inherit;font-size:var(--tbd-t-sm);font-weight:600;cursor:pointer;white-space:nowrap}
.zkr-zurueck:hover{border-color:var(--tbd-gold);background:var(--tbd-gold-blass)}
.zkr-zurueck:focus-visible{outline:2px solid var(--tbd-ring);outline-offset:2px}
@media(pointer:coarse){.zkr-k,.zkr-zurueck{min-height:48px}}
`;

/** Les conditions au vert, en une seule ligne au lieu d'une carte « in Ordnung » chacune (sous la clé). */
export function BedingungenInOrdnung({ bed = [] }) {
  const ok = bed.filter((b) => !b.faelle);
  if (!ok.length) return null;
  return (
    <p className="zkr-ok" data-anker="zwilling.kette.bedingungen-ok">
      <style>{".zkr-ok{display:flex;flex-wrap:wrap;align-items:center;gap:var(--tbd-s2);margin:0;padding:var(--tbd-s3) var(--tbd-s4);border-radius:var(--tbd-r);background:var(--tbd-ok-fl);color:var(--tbd-ok);font-size:var(--tbd-t-sm);line-height:1.45}.zkr-ok b{font-weight:700}"}</style>
      <b>{ok.length === bed.length ? tt("Alle Bedingungen in Ordnung") : `${tt("In Ordnung")}:`}</b>{ok.length === bed.length ? null : <span>{ok.map((b) => tt(b.label)).join(" · ")}</span>}
    </p>
  );
}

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
    const m = wochenMessen(wochenEinFenster(daten.weeks, heute, montagDer), { lnState: daten.lnState, bis: heute, stand: daten.stand || null });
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
  const gemesseneFeu = GLIEDER.filter((x) => x.nr > 1).map((x) => ({ g: x, a: ampel[x.nr] || {} })).filter((x) => x.a.feu);
  const ungemessen = GLIEDER.filter((x) => x.nr > 1 && !(ampel[x.nr] && ampel[x.nr].feu));
  const schwach = gemesseneFeu.filter((x) => x.a.feu !== "gruen").sort((x, y) => (x.a.anteil - x.a.soll) - (y.a.anteil - y.a.soll))[0] || null;
  const tzGemessen = totzeit.some((t) => t.gemessen || t.wartend);
  const tzBeobachter = totzeit.some((t) => t.beobachter);
  const geh = (view, anker) => (onGehZu && view ? () => onGehZu({ view, anker: anker || null }) : undefined);
  return (
    <div className="zkr" data-anker="zwilling.kette.reste">
      <style>{CSS}</style>
      <div className="zkr-kopf" data-anker="zwilling.kette.ampel">
        <div className="zkr-kachel" data-ton={schwach ? "gefahr" : "ok"}>
          <span>{tt("Schwächstes Glied gegen Soll")}</span>
          <strong>{schwach ? pz(schwach.a.anteil) : tt("alle im Soll")}</strong>
          <small>{schwach ? `${schwach.g.nr}. ${tt(schwach.g.label)} · ${tt("Soll")} ${pz(schwach.a.soll)}` : tt("Jedes gemessene Glied erreicht sein Soll.")}</small>
        </div>
        <div className="zkr-kachel" data-ton={trend.tendenz === "steigt" ? "gefahr" : trend.tendenz === "faellt" ? "ok" : undefined} data-anker="zwilling.kette.trend">
          <span>{tt("Tendenz der Lücke")}</span>
          <strong {...(trend.tendenz ? {} : { "data-leer": "" })}>{trend.tendenz ? tt(TREND[trend.tendenz]) : tt("Noch keine Tendenz")}</strong>
          <small>{trend.prognose != null ? <span data-anker="zwilling.kette.prognose">{tt("Prognose nächste Woche")}: {pz(trend.prognose)} · {tt("geschätzt")}</span> : tt("Erst ab zwei gemessenen Wochen.")}</small>
        </div>
        {f.stufe === "veraltet" ? <p className="zkr-warn" role="status" data-anker="zwilling.kette.veraltet">{tt("Messung veraltet")} — {tt("keine sichere Zahl, bis neu gemessen wird.")}</p> : null}
      </div>
      <div className="zkr-zeile" aria-label={tt("Glieder gegen Soll")}>
        {gemesseneFeu.map(({ g: x, a }) => (
          <span key={x.nr} className="zkr-feu" data-feu={a.feu} data-glied={x.key} title={tt(FEU[a.feu])}>{x.nr}. {tt(x.label)} <b>{pz(a.anteil)}</b> / {pz(a.soll)}</span>
        ))}
        {ungemessen.length ? <span className="zkr-ungemessen">{tt("Nicht gemessen")}: {ungemessen.map((x) => `${x.nr}. ${tt(x.label)}`).join(", ")}</span> : null}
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
              <div className="zkr-drill-zahl"><strong>{fmt(drill.verlustPlan)}</strong><span>{drill.schichten.length} {tt(drill.schichten.length === 1 ? "Schicht verloren" : "Schichten verloren")}</span></div>
              {drill.profile.length ? drill.profile.map((pr) => (
                <div key={pr.profil} className="zkr-profil" data-profil={pr.profil}>
                  <h5><span>{tt(DROLE_LABEL[pr.profil] || pr.profil)}</span><span>{pr.stunden != null ? fmt(pr.stunden) : ""}</span></h5>
                  <ul className="zkr-liste">
                    {pr.aktionen.slice(0, 4).map((a, i) => (
                      <li key={i}><button type="button" className="zkr-k" data-geste="drill-aktion" {...(pr === drill.profile[0] && i === 0 ? { "data-haupt": "" } : {})} disabled={!geh(a.view, a.anker)} title={!geh(a.view, a.anker) ? tt("Für diesen Schritt gibt es hier keine Ansicht zum Öffnen.") : ""} onClick={geh(a.view, a.anker)}>
                        <span>{tt(a.text)}</span>{a.stunden != null ? <b>{fmt(a.stunden)}</b> : <b data-null="">{tt("Std. unbekannt")}</b>}</button></li>
                    ))}
                  </ul>
                </div>
              )) : <p>{tt("Kein Profil hat hier eine offene Aktion.")}</p>}
              <SchichtLv weeks={daten.weeks} baustelle={projekt} heute={heute} lnState={daten.lnState} />
              <div><button type="button" className="zkr-zurueck" data-geste="drill-zurueck" onClick={() => setProjekt(null)}>{tt("Zurück zu den Projekten")}</button></div>
            </>
          ) : null}
        </div>
      ) : null}
      <div className="zkr-block" data-anker="zwilling.kette.totzeit">
        <h4>{tt(glossarWort("Totzeit je Regelkreis"))}</h4>
        {tzGemessen ? (
          <ul className="zkr-tz">
            {totzeit.map((t) => (
              <li key={t.key} data-totzeit={t.key} {...(t.beobachter ? { "data-beobachter": "" } : {})}>
                <span>{tt(t.label)}</span>
                <div className="zkr-tz-zahl">{t.gemessen ? <strong>{dauerText(t.medianH)}</strong> : <strong data-leer="">{tt("nicht gemessen")}</strong>}
                  {t.gemessen || t.wartend ? <span className="zkr-chip" data-ton={t.beobachter ? "warn" : "ok"}>{tt(t.beobachter ? "über Grenze" : "im Rahmen")} · {dauerText(t.grenzeH)}</span> : null}</div>
                <span>{t.gemessen ? `${tt("Median")} · ${t.n} ${tt(t.n === 1 ? "Messung" : "Messungen")} · 90 %: ${dauerText(t.p90H)}` : ""}
                  {t.wartend ? `${t.gemessen ? " · " : ""}${t.wartend} ${tt("warten")} (${tt("älteste")} ${dauerText(t.aeltesteWartendH)})` : ""}</span>
              </li>
            ))}
          </ul>
        ) : <p className="zkr-leer">{tt("Noch nicht messbar: Durchführung und Leistungsnachweise sind nicht gelesen. Es wird nichts angenommen.")}</p>}
        {tzBeobachter ? <p className="zkr-fuss">{tt("Über der Grenze trägt die Schätzung die Schleife, bis die Messung eintrifft.")}</p> : null}
        <BeobachterBlock schichten={schichten} totzeit={totzeit} jetzt={jetzt} gelesen={{ durch: !!durch, ln: !!(daten.lnState && typeof daten.lnState === "object") }} />
      </div>
    </div>
  );
}
