// ============================================================
//  Z1 · ligne 202 ⑤ (13.12.2026) — LE BANDEAU « WIRKUNG DIESER ÄNDERUNG » (clé zwilling:plan_wirkung_1213).
//  Monté par lib/planung/planWirkung.js au premier geste du Wochenplan sous la clé (une racine à lui, sous <body>) ;
//  AUS : jamais monté, jamais chargé. Il apparaît juste après le geste, dit l'effet calculé (heures, ArbZG,
//  Sollbesetzung, LV) et porte « Rückgängig », qui rejoue l'ancienne valeur par le chemin d'écriture d'hier.
//  Styles propres (préfixe pwb-), jetons de l'app, clair et sombre, 360 px à 2560 px.
// ============================================================
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { keinFalschesGruenAn } from "../../../lib/keinFalschesGruen1219.js"; import { tt } from "../../../i18n.js"; import { dossierAuditAn } from "../../../lib/dossierAudit1219.js";
import { planWirkungJetzt, planWirkungAbonnieren, planWirkungSchliessen, planWirkungRueckgaengig, nochAktuell } from "../../../lib/planung/planWirkung.js";
import { wirkungRechnen, stundenText } from "./wirkungRechnen.js";

const CSS = `
.pwb{position:fixed;left:50%;bottom:calc(16px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:55;width:min(760px,calc(100vw - 32px));max-height:min(70vh,560px);overflow:auto;box-sizing:border-box;display:flex;flex-direction:column;gap:12px;padding:16px 18px;border:1px solid var(--linie-weich);border-radius:18px;background:linear-gradient(135deg,color-mix(in oklab,var(--akzent) 9%,var(--flaeche)) 0%,var(--flaeche) 55%);color:var(--tinte);box-shadow:0 18px 48px -18px rgba(0,0,0,.45),0 2px 6px rgba(0,0,0,.08);animation:pwb-ein .18s ease-out} /* A1 23.12 : 55 = au-dessus de la page (15 à 41), SOUS toute fenêtre (.modal-bg 80, .frage-bg 1100) ; à 1200 la bande cachait les boutons de l envoi */
.pwb *,.pwb *::before,.pwb *::after{box-sizing:border-box}
.pwb::before{content:"";position:absolute;inset:0 0 auto 0;height:3px;border-radius:18px 18px 0 0;background:linear-gradient(90deg,var(--akzent),color-mix(in oklab,var(--akzent) 40%,transparent))}
.pwb[data-ton=gefahr]::before{background:var(--st-gefahr)}
.pwb[data-ton=ok]::before{background:var(--st-ok)}
@keyframes pwb-ein{from{opacity:0;transform:translate(-50%,8px)}to{opacity:1;transform:translate(-50%,0)}}
@media (prefers-reduced-motion:reduce){.pwb{animation:none}}
.pwb-kopf{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:8px 16px;min-width:0}
.pwb-kt{display:flex;flex-direction:column;gap:2px;flex:1 1 16rem;min-width:0}
.pwb-marke{margin:0;font-size:var(--fs-xs);font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--akzent-tx)}
.pwb-titel{margin:0;font-size:var(--fs-lg);font-weight:750;line-height:1.3;overflow-wrap:anywhere}
.pwb-satz{margin:0;font-size:var(--fs-sm);line-height:1.45;color:var(--tx-muted);overflow-wrap:anywhere}
.pwb-knoepfe{display:flex;flex-wrap:wrap;gap:8px;align-items:center;flex:none;max-width:100%}
.pwb-k{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:40px;max-width:100%;padding:8px 16px;border:1px solid var(--tinte);border-radius:12px;background:var(--tinte);color:var(--flaeche);font:inherit;font-size:var(--fs-sm);font-weight:700;cursor:pointer;overflow-wrap:anywhere}
.pwb-k[data-art=sek]{background:var(--flaeche);color:var(--tinte);border-color:var(--linie)}
.pwb-k:disabled{opacity:.5;cursor:not-allowed}
.pwb-k:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.pwb-raster{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr));gap:8px;margin:0;padding:0;list-style:none}
.pwb-feld{display:flex;flex-direction:column;gap:6px;min-width:0;padding:10px 12px;border:1px solid var(--linie-weich);border-radius:12px;background:var(--flaeche)}
.pwb-fk{display:flex;align-items:center;justify-content:space-between;gap:8px}
.pwb-fk b{font-size:var(--fs-xs);font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--tx-muted)}
.pwb-pille{display:inline-flex;align-items:center;min-height:20px;padding:0 8px;border-radius:999px;font-size:var(--fs-xs);font-weight:700;white-space:nowrap}
.pwb-pille[data-ton=gefahr]{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
.pwb-pille[data-ton=warn]{background:var(--st-warn-fl);color:var(--st-warn)}
.pwb-pille[data-ton=ok]{background:var(--st-ok-fl);color:var(--st-ok)}
.pwb-pille[data-ton=info]{background:var(--st-info-fl);color:var(--st-info)}
.pwb-pille[data-ton=still]{background:var(--grund);color:var(--tx-muted)}
.pwb-l{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:4px}
.pwb-l li{font-size:var(--fs-sm);line-height:1.45;color:var(--tx-body);overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
.pwb-l li strong{color:var(--tinte);font-weight:650}
.pwb-l li[data-ton=gefahr] strong{color:var(--st-gefahr)}
.pwb-l li[data-ton=ok] strong{color:var(--st-ok)}
.pwb-leer{margin:0;font-size:var(--fs-sm);line-height:1.45;color:var(--tx-muted)}
.pwb-kurz{display:none;margin:0;padding:0;list-style:none;flex-wrap:wrap;gap:6px}
.pwb-kurz li{display:inline-flex;align-items:center;gap:6px;min-height:28px;padding:2px 10px;border-radius:999px;border:1px solid var(--linie-weich);background:var(--flaeche);font-size:var(--fs-xs);font-weight:700;color:var(--tx-muted)}
.pwb-kurz li i{width:8px;height:8px;border-radius:999px;background:var(--tx-muted);flex:none}
.pwb-kurz li[data-ton=gefahr] i{background:var(--st-gefahr)}
.pwb-kurz li[data-ton=warn] i{background:var(--st-warn)}
.pwb-kurz li[data-ton=ok] i{background:var(--st-ok)}
.pwb-kurz li[data-ton=info] i{background:var(--st-info)}
.pwb-mehr{display:none}
@media (max-width:600px){.pwb-kurz{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.pwb-kurz li{min-width:0;overflow-wrap:anywhere;line-height:1.3;padding:4px 10px;border-radius:12px}.pwb-mehr{display:inline-flex}.pwb:not([data-offen]) .pwb-raster{display:none}.pwb-satz{display:none}.pwb{left:12px;right:12px;width:auto;transform:none;bottom:calc(12px + env(safe-area-inset-bottom,0px));padding:14px;max-height:62vh;gap:10px}@keyframes pwb-ein{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}.pwb-knoepfe{width:100%;flex-wrap:nowrap;gap:6px}.pwb-knoepfe .pwb-k{flex:1 1 auto;min-width:0;padding:8px 8px}}
@media (pointer:coarse){.pwb-k{min-height:44px}}
.pwb[data-still]{width:min(520px,calc(100vw - 32px));padding:8px 14px}
.pwb[data-still] .pwb-kopf{flex-wrap:nowrap;align-items:center}
@media print{.pwb{display:none}}
`;

const ART_TEXT = Object.freeze({ ">10h": "über 10 Stunden am Tag", "<11h Ruhe": "weniger als 11 Stunden Ruhe", "Nacht > 8h": "Nachtarbeit über 8 Stunden" });
const artText = (a) => tt(ART_TEXT[a] || "Arbeitszeit prüfen");
const STUFE_TON = Object.freeze({ over: "gefahr", warn: "warn", ok: "ok" });
const mit = (satz, werte) => Object.entries(werte).reduce((s, [k, v]) => s.replace(`{${k}}`, String(v)), tt(satz));

function Feld({ titel, pille, ton, anker, children }) {
  return (
    <li className="pwb-feld" data-anker={anker}>
      <div className="pwb-fk"><b>{tt(titel)}</b>{pille ? <span className="pwb-pille" data-ton={ton}>{pille}</span> : null}</div>
      {children}
    </li>
  );
}

function useStand() { return useSyncExternalStore(planWirkungAbonnieren, planWirkungJetzt, planWirkungJetzt); }

export const PROJEKTE_NICHT_GELESEN = Object.freeze([]); function useProjekte(an) {   // fix:kein_falsches_gruen_1219 : projets non lus ≠ « nicht berührt »
  const q = useQuery({
    queryKey: ["projekte"], enabled: an, staleTime: 60000,
    queryFn: async () => { if (dossierAuditAn()) { const [{ sGetStand }, { PROJEKTE_KEY }] = await Promise.all([import("../../../lib/storage.js"), import("../../projekte/logic.js")]); const r = await sGetStand(PROJEKTE_KEY, []); if (r.gefallen) throw new Error("projekte nicht gelesen"); return r.wert; } const { projekteRepository } = await import("../../projekte/repository.js"); return projekteRepository.liste(); },   // fix:dossier_audit_1219 : liste() rend le repli [] quand la lecture tombe (jamais isError)
  });
  if (!an) return null;
  if (q.isError && dossierAuditAn()) return PROJEKTE_NICHT_GELESEN; if (q.isError) return keinFalschesGruenAn() ? PROJEKTE_NICHT_GELESEN : [];
  return Array.isArray(q.data) ? q.data : null;
}

export function PlanWirkungInhalt({ stand, projekte }) {
  const w = useMemo(() => (stand ? wirkungRechnen({ alt: stand.altWoche, neu: stand.neuWoche, aenderungen: stand.aenderungen, projekte }) : null), [stand, projekte]);
  const [weg, setWeg] = useState(false);
  const [offen, setOffen] = useState(false);   // au téléphone : les quatre pastilles d'abord, le détail sur demande
  useEffect(() => { setWeg(false); }, [stand && stand.id]);
  useEffect(() => {
    if (!stand) return undefined;
    const esc = (e) => { if (e.key === "Escape") planWirkungSchliessen(); };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [stand]);
  if (!stand || !w) return null;
  const aktuell = nochAktuell(stand);
  const rot = w.arbzg.neu.length > 0 || w.abdeckung.some((a) => a.fehltNach > a.fehltVor) || w.lv.zeilen.some((z) => !z.imLv && z.deltaMin > 0);
  const gut = !rot && (w.arbzg.behoben.length > 0 || w.abdeckung.some((a) => a.fehltNach < a.fehltVor));
  const titel = stand.rueckgaengig ? tt("Änderung zurückgenommen") : rot ? tt("Diese Änderung hat Folgen") : tt("Diese Änderung im Überblick");

  // 23.12.2026 — sans effet (un nom de Kunde, une A-Nr.), le panneau entier couvrait les champs suivants pour dire quatre
  // fois « unverändert ». Une ligne suffit : « Rückgängig » reste.
  const still = !stand.rueckgaengig && !w.stunden.length && !w.arbzg.neu.length && !w.arbzg.behoben.length && !w.abdeckung.length && w.lv.gelesen && !w.lv.zeilen.length && projekte !== PROJEKTE_NICHT_GELESEN;
  if (still) return (
    <section className="pwb" data-still="" role="status" aria-live="polite" aria-label={tt("Wirkung dieser Änderung")} data-anker="plan-wirkung">
      <style>{CSS}</style>
      <div className="pwb-kopf">
        <p className="pwb-satz" style={{ flex: "1 1 auto" }}>{tt("Keine Folgen für Stunden, Arbeitszeit, Abdeckung und LV.")}</p>
        <div className="pwb-knoepfe">
          <button type="button" className="pwb-k" data-art="sek" data-anker="plan-wirkung.rueckgaengig" disabled={!aktuell || weg}
            title={!aktuell ? tt("Die Zelle wurde inzwischen erneut geändert") : undefined}
            onClick={() => { setWeg(true); planWirkungRueckgaengig(stand); }}>↶ {tt("Rückgängig")}</button>
          <button type="button" className="pwb-k" data-art="sek" data-anker="plan-wirkung.schliessen" onClick={planWirkungSchliessen}>{tt("Schließen")}</button>
        </div>
      </div>
    </section>);

  const stundenZeilen = w.stunden.slice(0, 4);
  const abdeckungFehlt = w.abdeckung.reduce((s, a) => s + a.fehltNach, 0);
  const abdeckungVor = w.abdeckung.reduce((s, a) => s + a.fehltVor, 0);
  const ton = {
    stunden: stundenZeilen.some((s) => s.stufeNach === "over") ? "gefahr" : "still",
    arbzg: w.arbzg.neu.length ? "gefahr" : w.arbzg.behoben.length ? "ok" : "still",
    abdeckung: !w.abdeckung.length ? "still" : abdeckungFehlt > abdeckungVor ? "gefahr" : abdeckungFehlt === 0 ? "ok" : "warn",
    lv: projekte === PROJEKTE_NICHT_GELESEN ? "warn" : !w.lv.gelesen ? "still" : w.lv.zeilen.some((z) => !z.imLv) ? "warn" : w.lv.zeilen.length ? "info" : "still",
  };
  const pille = {
    stunden: stundenZeilen.length ? mit(w.stunden.length === 1 ? "{n} Person" : "{n} Personen", { n: w.stunden.length }) : tt("unverändert"),
    arbzg: w.arbzg.neu.length ? mit("{n} neu", { n: w.arbzg.neu.length }) : w.arbzg.behoben.length ? mit("{n} behoben", { n: w.arbzg.behoben.length }) : tt("keine neue Grenze"),
    abdeckung: !w.abdeckung.length ? tt("ohne Änderung") : abdeckungFehlt === 0 ? tt("vollständig") : mit("{n} fehlt", { n: abdeckungFehlt }),
    lv: projekte === PROJEKTE_NICHT_GELESEN ? tt("nicht gelesen") : !w.lv.gelesen ? tt("wird gelesen") : w.lv.zeilen.length ? mit(w.lv.zeilen.length === 1 ? "{n} Position" : "{n} Positionen", { n: w.lv.zeilen.length }) : tt("nicht berührt"),
  };

  return (
    <section className="pwb" data-offen={offen ? "" : undefined} role="status" aria-live="polite" aria-label={tt("Wirkung dieser Änderung")} data-anker="plan-wirkung" data-ton={rot ? "gefahr" : gut ? "ok" : undefined}>
      <style>{CSS}</style>
      <div className="pwb-kopf">
        <div className="pwb-kt">
          <p className="pwb-marke">{tt("Wirkung dieser Änderung")}</p>
          <h2 className="pwb-titel">{titel}</h2>
          <p className="pwb-satz">{stand.rueckgaengig ? tt("Der vorige Eintrag steht wieder im Plan und wird wie gewohnt gespeichert.") : tt("Die Zelle wird wie gewohnt gespeichert. Berechnet mit den Zahlen dieses Plans.")}</p>
        </div>
        <div className="pwb-knoepfe">
          {!stand.rueckgaengig && (
            <button type="button" className="pwb-k" data-anker="plan-wirkung.rueckgaengig" disabled={!aktuell || weg}
              title={!aktuell ? tt("Die Zelle wurde inzwischen erneut geändert") : undefined}
              onClick={() => { setWeg(true); planWirkungRueckgaengig(stand); }}>
              ↶ {tt("Rückgängig")}
            </button>
          )}
          <button type="button" className="pwb-k pwb-mehr" data-art="sek" data-anker="plan-wirkung.einzelheiten" aria-expanded={offen} onClick={() => setOffen((x) => !x)}>{tt(offen ? "Weniger" : "Einzelheiten")}</button>
          <button type="button" className="pwb-k" data-art="sek" data-anker="plan-wirkung.schliessen" onClick={planWirkungSchliessen}>{tt("Schließen")}</button>
        </div>
      </div>
      <ul className="pwb-kurz" aria-hidden="true">
        {[["stunden", "Stunden"], ["arbzg", "ArbZG"], ["abdeckung", "Abdeckung"], ["lv", "LV"]].map(([k, t]) => <li key={k} data-ton={ton[k]}><i />{tt(t)}: {pille[k]}</li>)}
      </ul>
      <ul className="pwb-raster">
        <Feld titel="Stunden" anker="plan-wirkung.stunden" ton={ton.stunden} pille={pille.stunden}>
          {stundenZeilen.length ? (
            <ul className="pwb-l">
              {stundenZeilen.map((s) => (
                <li key={s.schluessel} data-ton={STUFE_TON[s.stufeNach]}>{s.name}: <strong>{stundenText(s.deltaMin, true)}</strong> · {mit("Woche {a} → {b}", { a: stundenText(s.vorMin), b: stundenText(s.nachMin) })}</li>
              ))}
              {w.stunden.length > stundenZeilen.length && <li>{mit("und {n} weitere", { n: w.stunden.length - stundenZeilen.length })}</li>}
            </ul>
          ) : <p className="pwb-leer">{tt("Die geplanten Wochenstunden ändern sich nicht.")}</p>}
        </Feld>
        <Feld titel="Arbeitszeit (ArbZG)" anker="plan-wirkung.arbzg" ton={ton.arbzg} pille={pille.arbzg}>
          {w.arbzg.neu.length || w.arbzg.behoben.length ? (
            <ul className="pwb-l">
              {w.arbzg.neu.map((a) => <li key={"n" + a.schluessel + a.art} data-ton="gefahr"><strong>{a.name}</strong> ({tt(a.tagKurz)}): {artText(a.art)}</li>)}
              {w.arbzg.behoben.map((a) => <li key={"b" + a.schluessel + a.art} data-ton="ok"><strong>{a.name}</strong> ({tt(a.tagKurz)}): {mit("{art} entfällt", { art: artText(a.art) })}</li>)}
            </ul>
          ) : <p className="pwb-leer">{tt("Keine Arbeitszeitgrenze kommt hinzu oder fällt weg.")}</p>}
        </Feld>
        <Feld titel="Abdeckung" anker="plan-wirkung.abdeckung" ton={ton.abdeckung} pille={pille.abdeckung}>
          {w.abdeckung.length ? (
            <ul className="pwb-l">
              {w.abdeckung.map((a) => (
                <li key={`${a.block}|${a.tag}`} data-ton={a.fehltNach > a.fehltVor ? "gefahr" : a.fehltNach === 0 ? "ok" : undefined}>
                  {a.titel || tt("Schicht")} ({tt(a.tagKurz)}): <strong>{a.fehltNach === 0 ? tt("Sollbesetzung erfüllt") : a.fehlt.map((f) => `${f.fehlt} × ${f.funktion}`).join(", ") + " " + tt("fehlt")}</strong>
                  {" · "}{mit("vorher {n} offen", { n: a.fehltVor })}
                </li>
              ))}
            </ul>
          ) : <p className="pwb-leer">{tt("Die Sollbesetzung der betroffenen Schichten bleibt, wie sie war.")}</p>}
        </Feld>
        <Feld titel="LV" anker="plan-wirkung.lv" ton={ton.lv} pille={pille.lv}>
          {projekte === PROJEKTE_NICHT_GELESEN ? <p className="pwb-leer" data-anker="plan-wirkung.lv-nicht-gelesen">{tt("Projekte nicht gelesen — LV-Wirkung nicht geprüft.")}</p> : !w.lv.gelesen ? <p className="pwb-leer">{tt("Die Projekte werden gelesen …")}</p>
            : w.lv.zeilen.length ? (
              <ul className="pwb-l">
                {w.lv.zeilen.map((z) => (
                  <li key={`${z.projekt}|${z.code}`} data-ton={z.imLv ? undefined : "gefahr"}>
                    {z.projekt || tt("Projekt")} · {z.code}: <strong>{stundenText(z.deltaMin, true)}</strong>{" "}
                    {z.imLv ? (z.sollH != null ? mit("geplant (LV-Soll {h})", { h: stundenText(z.sollH * 60) }) : tt("geplant")) : tt("geplant — Funktion steht nicht im LV")}
                  </li>
                ))}
              </ul>
            ) : <p className="pwb-leer">{tt("Keine LV-Position eines Projekts ist betroffen.")}</p>}
        </Feld>
      </ul>
    </section>
  );
}

function Band() {
  const stand = useStand();
  const projekte = useProjekte(!!stand);
  return <PlanWirkungInhalt stand={stand} projekte={projekte} />;
}

export default function PlanWirkungBand() {
  return <QueryClientProvider client={queryClient}><Band /></QueryClientProvider>;
}
