// ============================================================
//  HF-TEXTE · cockpit5 (14.12.2026) — clé `zwilling:cockpit_fuenf_offen_1214` (cockpitFuenf/schalter.js).
//  La section « Einstellungen des Netzes », OUVERTE, en haut du Netz-Cockpit : les cinq cartes de réglage, montées telles
//  quelles (mêmes composants et mêmes dépôts que NetzVorschlaege.jsx, NetzCockpit.jsx et Regler > Erweitert) ; lectures
//  d'AblaufVerwaltung (QUELLEN d'Erweitert.jsx), une fois, puis chaque carte fait les siennes, comme au Cockpit.
//  Chaque carte est montée OUVERTE (startOffen) : rien à déplier. Aucune carte permise : rien n'est rendu. Ni liste déroulante native, ni champ date, ni px (sauf 1px), échelle --fs-*, textes allemands.
// ============================================================
import { useCallback, useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { berlinTag } from "../../../lib/dates.js";
import { istFehler } from "../../tagesbericht/repository.js";
import { steuerungRepository } from "../../tagesbericht/netzVorschlaege.js";
import NetzSteuerung from "../../tagesbericht/components/NetzSteuerung.jsx";
import NetzVerbindungen from "../../tagesbericht/components/NetzVerbindungen.jsx";
import FunktionReglerKarte from "../../tagesbericht/components/FunktionReglerKarte.jsx";
import SignalKanalKarte from "../../tagesbericht/components/SignalKanalKarte.jsx";
import NetzPauseFragtKarte from "../../tagesbericht/components/NetzPauseFragtKarte.jsx";
import { QUELLEN } from "../eineSeiteRueckbau/Erweitert.jsx";
import { cockpitFuenfKarten, COCKPIT_FUENF_TEXT as T } from "./schalter.js"; import { VB_CSS } from "./VerbindungZeile.jsx";

const CSS = `
.zcf{display:flex;flex-direction:column;gap:var(--tbd-s4,1rem);padding:var(--tbd-s5,1.25rem);border:1px solid var(--tbd-line-weich,var(--linie));border-radius:var(--tbd-r-l,1rem);background:var(--tbd-card,var(--flaeche));min-width:0}
.zcf-kopf{display:flex;flex-direction:column;gap:var(--tbd-s1,0.25rem);min-width:0}
.zcf-kopf h3{margin:0;font-size:var(--fs-lg);font-weight:700;color:var(--tbd-ink,var(--tinte));overflow-wrap:anywhere}
.zcf-satz{margin:0;font-size:var(--fs-sm);line-height:1.5;color:var(--tbd-body,var(--tinte));max-width:90ch}
.zcf-leise{margin:0;font-size:var(--fs-sm);color:var(--tbd-muted,var(--tx-muted))}
.zcf-knopf{display:inline-flex;align-items:center;justify-content:center;min-height:var(--tap,2.75rem);padding:0 var(--tbd-s4,1rem);box-sizing:border-box;border:1px solid var(--tbd-line,var(--linie));border-radius:999rem;background:var(--tbd-card,var(--flaeche));color:var(--tbd-ink,var(--tinte));font:inherit;font-size:var(--fs-sm);font-weight:600;cursor:pointer;max-width:100%}
.zcf-knopf:focus-visible{outline:0.125rem solid var(--tbd-ring,var(--fokus));outline-offset:0.125rem}
.zcf-karten{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,28rem),1fr));gap:var(--tbd-s4,1rem);align-items:start;min-width:0}
.zcf-karten>*{min-width:0;max-width:100%;margin:0}
.zcf-breit{grid-column:1/-1}
.zcf-rahmen{display:flex;flex-direction:column;gap:var(--tbd-s2,0.5rem);padding:var(--tbd-s4,1rem) var(--tbd-s5,1.25rem);border:1px solid var(--tbd-line-weich,var(--linie));border-radius:var(--tbd-r-l,1rem);background:var(--tbd-card,var(--flaeche));box-sizing:border-box}
.zcf-rahmen>*{min-width:0;max-width:100%}
${VB_CSS}`;

/** Props : `ich` ({ drole }), `onFertig` (le rechargement du Cockpit après Pause, comme hier), `quellen` / `start` (bancs). */
export default function CockpitFuenf({ ich = null, onFertig = undefined, quellen = QUELLEN, start = null } = {}) {
  const drole = (ich && ich.drole) || "";
  const karten = useMemo(() => cockpitFuenfKarten(drole), [drole]);
  const [daten, setDaten] = useState(start);   // null : pas encore lu ; { fehler } ; { modelle, funktionen, zuordnungen, laufend }
  const brauchtDaten = karten.steuerung || karten.verbindungen || karten.funktion;
  const laden = useCallback(async () => {
    let m, s, l;
    try { [m, s, l] = await Promise.all([quellen.modelle(), quellen.stamm(), karten.funktion ? quellen.laufend() : null]); } catch { setDaten({ fehler: true }); return; }
    if (istFehler(m)) { setDaten({ fehler: true }); return; }
    const sOk = !istFehler(s) && s;
    const lOk = !!l && !istFehler(l) && Array.isArray(l.ketten);
    setDaten({ modelle: Array.isArray(m) ? m : [], funktionen: sOk && Array.isArray(s.funktionen) ? s.funktionen : [],
      zuordnungen: sOk && Array.isArray(s.zuordnungen) ? s.zuordnungen : null, laufend: lOk ? l.ketten : null });
  }, [quellen, karten.funktion]);
  useEffect(() => {
    if (!brauchtDaten || daten) return undefined;
    let lebt = true;
    Promise.resolve().then(laden).catch(() => { if (lebt) setDaten({ fehler: true }); });
    return () => { lebt = false; };
  }, [brauchtDaten, daten, laden]);

  if (!Object.values(karten).some(Boolean)) return null;
  const bereit = daten && !daten.fehler;
  return (
    <section className="zcf" data-anker="netz.cockpit.einstellungen" data-cockpit="einstellungen" aria-labelledby="zcf-titel">
      <style>{CSS}</style>
      <div className="zcf-kopf">
        <h3 id="zcf-titel">{tt(T.titel)}</h3>
        <p className="zcf-satz">{tt(T.satz)}</p>
      </div>
      {brauchtDaten && !daten ? <p className="zcf-leise" role="status">{tt(T.laden)}</p> : null}
      {brauchtDaten && daten && daten.fehler ? (
        <div><p className="zcf-leise" role="alert">{tt(T.fehler)}</p><button type="button" className="zcf-knopf" data-geste="cockpit-fuenf-erneut" onClick={() => setDaten(null)}>{tt(T.erneut)}</button></div>
      ) : null}
      <div className="zcf-karten" data-cockpit-fuenf="">
        {karten.pause ? <div className="zcf-breit"><NetzPauseFragtKarte onFertig={onFertig} /></div> : null}
        {karten.steuerung && bereit ? <div className="zcf-breit zcf-rahmen"><NetzSteuerung modelle={daten.modelle} funktionen={daten.funktionen} startOffen /></div> : null}
        {karten.verbindungen && bereit ? <div className="zcf-rahmen"><NetzVerbindungen modelle={daten.modelle} startOffen premium /></div> : null}
        {karten.kanal ? <SignalKanalKarte startOffen /> : null}
        {karten.funktion && bereit ? <div className="zcf-breit"><FunktionReglerKarte modelle={daten.modelle} funktionen={daten.funktionen} laufend={daten.laufend} zuordnungen={daten.zuordnungen} heute={berlinTag(new Date())} steuerungRepo={steuerungRepository} startOffen /></div> : null}
      </div>
    </section>
  );
}
