// ============================================================
//  Z1 · C-reste (13.12.2026) — LE RESTE DU CONCEPT DANS LA « KETTE DER STUNDE » PREMIUM
//  (clé zwilling:concept_reste_1213 ; AUS : jamais monté — la vue premium d'hier au caractère près).
//  Branché dans kettePremium/KettePremium.jsx : <PremiumDrill> dans le détail d'un maillon, <PremiumSeite> dans la colonne.
//  Rien de ce que la vue premium montre déjà n'est refait ici (chiffres clés, Soll contre Ist, « veraltet », conditions).
//   · PremiumDrill (ch. 3, ch. 15) : « Wer holt die Stunden zurück » — maillon → Baustelle → profil → action, en heures ;
//     les Schichten perdues à ce maillon, chacune avec son fil (ch. 6) ; « Warum? » vivant sur chaque fait (ch. 5).
//   · PremiumSeite (ch. 2, ch. 9, ch. 15) : la tendance de la Lücke (semaine contre semaine, prognose « geschätzt ») et le
//     temps mort de chaque boucle (médiane mesurée contre sa limite).
//  Mêmes règles que la vue : « noch nicht erfasst » n'est jamais une perte. Jetons --tbd-* / --fs-* ; aucune donnée de paie.
// ============================================================
import { useMemo, useState } from "react"; import { lesbarAn, basisText } from "../../../lib/hotfixLesbar1215.js"; import { pw } from "../../../lib/hotfixPruefenStattVerlust1215.js";
import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { isoWeek } from "../../../lib/dates.js";
import { premiumSchichten, premiumDrill, premiumTrend, schichtTag } from "./premium.js";
import { wahrheitAn } from "../kettePremium/wahrheit.js";   // ligne 29 (HF1)
import { totzeitMessen, dauerText } from "./totzeit.js";
import { BeobachterBlock } from "../q6/Beobachter.jsx";   // Z1 Q6 l.168 : l'observateur — zwilling:q6_konzept_1213 AUS : rien
import { objektFaden } from "./faden.js";
import { useConceptPlan } from "./laden.js";
import { ZCR_CSS, WarumLebendig, ObjektFadenPanel } from "./BandReste.jsx"; import { std } from "../premium/zahlen.js";

const NF = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
const h = (x) => std(x);   // PORTE-3 13.12 : durées en « Std. »
const pz = (a) => (a == null ? "—" : `${NF.format(Math.round(a * 1000) / 10)} %`);
const profilText = (p) => tt(DROLE_LABEL[p] || p);
const TREND = Object.freeze({ steigt: "Lücke wächst", faellt: "Lücke schrumpft", gleich: "Lücke gleichbleibend" });
const kwVon = (iso) => isoWeek(new Date(`${iso}T12:00:00Z`));

const CSS = `
.zcp{display:flex;flex-direction:column;gap:var(--tbd-s3);min-width:0;margin-top:var(--tbd-s2);padding-top:var(--tbd-s3);border-top:1px solid var(--tbd-line-weich)}
.zcp h4.zcp-titel{margin:0;font-size:var(--tbd-t-md);font-weight:750;letter-spacing:-.01em;text-transform:none;color:var(--tbd-ink)}
.zcp-pfad{display:flex;flex-wrap:wrap;align-items:center;gap:4px 6px;margin:0;font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zcp-pfad b{font-weight:700;color:var(--tbd-ink)}
.zcp-pfad i{font-style:normal;opacity:.6}
.zcp-wahl{display:flex;flex-wrap:wrap;gap:var(--tbd-s2);margin:0;padding:0;list-style:none}
.zcp .zcp-chip{display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:0 var(--tbd-s3);border:1px solid var(--tbd-line);border-radius:999px;background:var(--tbd-card);color:var(--tbd-body);font:inherit;font-size:var(--tbd-t-sm);font-weight:650;cursor:pointer;white-space:nowrap}
.zcp .zcp-chip[aria-pressed=true]{border-color:var(--tbd-ink);background:var(--tbd-ink);color:var(--tbd-card)}
.zcp .zcp-chip:focus-visible,.zcp .zcp-akt:focus-visible,.zcp .zcp-faden:focus-visible{outline:2px solid var(--tbd-ring);outline-offset:2px}
.zcp-leib{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s3);min-width:0}
@container zkp (min-width:760px){.zcp-leib{grid-template-columns:minmax(180px,220px) minmax(0,1fr);align-items:start}}
.zcp-gross{display:flex;flex-direction:column;gap:2px;padding:var(--tbd-s4);border-radius:var(--tbd-r-l);background:var(--tbd-gefahr-fl);color:var(--tbd-gefahr);min-width:0}
.zcp-gross>span{font-size:var(--tbd-t-xs);font-weight:700;letter-spacing:.04em;text-transform:uppercase}
.zcp-gross>strong{font-size:var(--tbd-t-xxl);font-weight:750;letter-spacing:-.02em;line-height:1.1;font-variant-numeric:tabular-nums}
.zcp-gross>small{font-size:var(--tbd-t-sm);font-weight:600;color:var(--tbd-body)}
.zcp-profile{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s3);min-width:0}
@container zkp (min-width:1100px){.zcp-profile{grid-template-columns:repeat(auto-fit,minmax(280px,1fr))}}
.zcp-profil{display:flex;flex-direction:column;gap:var(--tbd-s2);min-width:0;padding:var(--tbd-s3) var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card)}
.zcp-profil>header{display:flex;align-items:baseline;justify-content:space-between;gap:var(--tbd-s3);min-width:0}
.zcp-profil>header b{font-size:var(--tbd-t-md);font-weight:700;color:var(--tbd-ink);min-width:0;overflow-wrap:anywhere}
.zcp-profil>header span{font-size:var(--tbd-t-md);font-weight:750;font-variant-numeric:tabular-nums;color:var(--tbd-gefahr);white-space:nowrap}
.zcp-aktionen{display:flex;flex-direction:column;gap:var(--tbd-s2);margin:0;padding:0;list-style:none;min-width:0}
.zcp-aktionen>li{display:flex;flex-direction:column;gap:4px;min-width:0}
.zcp .zcp-akt{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:var(--tbd-s3);width:100%;min-height:42px;padding:var(--tbd-s2) var(--tbd-s3);border:1px solid var(--tbd-line);border-radius:var(--tbd-r);background:var(--tbd-card);color:var(--tbd-ink);font:inherit;font-size:var(--tbd-t-sm);font-weight:600;text-align:left;cursor:pointer}
.zcp .zcp-akt:hover:not(:disabled){border-color:var(--tbd-gold);background:var(--tbd-gold-blass)}
.zcp .zcp-akt[data-haupt]{border-color:transparent;background:var(--tbd-ink);color:var(--tbd-card)}
.zcp .zcp-akt[data-haupt] small{color:color-mix(in oklab,var(--tbd-card) 75%,transparent)}
.zcp .zcp-akt:disabled{cursor:default}
.zcp-akt>span{display:flex;flex-direction:column;min-width:0;overflow-wrap:anywhere}
.zcp-akt small{font-size:var(--tbd-t-xs);font-weight:500;color:var(--tbd-muted)}
.zcp-akt>b{font-size:var(--tbd-t-sm);font-weight:750;font-variant-numeric:tabular-nums;white-space:nowrap}
.zcp-akt>b[data-null]{font-weight:600;color:var(--tbd-muted)}
.zcp-aktionen .zcr-warum{margin-left:var(--tbd-s3)}
.zcp-schichten{display:grid;grid-template-columns:minmax(0,1fr);gap:6px;margin:0;padding:0;list-style:none;min-width:0}
@container zkp (min-width:1100px){.zcp-schichten{grid-template-columns:repeat(2,minmax(0,1fr));column-gap:var(--tbd-s3)}.zcp-schichten>li[data-offen]{grid-column:1/-1}}
.zcp-schicht{display:grid;grid-template-columns:minmax(76px,auto) minmax(0,1fr) auto auto;align-items:center;gap:var(--tbd-s3);min-width:0;padding:6px var(--tbd-s3);border-radius:var(--tbd-r);background:var(--tbd-card);border:1px solid var(--tbd-line-weich);font-size:var(--tbd-t-sm)}
.zcp-schicht time{font-weight:700;font-variant-numeric:tabular-nums;color:var(--tbd-ink);white-space:nowrap}
.zcp-schicht>span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--tbd-body)}
.zcp-schicht>b{font-variant-numeric:tabular-nums;white-space:nowrap;color:var(--tbd-gefahr)}
.zcp .zcp-faden{display:inline-flex;align-items:center;min-height:30px;padding:0 var(--tbd-s3);border:1px solid var(--tbd-line);border-radius:999px;background:transparent;color:var(--tbd-body);font:inherit;font-size:var(--tbd-t-xs);font-weight:650;cursor:pointer;white-space:nowrap}
.zcp .zcp-faden[aria-expanded=true]{border-color:var(--tbd-ink);color:var(--tbd-ink)}
.zcp-schichten>li>.zcr-panel{margin:6px 0 var(--tbd-s2)}
@container zkp (max-width:519px){.zcp-schicht{grid-template-columns:auto minmax(0,1fr) auto}.zcp-schicht>.zcp-faden{grid-column:1/-1;justify-self:start}}
.zcp-mehr{margin:0;font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zcp-seite{display:flex;flex-direction:column;gap:var(--tbd-s3);min-width:0;padding-top:var(--tbd-s3);border-top:1px solid var(--tbd-line-weich)}
.zcp-seite h3{margin:0;font-size:var(--tbd-t-lg);font-weight:750;letter-spacing:-.01em;color:var(--tbd-ink)}
.zcp-trend{display:flex;flex-direction:column;gap:4px;min-width:0;padding:var(--tbd-s3) var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card)}
.zcp-trend>span{font-size:var(--tbd-t-xs);font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--tbd-muted)}
.zcp-trend>strong{font-size:var(--tbd-t-xl);font-weight:750;letter-spacing:-.01em;line-height:1.15;color:var(--tbd-ink)}
.zcp-trend[data-ton=gefahr]>strong{color:var(--tbd-gefahr)}.zcp-trend[data-ton=ok]>strong{color:var(--tbd-ok)}
.zcp-trend>strong[data-leer]{font-size:var(--tbd-t-md);color:var(--tbd-muted)}
.zcp-trend>small{font-size:var(--tbd-t-xs);line-height:1.45;color:var(--tbd-body)}
.zcp-wochen{display:flex;flex-wrap:wrap;gap:4px var(--tbd-s3);margin:2px 0 0;padding:0;list-style:none;font-size:var(--tbd-t-sm);font-variant-numeric:tabular-nums;color:var(--tbd-body)}
.zcp-wochen b{color:var(--tbd-ink)}
.zcp-tz{display:flex;flex-direction:column;gap:var(--tbd-s2);margin:0;padding:0;list-style:none;min-width:0}
.zcp-tz>li{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:2px var(--tbd-s3);min-width:0;padding:var(--tbd-s2) var(--tbd-s3);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card)}
.zcp-tz>li[data-beobachter]{border-color:color-mix(in oklab,var(--tbd-warn) 45%,var(--tbd-line-weich))}
.zcp-tz b{font-size:var(--tbd-t-sm);font-weight:700;color:var(--tbd-ink);min-width:0;overflow-wrap:anywhere}
.zcp-tz strong{font-size:var(--tbd-t-lg);font-weight:750;font-variant-numeric:tabular-nums;white-space:nowrap;color:var(--tbd-ink);text-align:right}
.zcp-tz li[data-beobachter] strong{color:var(--tbd-warn)}
.zcp-tz strong[data-leer]{font-size:var(--tbd-t-xs);font-weight:650;color:var(--tbd-muted)}
.zcp-tz small{grid-column:1/-1;font-size:var(--tbd-t-xs);line-height:1.4;color:var(--tbd-muted)}
.zcp-tz small em{font-style:normal;font-weight:700;color:var(--tbd-warn)}
.zcp-tz small em[data-ton=ok]{color:var(--tbd-ok)}
.zcp-leer{margin:0;padding:var(--tbd-s3) var(--tbd-s4);border:1px dashed var(--tbd-line);border-radius:var(--tbd-r-l);font-size:var(--tbd-t-sm);line-height:1.5;color:var(--tbd-body)}
.zcp-fuss{margin:0;font-size:var(--tbd-t-xs);line-height:1.5;color:var(--tbd-muted)}
@media(pointer:coarse){.zcp .zcp-chip,.zcp .zcp-faden{min-height:44px}}
`;

/** Les Schichten de la vue (mises en cache par (daten, constat) pour que le détail et la colonne ne calculent qu'une fois). */
const CACHE = new WeakMap();
const ZEIGEN = 4;
function useSchichten(daten, wahr, durchState) {
  const lesen = durchState === undefined && !(daten && daten.durch && typeof daten.durch === "object");
  const geladen = useConceptPlan(lesen);
  const durch = durchState !== undefined ? durchState : (daten && daten.durch && typeof daten.durch === "object") ? daten.durch : geladen ? geladen.durchState : null;
  return useMemo(() => {
    if (!daten) return { schichten: [], durch };
    const proD = CACHE.get(daten) || new Map();
    const k = `${wahr ? 1 : 0}`;
    const alt = proD.get(k);
    if (alt && alt.durch === durch) return alt;
    const neu = { schichten: premiumSchichten(daten, { wahr, durchState: durch }), durch };
    proD.set(k, neu); CACHE.set(daten, proD);
    return neu;
  }, [daten, wahr, durch]);
}

/**
 * Dans le détail d'un maillon (vue premium) : qui rend les heures perdues, et par quelle action.
 * Monté seulement pour un maillon MESURÉ qui perd des heures et qu'un écran peut rendre (2 à 5).
 */
export function PremiumDrill({ g, daten, faelle = [], heute = "", von = "", wahr = false, jetzt = null, onGehZu = null, durchState = undefined }) {
  const { schichten } = useSchichten(daten, wahr, durchState);
  const [projekt, setProjekt] = useState(null);
  const [faden, setFaden] = useState(null);
  // ligne 29 (HF1) : clé fix:stundenkette_wahrheit_1213, le maillon 4 s'ouvre aussi sur ses heures « noch nicht erfasst » (titulaire Sakra)
  const offen4 = !!(g && wahr && g.nr === 4 && g.offen > 0 && wahrheitAn());
  const drill = useMemo(() => (g && ((g.gemessen && g.verlust > 0) || offen4) ? premiumDrill(g.nr, { schichten, faelle, heute, von, projekt }) : null),
    [g, schichten, faelle, heute, von, projekt, offen4]);
  const fadenDaten = useMemo(() => {
    const s = faden ? drill && drill.verloren.find((x) => x.id === faden) : null;
    if (!s) return null;
    return objektFaden(s.sid ? { art: "schicht", sid: s.sid, name: s.baustelle } : { art: "person", name: s.name }, { schichten, faelle, heute, jetzt: jetzt ? new Date(jetzt) : new Date() });
  }, [faden, drill, schichten, faelle, heute, jetzt]);
  if (!drill) return null;
  const geh = (view, anker) => (onGehZu && view ? () => onGehZu({ view, anker: anker || null }) : undefined);
  const go = onGehZu ? (view, o) => onGehZu({ view, anker: (o && o.anker) || null }) : null;
  const n = drill.verloren.length;
  const ersteAktion = drill.profile.length && drill.profile[0].aktionen.length ? drill.profile[0].aktionen[0] : null;
  return (
    <div className="zcp" data-anker="zwilling.kette.drill" data-glied={g.key}>
      <style>{CSS}</style>
      <style>{ZCR_CSS}</style>
      <h4 className="zcp-titel">{tt("Wer holt die Stunden zurück")}</h4>
      <p className="zcp-pfad" aria-label={tt("Pfad")}><span>{tt("Lücke")}</span><i>›</i><b>{g.nr}. {tt(g.label)}</b><i>›</i><b>{projekt || tt("alle Baustellen")}</b><i>›</i><span>{tt("Profil")}</span><i>›</i><span>{tt("Aktion")}</span></p>
      {drill.baustellen.length > 1 ? (
        <ul className="zcp-wahl" aria-label={tt("Baustelle wählen")}>
          <li><button type="button" className="zcp-chip" aria-pressed={!projekt} data-geste="drill-alle" onClick={() => { setProjekt(null); setFaden(null); }}>{tt("Alle")}</button></li>
          {drill.baustellen.slice(0, 8).map((b) => (
            <li key={b.projekt}><button type="button" className="zcp-chip" aria-pressed={projekt === b.projekt} data-geste="drill-projekt" onClick={() => { setProjekt(b.projekt); setFaden(null); }}>{b.projekt}</button></li>
          ))}
        </ul>
      ) : null}
      <div className="zcp-leib">
        <div className="zcp-gross" data-anker="zwilling.kette.drill.zahl">
          <span>{tt(pw("Verloren"))}</span>
          <strong>{h(drill.verlustPlan)}</strong>
          <small>{n} {tt(n === 1 ? "Schicht" : "Schichten")}{projekt ? ` · ${projekt}` : drill.baustellen.length > 1 ? ` · ${drill.baustellen.length} ${tt("Baustellen")}` : drill.baustellen.length ? ` · ${drill.baustellen[0].projekt}` : ""}</small>
          {drill.offenPlan > 0 ? <small data-offen="">{tt("noch nicht festgestellt")}: {h(drill.offenPlan)}</small> : null}
        </div>
        {drill.profile.length ? (
          <div className="zcp-profile">
            {drill.profile.map((pr) => (
              <section key={pr.profil} className="zcp-profil" data-profil={pr.profil} aria-label={profilText(pr.profil)}>
                <header><b>{profilText(pr.profil)}</b><span>{pr.stunden != null ? h(pr.stunden) : ""}</span></header>
                <ul className="zcp-aktionen">
                  {pr.aktionen.slice(0, 4).map((a, i) => (
                    <li key={i}>
                      <button type="button" className="zcp-akt" data-geste="drill-aktion" {...(a === ersteAktion ? { "data-haupt": "" } : {})} disabled={!geh(a.view, a.anker)} title={!geh(a.view, a.anker) ? tt("Für diesen Schritt gibt es hier keine Ansicht zum Öffnen.") : ""} onClick={geh(a.view, a.anker)}>
                        <span>{tt(a.text)}{!projekt && a.projekt ? <small>{a.projekt}</small> : null}</span>
                        {a.offen > 0 && !a.stunden ? <b data-offen="">{h(a.offen)} {tt("offen")}</b> : a.stunden != null ? <b>{h(a.stunden)}{a.offen > 0 ? ` · ${h(a.offen)} ${tt("offen")}` : ""}</b> : <b data-null="">{tt("Std. unbekannt")}</b>}
                      </button>
                      {a.fakt ? <WarumLebendig e={a.fakt} schichten={schichten} heute={heute} jetzt={jetzt} /> : null}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : <p className="zcp-leer">{tt("Kein Profil hat hier eine offene Aktion.")}</p>}
      </div>
      {n ? (
        <>
          <h4 className="zcp-titel">{tt(pw("Verlorene Schichten"))}</h4>
          <ul className="zcp-schichten" aria-label={tt(pw("Verlorene Schichten"))}>
            {drill.verloren.slice(0, ZEIGEN).map((s) => (
              <li key={s.id || `${s.iso}${s.name}`} {...(faden === s.id ? { "data-offen": "" } : {})}>
                <div className="zcp-schicht" data-schicht="">
                  <time>{schichtTag(s.iso)}</time>
                  <span>{s.name}{projekt ? "" : ` · ${s.baustelle}`}{s.von && s.bis ? ` · ${s.von}–${s.bis}` : ""}</span>
                  <b>{pw("− ")}{h(s.stunden)}</b>
                  <button type="button" className="zcp-faden" data-geste="drill-faden" aria-expanded={faden === s.id} onClick={() => setFaden(faden === s.id ? null : s.id)}>{tt("Faden")}</button>
                </div>
                {faden === s.id ? <ObjektFadenPanel faden={fadenDaten} go={go} /> : null}
              </li>
            ))}
          </ul>
          {n > ZEIGEN ? <p className="zcp-mehr">{tt("und")} {n - ZEIGEN} {tt(n - ZEIGEN === 1 ? "weitere Schicht" : "weitere Schichten")} · {tt("alle im Modul")} „{tt(g.modul)}“</p> : null}
        </>
      ) : null}
    </div>
  );
}

/** Dans la colonne de la vue premium : la tendance de la Lücke et le temps mort de chaque boucle. */
export function PremiumSeite({ daten, heute = "", von = "", wahr = false, jetzt = new Date(), durchState = undefined, onGehZu = undefined }) {
  const { schichten, durch } = useSchichten(daten, wahr, durchState);
  const j = jetzt instanceof Date ? jetzt : new Date(jetzt);
  const trend = useMemo(() => premiumTrend(daten, { wahr, heute, von }), [daten, wahr, heute, von]);
  const totzeit = useMemo(() => totzeitMessen(schichten, { jetzt: j, gelesen: { durch: !!durch, ln: !!(daten && daten.lnState && typeof daten.lnState === "object") } }),
    [schichten, durch, daten, j.getTime()]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!daten) return null;
  const tzGemessen = totzeit.some((t) => t.gemessen || t.wartend);
  const tzBeobachter = totzeit.some((t) => t.beobachter);
  const w = trend.werte.slice(-2);
  return (
    <div className="zcp-seite" data-anker="zwilling.kette.reste">
      <style>{CSS}</style>{hfTexteAn() ? <style>{TEMPO_CSS}</style> : null}
      <h3>{tt(lw("Tempo des Regelkreises"))}</h3>
      <div className="zcp-trend" data-anker="zwilling.kette.trend" data-ton={trend.tendenz === "steigt" ? "gefahr" : trend.tendenz === "faellt" ? "ok" : undefined}>
        <span>{tt(lw("Tendenz der Lücke"))}</span>
        <strong {...(trend.tendenz ? {} : { "data-leer": "" })}>{trend.tendenz ? tt(lw(TREND[trend.tendenz])) : tt(lw("Noch keine Tendenz"))}</strong>
        {w.length === 2 && w[0].montag ? (
          <ul className="zcp-wochen" aria-label={tt(lw("Lücke je Woche"))}>
            {w.map((x) => <li key={x.montag}>KW {kwVon(x.montag)}: <b>{pz(x.anteil)}</b>{lesbarAn() && x.basis != null ? <small data-lesbar="basis"> · {basisText(x.luecke, x.basis).replace(chiffresLageAn() ? " Std." : " Std", chiffresLageAn() ? " Std. fehlen" : " Std fehlen")}</small> : null}</li>)}
          </ul>
        ) : null}
        <small>{trend.prognose != null
          ? <span data-anker="zwilling.kette.prognose">{tt(lw("Prognose nächste Woche"))}: <b>{pz(trend.prognose)}</b> · {tt("geschätzt")}{lesbarAn() && w.length === 2 && w[0].montag ? <> {tt("aus")} KW {kwVon(w[0].montag)} ({pz(w[0].anteil)}) {tt("und")} KW {kwVon(w[1].montag)} ({pz(w[1].anteil)})</> : lesbarAn() ? <> {tt("aus den letzten zwei gemessenen Wochen")}</> : null}.</span>
          : tt(lw("Erst ab zwei gemessenen Wochen."))}{wahr ? ` ${tt(lw("Festgestellte Lücke; was noch nicht erfasst ist, zählt nicht."))}` : ""}</small>
      </div>
      <div data-anker="zwilling.kette.totzeit">
        {tzGemessen ? (
          <ul className="zcp-tz" aria-label={tt(lw("Totzeit je Regelkreis"))}>
            {totzeit.map((t) => leitstandResteAn() ? <TotzeitKlar key={t.key} t={t} onGehZu={onGehZu} /> : (
              <li key={t.key} data-totzeit={t.key} {...(t.beobachter ? { "data-beobachter": "" } : {})}>
                <b>{tt("Totzeit")} · {tt(t.label)}</b>
                {t.gemessen ? <strong>{dauerText(t.medianH)}</strong> : t.wartend ? <strong data-wartet="">{dauerText(t.aeltesteWartendH)}</strong> : <strong data-leer="">{tt("nicht gemessen")}</strong>}
                <small>
                  {t.gemessen || t.wartend ? <><em {...(t.beobachter ? {} : { "data-ton": "ok" })}>{tt(t.beobachter ? "über Grenze" : "im Rahmen")}</em> · {tt("Grenze")} {dauerText(t.grenzeH)}</> : null}
                  {t.gemessen ? ` · ${tt("Median")} ${tt("aus")} ${t.n} · 90 %: ${dauerText(t.p90H)}` : t.wartend ? ` · ${tt("noch keine abgeschlossene Messung — so lange wartet die älteste")}` : ""}
                  {t.wartend ? ` · ${t.wartend} ${tt("warten")}${t.gemessen ? ` (${tt("älteste")} ${dauerText(t.aeltesteWartendH)})` : ""}` : ""}
                </small>
              </li>
            ))}
          </ul>
        ) : <p className="zcp-leer">{tt(lw("Totzeit noch nicht messbar: Durchführung und Leistungsnachweise sind nicht gelesen. Es wird nichts angenommen."))}</p>}
      </div>
      <BeobachterBlock onGehZu={onGehZu} schichten={schichten} totzeit={totzeit} jetzt={j} gelesen={{ durch: !!durch, ln: !!(daten.lnState && typeof daten.lnState === "object") }} />
      {tzBeobachter ? <p className="zcp-fuss">{tt(lw("Über der Grenze trägt die Schätzung die Schleife, bis die Messung eintrifft."))}</p> : null}
    </div>
  );
} import { chiffresLageAn } from "../../../lib/hotfixChiffresLage1215.js"; /* REPRISE 15.12 hotfix:chiffres_lage_1215 (L2) */ import { leitstandResteAn } from "../leitstandPremium/resteSchalter.js"; import { TotzeitKlar } from "../leitstandPremium/TotzeitKlar.jsx"; import { hfTexteAn } from "../../../lib/hotfixTexte1214.js"; import { TEMPO_CSS, lw } from "../leitstandPremium/lageHf1214.js";
