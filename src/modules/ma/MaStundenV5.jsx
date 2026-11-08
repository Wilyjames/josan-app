// ============================================================
//  d-1 · MA v22 « Stunden v5 » (07.11.2026, B.dispo) — L'ÉCRAN.
//
//  Maquette : coord/maquette-ma-v22 @ c5961609e, stunden() / stdDaySheet().
//  Ordre (téléphone) : héros (mois) · 3 compteurs · Netto je Woche · Verlauf ·
//  Urlaub & Stundenkonto. Au bureau (≥ 1000 px) : deux colonnes, comme la
//  maquette (héros + Verlauf | compteurs + graphe + Urlaub).
//
//  AUCUN CALCUL DE PAIE ICI. `MaStunden` (App.jsx) garde tout : le reflet
//  `spiegelFuer`, le Zeitraum `maStundenTeilen`, le compte des congés tenu par
//  la Verwaltung (JOSAN-P1-040, n°73, n°235), le Stundenkonto et sa Gutschrift.
//  Ce composant reçoit ces chiffres faits, et la logique pure
//  (maStundenV5Logik.js) ne fait que ranger les lignes et nommer leur source.
//
//  « Monat abgeschlossen » n'est dit que si la clôture le dit
//  (`abschlussRepository.istGeschlossen`) — jamais « le mois d'avant ».
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../i18n.js";
import { fmtH } from "../../lib/format.js";
import { monthKey, monthLabel } from "../../lib/dates.js";
import { abschlussRepository } from "../abschluss/repository.js";
import {
  QUELLE, stundenZeilen, monateFuer, monatSumme, geleistetImMonat, monateImZeitraum, istFehltZeilen, wochenBalken, balkenGeometrie,
} from "./maStundenV5Logik.js";

export const STUNDEN_V5_CSS = `
.std5{display:flex;flex-direction:column;gap:12px;min-width:0}
.std5 .s5-col{display:flex;flex-direction:column;gap:12px;min-width:0}
@media (min-width:1000px){.std5.s5-dk{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);align-items:start}}
.std5 .s5-hero{background:var(--rf-ma-nacht,#141a24);color:#fff;border-radius:20px;padding:14px 16px 16px;min-width:0}
.std5 .s5-mnav{display:flex;align-items:center;gap:8px;margin-bottom:10px}
.std5 .s5-mnav span{flex:1;text-align:center;font-weight:600;font-size:var(--fs-md);min-width:0}
.std5 .s5-mnav button{width:44px;height:44px;flex:none;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.08);color:#fff;border:0;font-size:var(--fs-xl);cursor:pointer}
.std5 .s5-mnav button:disabled{opacity:.3;cursor:default}
.std5 .s5-k{font-size:var(--fs-xs);font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--rf-ma-gold,#C9A44C)}
.std5 .s5-hero h2{font-size:42px;line-height:1.1;margin:4px 0 2px;font-variant-numeric:tabular-nums;color:#fff}
.std5 .s5-hero h2 small{font-size:var(--fs-xl);color:var(--rf-ma-held-gold,#E3C77A);font-weight:600}
.std5 .s5-meta{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:var(--fs-md);color:rgba(255,255,255,.75)}
.std5 .s5-kpis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.std5 .s5-kpi{background:var(--flaeche,#fff);border:1px solid var(--linie,#e8e4da);border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:2px;text-align:left;min-width:0;color:var(--tinte,#1b1f27);font:inherit}
.std5 button.s5-kpi{cursor:pointer}
.std5 .s5-kpi small{font-size:var(--fs-xs);font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:var(--tx-muted,#6b7280);hyphens:manual;-webkit-hyphens:manual;overflow-wrap:break-word}
.std5 .s5-kpi b{font-size:var(--fs-2xl);font-weight:700;font-variant-numeric:tabular-nums}
.std5 .s5-kpi span{font-size:var(--fs-xs);color:var(--tx-muted,#6b7280);line-height:1.3;overflow-wrap:break-word}
@media (max-width:420px){.std5 .s5-row{gap:8px;padding:10px 12px}.std5 .s5-row+.s5-row:before{left:12px;right:12px}.std5 .s5-mst{font-size:var(--fs-xxs);padding:2px 7px}.std5 .s5-hh{min-width:38px;font-size:var(--fs-md)}.std5 .s5-kpis{gap:6px}.std5 .s5-kpi{padding:10px 8px}.std5 .s5-kpi small{font-size:var(--fs-xxs);letter-spacing:0}.std5 .s5-kpi b{font-size:var(--fs-xl)}}
.std5 .s5-kpi.g b{color:var(--green)}
.std5 .s5-kpi.r b,.std5 .s5-kpi.r span{color:var(--red,#B42318)}
.std5 .s5-kpi.r span{font-weight:600}
.std5 .s5-card{background:var(--flaeche,#fff);border:1px solid var(--linie,#e8e4da);border-radius:16px;min-width:0;color:var(--tinte,#1b1f27)}
.std5 .s5-sec{display:flex;align-items:center;flex-wrap:wrap;gap:8px;padding:14px 16px 6px}
.std5 .s5-sec h3{font-size:var(--fs-lg);margin:0;font-weight:700}
.std5 .s5-sec small{color:var(--tx-muted,#6b7280);font-size:var(--fs-sm)}
.std5 .s5-seg{margin-left:auto;display:inline-flex;background:var(--flaeche-tief,#f2efe8);border-radius:999px;padding:2px}
.std5 .s5-seg button{border:0;background:none;padding:0 12px;min-height:36px;border-radius:999px;font:inherit;font-size:var(--fs-md);font-weight:600;color:var(--tx-muted,#6b7280);cursor:pointer}
.std5 .s5-seg button[aria-pressed=true]{background:var(--rf-ma-seg-on,#141a24);color:var(--rf-ma-seg-on-tx,#fff)}
.std5 .s5-lead{margin:0;padding:0 16px 6px;font-size:var(--fs-sm);line-height:1.45;color:var(--tx-muted,#6b7280)}
.std5 .s5-grp{padding:10px 16px 4px;font-size:var(--fs-xs);font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:var(--tx-muted,#6b7280);display:flex;align-items:center;gap:8px}
.std5 .s5-grp button{margin-left:auto;border:0;background:none;color:inherit;font:inherit;text-decoration:underline;cursor:pointer;min-height:32px}
.std5 .s5-row{display:flex;align-items:center;gap:12px;width:100%;padding:10px 16px;min-height:52px;position:relative;text-align:left;background:none;border:0;font:inherit;color:inherit;box-sizing:border-box}
.std5 button.s5-row{cursor:pointer}
.std5 .s5-row+.s5-row:before{content:"";position:absolute;top:0;left:16px;right:16px;height:1px;background:var(--linie-weich,#efece5)}
.std5 .s5-row.dim .s5-tx b,.std5 .s5-row.dim .s5-hh{color:var(--tx-muted,#6b7280)}
.std5 .s5-dt{width:44px;flex:none;display:flex;flex-direction:column}
.std5 .s5-dt small{font-size:var(--fs-xs);font-weight:600;color:var(--tx-muted,#6b7280);text-transform:uppercase}
.std5 .s5-dt b{font-size:var(--fs-md);font-variant-numeric:tabular-nums}
.std5 .s5-tx{flex:1;min-width:0}
.std5 .s5-tx b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;font-size:var(--fs-md);font-weight:600;overflow:hidden;overflow-wrap:anywhere;line-height:1.3}
.std5 .s5-tx small{display:block;font-size:var(--fs-sm);color:var(--tx-muted,#6b7280);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.std5 .s5-hh{font-size:var(--fs-lg);font-weight:700;font-variant-numeric:tabular-nums;min-width:44px;text-align:right;flex:none}
.std5 .s5-mst,.s5-sheet .s5-mst{flex:none;font-size:var(--fs-xs);font-weight:600;padding:3px 9px;border-radius:999px;white-space:nowrap;background:var(--flaeche-tief,#f2efe8);color:var(--tx-muted,#6b7280)}
.std5 .s5-mst.g{background:rgba(42,107,69,.12);color:var(--green)}
.std5 .s5-mst.o{background:var(--rf-ma-gold-fl,#F8EFD8);color:var(--rf-ma-gold-tx,#8A6A1F)}
.std5 .s5-mst.r{background:rgba(180,35,24,.1);color:var(--red,#B42318)}
.std5 .s5-none{padding:8px 16px 14px;color:var(--tx-muted,#6b7280);font-size:var(--fs-md)}
.std5 .s5-chart{padding:0 14px 14px}
.std5 .s5-chart svg{width:100%;height:auto;display:block}
.std5 .s5-chart .b{fill:var(--rf-ma-gold,#C9A44C)}
.std5 .s5-chart .cur{fill:var(--rf-ma-gold-tx,#8A6A1F)}
.std5 .s5-chart .pl{fill:var(--rf-ma-gold-fl,#F8EFD8);stroke:var(--rf-ma-gold,#C9A44C);stroke-dasharray:3 3}
.std5 .s5-chart .soll{stroke:var(--red,#B42318);stroke-dasharray:4 4;stroke-width:1;opacity:.6}
.std5 .s5-chart .ax{font-size:var(--fs-3xs);fill:var(--tx-muted,#6b7280)}
.std5 .s5-chart .ax.c{fill:var(--tinte,#1b1f27);font-weight:700}
.std5 .s5-chart .vl{font-size:var(--fs-3xs);fill:var(--tx-body,#374151);font-weight:600}
.std5 .s5-leg{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:var(--fs-xs);color:var(--tx-muted,#6b7280);margin-top:6px}
.std5 .s5-leg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px;background:var(--rf-ma-gold,#C9A44C)}
.std5 .s5-leg i.pl{background:var(--rf-ma-gold-fl,#F8EFD8);box-shadow:inset 0 0 0 1px var(--rf-ma-gold,#C9A44C)}
.std5 .s5-leg i.sl{height:0;border-top:1.5px dashed var(--red,#B42318);border-radius:0;vertical-align:3px}
.std5 .s5-ul{padding:4px 16px 16px;display:flex;flex-direction:column;gap:8px}
.std5 .s5-ur{display:flex;align-items:center;flex-wrap:wrap;gap:4px 10px;font-size:var(--fs-md)}
.std5 .s5-ur span{flex:1;min-width:140px;color:var(--tx-body,#374151)}
.std5 .s5-ur b{font-variant-numeric:tabular-nums;display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:flex-end}
.std5 .s5-ur b.gr{color:var(--green)}
.std5 .s5-ur b.rt{color:var(--red,#B42318)}
.std5 .s5-ur.sep{border-top:1px solid var(--linie-weich,#efece5);padding-top:10px;margin-top:2px}
.std5 .s5-ur .s5-mst{font-size:var(--fs-xxs)}
.std5 .s5-ubar{height:8px;border-radius:4px;background:rgba(42,107,69,.15);display:flex;overflow:hidden}
.std5 .s5-ubar i{display:block;height:100%;background:var(--rf-ma-gold,#C9A44C)}
.std5 .s5-hint{margin:2px 0 4px;font-size:var(--fs-sm);color:var(--tx-muted,#6b7280);line-height:1.45}
.std5 .s5-btn,.s5-sheet .s5-btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:46px;border-radius:14px;border:1px solid var(--linie-stark,#d9d3c6);background:var(--flaeche,#fff);color:var(--tinte,#1b1f27);font:inherit;font-weight:600;cursor:pointer;box-sizing:border-box}
.s5-sheet .s5-btn.pri{background:var(--rf-ma-nacht,#141a24);color:#fff;border-color:transparent}
.s5-sheet{max-width:520px;width:100%}
.s5-sheet .s5-sb{display:flex;flex-direction:column;gap:10px;padding:4px 0 8px}
.s5-sheet .s5-cmp{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px}
.s5-sheet .s5-cmp div{padding:10px 12px;border-radius:13px;background:var(--flaeche-tief,#f2efe8);min-width:0}
.s5-sheet .s5-cmp div.on{background:var(--rf-ma-nacht,#141a24);color:#fff}
.s5-sheet .s5-cmp small{display:block;font-size:var(--fs-xs);font-weight:600;text-transform:uppercase;letter-spacing:.05em;color:var(--tx-muted,#6b7280)}
.s5-sheet .s5-cmp div.on small{color:var(--rf-ma-held-gold,#E3C77A)}
.s5-sheet .s5-cmp b{display:block;font-size:var(--fs-xl);font-variant-numeric:tabular-nums}
.s5-sheet .s5-cmp span{display:block;font-size:var(--fs-sm);overflow-wrap:anywhere}
.s5-sheet .s5-info{font-size:var(--fs-md);line-height:1.45;padding:10px 12px;border-radius:12px;background:var(--flaeche-tief,#f2efe8)}
.s5-sheet .s5-info.warn{background:rgba(180,35,24,.1);color:var(--red,#B42318);font-weight:600}
.s5-sheet .s5-info.leise{background:none;padding:0 2px;color:var(--tx-muted,#6b7280);font-size:var(--fs-sm)}
`;

const LEAD = "So rechnet die Lohnabrechnung: vom Lohn-Manager abgerechnete Stunden zuerst, dann bestätigte Ist-Zeiten, sonst der Plan. Gezählt wird erst nach Schichtende. Storniert zählt nicht.";
const PAUSE = "Pausen laut Pausenregel (Stammdaten, einstellbar): ab 5 Std. → 30 Min., ab 9 Std. → 45 Min., ab 10 Std. → 60 Min.";

/** Coupures de mot voulues (trait d'union conditionnel) : « Stunden-konto », « Rest-urlaub », jamais « Restur-laub ». */
const TRENN = { Stundenkonto: "Stunden\u00adkonto", Resturlaub: "Rest\u00adurlaub" };
const trenn = (s) => TRENN[s] || s;

function Chip({ quelle }) {
  const q = QUELLE[quelle] || QUELLE.offen;
  return <span className={"s5-mst " + q[1]}>{tt(q[0])}</span>;
}

function Zeile({ r, onOpen }) {
  const zeit = r.quelle === "ist" || r.quelle === "korr" ? (r.istText || r.planText) : r.planText;
  return (
    <button type="button" className={"s5-row" + (r.geplant ? " dim" : "")} onClick={() => onOpen(r)}
      data-testid="ma-stunden-tag-zeile" data-quelle={r.quelle}>
      <span className="s5-dt"><small>{tt(r.wt)}</small><b>{r.tm}</b></span>
      <span className="s5-tx"><b>{r.baustelle || "—"}</b>
        <small>{[r.funktion, zeit, r.nacht ? tt("Nacht") : ""].filter(Boolean).join(" · ")}</small></span>
      <Chip quelle={r.quelle}/>
      <b className="s5-hh">{fmtH(r.net)}</b>
    </button>
  );
}

function Graph({ ws, sollMin }) {
  const g = balkenGeometrie(ws, { sollMin });
  const sollH = Math.round(sollMin / 60);
  return (
    <div className="s5-chart">
      <svg viewBox="0 0 320 150" role="img" aria-label={`${tt("Netto-Stunden je Woche")}, ${tt("Soll")} ${sollH} ${tt("Stunden")}`} data-testid="ma-stunden-graph">
        <line x1="22" x2="320" y1={g.soll} y2={g.soll} className="soll"/>
        <text x="18" y={g.soll + 3} className="ax" textAnchor="end">{sollH}</text>
        {ws.map((w, i) => {
          const b = g.balken[i];
          const v = w.v + w.plan;
          return (
            <g key={i}>
              {w.v > 0 && <rect x={b.x} y={b.yv} width={b.w} height={Math.max(0, b.hv)} rx="4" className={w.cur ? "cur" : "b"}/>}
              {w.plan > 0 && <rect x={b.x} y={b.yp} width={b.w} height={Math.max(0, b.hp)} rx="4" className="pl"/>}
              {v > 0 && <text x={b.x + b.w / 2} y={b.yp - 5} className="vl" textAnchor="middle">{Math.round(v / 60)}</text>}
              <text x={b.x + b.w / 2} y="146" className={"ax" + (w.cur ? " c" : "")} textAnchor="middle">{w.kw ?? ""}</text>
            </g>
          );
        })}
      </svg>
      <div className="s5-leg"><span><i/>{tt("geleistet")}</span><span><i className="pl"/>{tt("geplant")}</span><span><i className="sl"/>{tt("Soll")} {sollH} h</span></div>
    </div>
  );
}

export function TagBlatt({ r, zu, onClose, onZuSchicht }) {
  const zuRef = useRef(null);
  useEffect(() => {
    const k = (ev) => { if (ev.key === "Escape") onClose(); };
    window.addEventListener("keydown", k);
    if (zuRef.current) zuRef.current.focus();
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  const karten = [[tt("Plan"), r.planNet, r.planText]];
  if (r.istText && !r.geplant) karten.push([r.quelle === "pruef" ? tt("Ist (wird geprüft)") : tt("Ist (bestätigt)"), r.istNet ?? r.net, r.istText]);
  if (r.korr) karten.push([tt("Abgerechnet"), r.korr.net, r.korr.grund]);
  const datum = r.date ? `${tt(r.wt)}., ${r.tm}${r.date.getFullYear()}` : "";
  const oeffnen = onZuSchicht ? () => { onClose(); onZuSchicht(r.ziel); } : null;
  let aktion = null;
  if (oeffnen && !zu) {
    if (r.geplant) aktion = <button type="button" className="s5-btn" onClick={oeffnen}>{tt("Im Plan öffnen")}</button>;
    else if (r.quelle === "plan") aktion = <button type="button" className="s5-btn pri" onClick={oeffnen} data-testid="ma-stunden-erfassen">{tt("Zeiten erfassen")}</button>;
    else if (!r.korr) aktion = <button type="button" className="s5-btn" onClick={oeffnen}>{tt("Im Plan öffnen, um die Zeiten zu korrigieren")}</button>;
  }
  return (
    <div className="modal-bg" onClick={(ev) => ev.target === ev.currentTarget && onClose()}>
      <div className="modal s5-sheet" role="dialog" aria-modal="true" aria-label={datum} data-testid="ma-stunden-tagblatt">
        <div className="modal-h"><b>{datum}<br/><small>{[r.baustelle, r.funktion].filter(Boolean).join(" · ")}</small></b>
          <button ref={zuRef} className="m-x" aria-label={tt("Schließen")} onClick={onClose}>{tt("×")}</button></div>
        <div className="s5-sb">
          <div className="s5-cmp">{karten.map(([a, n, b], i) => (
            <div key={a} className={i === karten.length - 1 ? "on" : ""}><small>{a}</small><b>{fmtH(n)} h</b><span>{b || "—"}</span></div>))}</div>
          {r.korr && <div className="s5-info"><b>{tt("Stunden vom Lohn-Manager abgerechnet")}</b>{r.korr.grund && <><br/>{r.korr.grund}</>}</div>}
          {r.quelle === "plan" && <div className="s5-info warn">{zu ? tt("Ist-Zeit fehlt. Der Monat ist abgeschlossen: es zählt der Plan.") : tt("Ist-Zeit fehlt. Bis dahin zählt der Plan.")}</div>}
          {r.quelle === "pruef" && <div className="s5-info">{zu ? tt("Mehr als 15 Min. neben dem Plan. Der Monat ist abgeschlossen: es zählt der Plan.") : tt("Mehr als 15 Min. neben dem Plan: die Einsatzleitung prüft. Bis dahin zählt der Plan.")}</div>}
          {r.geplant && <div className="s5-info">{tt("Geplant. Gezählt wird erst, wenn die Schicht vorbei ist.")}</div>}
          {zu && <div className="s5-info" data-testid="ma-stunden-monat-zu">{tt("Monat abgeschlossen: keine Änderung mehr möglich. Fehlt etwas, schreib der Lohnbuchhaltung in Team.")}</div>}
          <div className="s5-info leise">{tt(PAUSE)}</div>
          {aktion}
        </div>
      </div>
    </div>
  );
}

/**
 *  @param teil          `maStundenTeilen(all, jetzt)` de MaStunden (Einsätze avec `sp`)
 *  @param karte         le Befund (`befund`) — pour distinguer « wird geprüft »
 *  @param proWoche      les semaines de MaStunden ({monday, net, plan, label})
 *  @param gesamt        { label, net } : le total du Zeitraum fixe
 *  @param urlaub        le bloc Urlaub & Stundenkonto, chiffres faits par MaStunden
 *  @param onZuSchicht   ouvre la Schicht dans le Plan (ziel {wi, block, tag})
 *  @param onUrlaub      ouvre « Urlaub beantragen » — null en Nur-Ansicht
 */
export default function MaStundenV5({ teil, karte = null, proWoche = [], gesamt = { label: "", net: 0 }, urlaub = null, onZuSchicht = null, onUrlaub = null, jetzt = null }) {
  const nun = useMemo(() => jetzt || new Date(), [jetzt]);
  const zeilen = useMemo(() => stundenZeilen(teil, { karte, jetzt: nun }), [teil, karte, nun]);
  const monate = useMemo(() => monateFuer(zeilen, nun), [zeilen, nun]);
  const [mk, setMk] = useState(() => monthKey(nun));
  const [seg, setSeg] = useState("tag");
  const [nurFehlt, setNurFehlt] = useState(false);
  const [offen, setOffen] = useState(null);
  const [zu, setZu] = useState({});
  const [breit, setBreit] = useState(() => typeof window !== "undefined" && window.innerWidth >= 1000);
  const verlaufRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const r = () => setBreit(window.innerWidth >= 1000);
    window.addEventListener("resize", r);
    return () => window.removeEventListener("resize", r);
  }, []);
  useEffect(() => {
    let ok = true;
    Promise.all(monate.map((m) => Promise.resolve(abschlussRepository.istGeschlossen(m)).then((z) => [m, !!z]).catch(() => [m, false])))
      .then((l) => { if (ok) setZu(Object.fromEntries(l)); });
    return () => { ok = false; };
  }, [monate]);

  const i = Math.max(0, monate.indexOf(mk));
  const sum = monatSumme(zeilen, mk, nun);
  const fehltZeilen = istFehltZeilen(zeilen, { zu, jetzt: nun });
  const fehlt = fehltZeilen.length;
  const fehltIds = new Set(fehltZeilen.map((r) => r.id));
  const ws = useMemo(() => wochenBalken(proWoche, nun), [proWoche, nun]);
  const sollMin = Math.round(((urlaub && urlaub.vertragH) || 40) * 60);

  const geleistetM = geleistetImMonat(zeilen, mk, nun).filter((r) => !nurFehlt || fehltIds.has(r.id));
  const geplantM = nurFehlt ? [] : zeilen.geplant.filter((r) => r.mk === mk).slice(0, 7);

  const zeigeFehlt = () => {
    setSeg("tag"); setNurFehlt(true);
    const ziel = fehltZeilen[0];
    if (ziel) setMk(ziel.mk);
    if (verlaufRef.current && verlaufRef.current.scrollIntoView) verlaufRef.current.scrollIntoView({ block: "start", behavior: "smooth" });
  };

  const hero = (
    <section className="s5-hero" data-anker="ma-stunden-kopf">
      <div className="s5-mnav">
        <button type="button" disabled={i <= 0} aria-label={tt("Vormonat")} onClick={() => setMk(monate[i - 1])}>‹</button>
        <span>{monthLabel(mk)}{zu[mk] ? ` · ${tt("abgeschlossen")}` : ""}</span>
        <button type="button" disabled={i >= monate.length - 1} aria-label={tt("Nächster Monat")} onClick={() => setMk(monate[i + 1])}>›</button>
      </div>
      <div className="s5-k">{tt("Netto-Arbeitsstunden")}</div>
      <h2>{fmtH(sum.net)} <small>h</small></h2>
      <div className="s5-meta"><span>{sum.n} {tt("Einsätze")}</span>
        {sum.plan > 0 && <span data-testid="ma-stunden-geplant">{tt("geplant")} +{fmtH(sum.plan)} h</span>}
        <span data-testid="ma-stunden-gesamt">{tt("Gesamt")} {gesamt.label}: {fmtH(gesamt.net)} h</span></div>
    </section>
  );

  const u = urlaub || {};
  const saldo = Number(u.saldo) || 0;
  const kpis = (
    <div className="s5-kpis">
      <div className={"s5-kpi" + (saldo >= 0 ? " g" : " r")} data-testid="ma-stunden-kpi-konto"><small>{trenn(tt("Stundenkonto"))}</small>
        <b style={u.saldoStil || undefined}>{saldo >= 0 ? "+" : "−"}{fmtH(Math.abs(saldo))} h</b>
        <span>{tt("Vertrag")} {u.vertragH || 40} h/{tt("Woche")}{u.gutschrift > 0 ? ` · ${tt("inkl. Gutschrift")} ${fmtH(u.gutschrift)} h` : ""}</span></div>
      <div className="s5-kpi" data-testid="ma-stunden-kpi-urlaub"><small>{trenn(tt("Resturlaub"))}</small>
        <b style={u.restStil || undefined}>{u.restUnbekannt || u.rest == null ? "—" : `${u.rest} ${tt("Tage")}`}</b>
        <span>{tt("Stand Urlaubs-Verwaltung")}</span></div>
      <button type="button" className={"s5-kpi" + (fehlt ? " r" : "")} onClick={zeigeFehlt} disabled={!fehlt} title={!fehlt ? tt("Alle Ist-Zeiten sind erfasst — nichts nachzutragen.") : ""} data-testid="ma-stunden-kpi-fehlt"><small>{tt("Ist-Zeit fehlt")}</small>
        <b>{fehlt}</b><span>{fehlt ? tt("Jetzt nachtragen ›") : tt("alles erfasst")}</span></button>
    </div>
  );

  const chart = (
    <section className="s5-card"><div className="s5-sec"><h3>{tt("Netto je Woche")}</h3>{ws.length > 0 && <small>KW {ws[0].kw} – {ws[ws.length - 1].kw}</small>}</div>
      {ws.length ? <Graph ws={ws} sollMin={sollMin}/> : (u.leerWochen || <div className="s5-none">{tt("Noch keine Wochen geplant.")}</div>)}</section>
  );

  const liste = seg === "tag" ? (<>
    {geplantM.length > 0 && <><div className="s5-grp">{tt("Geplant")}</div>{geplantM.map((r) => <Zeile key={r.id} r={r} onOpen={setOffen}/>)}</>}
    <div className="s5-grp">{nurFehlt ? tt("Ist-Zeit fehlt") : tt("Geleistet")}{nurFehlt && <button type="button" onClick={() => setNurFehlt(false)}>{tt("Alle zeigen")}</button>}</div>
    {geleistetM.length ? geleistetM.map((r) => <Zeile key={r.id} r={r} onOpen={setOffen}/>) : <div className="s5-none">{tt("Noch keine Einsätze.")}</div>}
  </>) : seg === "woche" ? (ws.length ? ws.slice().reverse().map((w, k) => (
    <div key={k} className="s5-row"><span className="s5-tx"><b>KW {w.kw}{w.cur ? ` · ${tt("diese Woche")}` : ""}</b>
      <small>{w.label}{w.plan > 0 ? ` · +${fmtH(w.plan)} h ${tt("geplant")}` : ""}</small></span><b className="s5-hh">{fmtH(w.v)}</b></div>))
    : (u.leerWochen || <div className="s5-none">{tt("Noch keine Wochen geplant.")}</div>))
    : (() => { const ms = monateImZeitraum(zeilen); return ms.length ? ms.map((s) => (
      <div key={s.mk} className="s5-row" data-testid="ma-stunden-monat-zeile"><span className="s5-tx"><b>{monthLabel(s.mk)}</b>
        <small>{s.n} {tt("Einsätze")}{zu[s.mk] ? ` · ${tt("abgeschlossen")}` : ""}</small></span><b className="s5-hh">{fmtH(s.net)}</b></div>))
      : <div className="s5-none">{tt("Noch keine Einsätze.")}</div>; })();

  const verlauf = (
    <section className="s5-card" ref={verlaufRef} data-anker="mitarbeiter-stunden-verlauf">
      <div className="s5-sec"><h3>{tt("Verlauf")}</h3>
        <span className="s5-seg">{[["tag", "Tag"], ["woche", "Woche"], ["monat", "Monat"]].map(([k, l]) => (
          <button key={k} type="button" aria-pressed={seg === k} onClick={() => { setSeg(k); if (k !== "tag") setNurFehlt(false); }}>{tt(l)}</button>))}</span></div>
      <p className="s5-lead">{tt(LEAD)}</p>
      {liste}
      <div style={{ height: 8 }}/>
    </section>
  );

  const anteil = (n) => (u.anspruch > 0 ? Math.max(0, Math.min(100, (n / u.anspruch) * 100)) : 0);
  const urlaubBlock = (
    <section className="s5-card" data-anker="mitarbeiter-stunden-urlaub"><div className="s5-sec"><h3>{tt("Urlaub & Stundenkonto")}</h3></div>
      <div className="s5-ul">
        <div className="s5-ur"><span>{tt("Urlaubsanspruch")} {u.jahr}</span><b>{u.anspruch == null ? "—" : `${u.anspruch} ${tt("Tage")}`}</b></div>
        {u.uebertrag > 0 && <div className="s5-ur">{u.uebertragZeile || <span>{tt("Übertrag aus")} {u.jahr - 1} ({tt("gilt bis")} 31.03.{u.jahr})</span>}<b>+{u.uebertrag} {tt("Tage")}</b></div>}
        <div className="s5-ur"><span>{tt("Genommen")} {u.jahr}</span><b>{u.genommen ?? 0} {tt("Tage")}
          {u.verdraengt > 0 && <i className="s5-mst" title={u.verdraengtTitel || ""}>{tt("gebucht")} {u.gebucht} · −{u.verdraengt} {tt("verdrängt")}</i>}</b></div>
        <div className="s5-ur"><span>{tt("Resturlaub verfügbar")}</span>
          <b className={u.restUnbekannt ? "" : "gr"} style={u.restStil || undefined} title={u.restUnbekannt ? tt("Kein Urlaubsanspruch hinterlegt — Vertragsart prüfen") : ""}>{u.restUnbekannt || u.rest == null ? "—" : `${u.rest} ${tt("Tage")}`}</b></div>
        {u.anspruch > 0 && <div className="s5-ubar" aria-hidden="true"><i style={{ width: `${anteil(u.genommen || 0)}%` }}/></div>}
        <div className="s5-ur sep"><span data-testid="stundenkonto-label">{tt("Stundenkonto")} · {u.kontoLabel}</span>
          {u.saldoWert || <b className={saldo >= 0 ? "gr" : "rt"}>{saldo >= 0 ? "+" : "−"}{fmtH(Math.abs(saldo))} h</b>}</div>
        {u.gutschrift > 0 && <div className="s5-ur"><span>{tt("davon Gutschrift (Urlaub/Krank/Feiertag)")}</span><b data-testid="stundenkonto-gutschrift" title={u.gutschriftTitel || ""}>{fmtH(u.gutschrift)} h</b></div>}
        <div className="s5-ur"><span>{tt("Vertrag")}</span><b>{u.vertragH || 40} h/{tt("Woche")}</b></div>
        {u.hinweis}
        <p className="s5-hint">{u.hinweisText || tt("Stand aus der Urlaubs-Verwaltung, nicht neu berechnet.")} {tt("„Verdrängt“: ein Urlaubstag, an dem du krank gemeldet warst, zählt nicht als Urlaub.")}</p>
        {onUrlaub && <button type="button" className="s5-btn" onClick={onUrlaub} data-testid="ma-stunden-urlaub-beantragen">{tt("Urlaub beantragen")}</button>}
      </div></section>
  );

  return (
    <div className={"std5" + (breit ? " s5-dk" : "")} data-anker="mitarbeiter-stunden" lang="de">
      <style>{STUNDEN_V5_CSS}</style>
      {breit
        ? <><div className="s5-col">{hero}{verlauf}</div><div className="s5-col">{kpis}{chart}{urlaubBlock}</div></>
        : <>{hero}{kpis}{chart}{verlauf}{urlaubBlock}</>}
      {offen && <TagBlatt r={offen} zu={!!zu[offen.mk]} onClose={() => setOffen(null)} onZuSchicht={onZuSchicht}/>}
    </div>
  );
}
