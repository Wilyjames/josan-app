// ============================================================
//  Z1 · E8 (13.12.2026) — « Erweitert » : la section repliée de l'Übersicht du Regler (clé zwilling:eine_seite_rueckbau_1213).
//  Les cinq cartes de réglage du Netz, montées TELLES QUELLES (mêmes composants, mêmes dépôts par défaut, mêmes props que
//  NetzVorschlaege.jsx et NetzCockpit.jsx) : mêmes RPC, mêmes arguments, même effet. Aucune porte neuve.
//  Repliée : rien n'est lu. Ouverte : les Abläufe, le Stamm et les dossiers en cours, une fois (les mêmes dépôts
//  qu'AblaufVerwaltung), puis chaque carte fait ses propres lectures, comme au Cockpit.
//  Aucune carte permise (pas Leitung, clés de la carte éteintes) : rien n'est rendu.
//  Ni <select>, ni champ date, ni px (sauf 1px), échelle --fs-*, textes allemands.
// ============================================================
import { useCallback, useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { berlinTag } from "../../../lib/dates.js";
import { tagesberichtRepository, istFehler } from "../../tagesbericht/repository.js";
import { ablaufRepository, ablaufGesten } from "../../tagesbericht/ablaufRepository.js";
import { steuerungRepository } from "../../tagesbericht/netzVorschlaege.js";
import NetzSteuerung from "../../tagesbericht/components/NetzSteuerung.jsx";
import NetzVerbindungen from "../../tagesbericht/components/NetzVerbindungen.jsx";
import FunktionReglerKarte from "../../tagesbericht/components/FunktionReglerKarte.jsx";
import SignalKanalKarte from "../../tagesbericht/components/SignalKanalKarte.jsx";
import NetzPauseFragtKarte from "../../tagesbericht/components/NetzPauseFragtKarte.jsx";
import { erweitertKarten, ERWEITERT_TEXT as T } from "./schalter.js";

/** Les lectures d'AblaufVerwaltung (mêmes dépôts) ; un banc les remplace. */
export const QUELLEN = { modelle: () => ablaufRepository.lesen(), stamm: () => tagesberichtRepository.stammLesen(), laufend: () => ablaufGesten.liste() };

const CSS = `
.zer{display:flex;flex-direction:column;gap:var(--tbd-s3);margin-top:var(--tbd-s5);padding:var(--tbd-s4) var(--tbd-s5);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);min-width:0}
.zer-kopf{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--tbd-s3);min-width:0}
.zer-kopf h3{margin:0;font-size:var(--fs-lg);font-weight:700;color:var(--tbd-ink);overflow-wrap:anywhere}
.zer-satz{margin:0;font-size:var(--fs-sm);line-height:1.5;color:var(--tbd-body);max-width:90ch}
.zer-knopf{display:inline-flex;align-items:center;justify-content:center;min-height:var(--tap,2.75rem);padding:0 var(--tbd-s4);box-sizing:border-box;border:1px solid var(--tbd-line);border-radius:999rem;background:var(--tbd-card);color:var(--tbd-ink);font:inherit;font-size:var(--fs-sm);font-weight:600;cursor:pointer;max-width:100%;text-align:center}
.zer-knopf:hover:not(:disabled){border-color:var(--tbd-gold);background:var(--tbd-gold-blass)}
.zer-knopf:focus-visible{outline:0.125rem solid var(--tbd-ring);outline-offset:0.125rem}
.zer-leise{margin:0;font-size:var(--fs-sm);color:var(--tbd-muted)}
.zer-karten{display:flex;flex-direction:column;gap:var(--tbd-s4);min-width:0}
.zer-karten>*{min-width:0;max-width:100%}
`;

function ichVon(ich) {
  if (ich && ich.drole) return ich;
  let a;
  try { a = verlaufAkteur(); } catch { a = null; }
  return { name: (a && a.name) || "", drole: (a && a.drole) || "" };
}

/** Props : `ich` (sinon l'acteur du Verlauf), `quellen` et `startOffen` / `start` (bancs, scène). */
export default function NetzErweitert({ ich: ichProp = null, quellen = QUELLEN, startOffen = false, start = null } = {}) {
  const [ich] = useState(() => ichVon(ichProp));
  const karten = useMemo(() => erweitertKarten(ich.drole), [ich.drole]);
  const [offen, setOffen] = useState(startOffen === true);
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
    if (!offen || !brauchtDaten || daten) return undefined;
    let lebt = true;
    Promise.resolve().then(laden).catch(() => { if (lebt) setDaten({ fehler: true }); });
    return () => { lebt = false; };
  }, [offen, brauchtDaten, daten, laden]);

  if (!Object.values(karten).some(Boolean)) return null;
  const bereit = daten && !daten.fehler;
  return (
    <section className="zer" data-anker="zwilling.regler.erweitert" aria-labelledby="zer-titel">
      <style>{CSS}</style>
      <div className="zer-kopf">
        <h3 id="zer-titel">{tt(T.titel)}</h3>
        <button type="button" className="zer-knopf" aria-expanded={offen} aria-controls="zer-inhalt" data-geste="erweitert-umschalten" onClick={() => setOffen(!offen)}>{tt(offen ? T.schliessen : T.oeffnen)}</button>
      </div>
      <p className="zer-satz">{tt(T.satz)}</p>
      {offen ? (
        <div className="zer-karten" id="zer-inhalt" data-erweitert-inhalt="">
          {karten.pause ? <NetzPauseFragtKarte /> : null}
          {brauchtDaten && !daten ? <p className="zer-leise" role="status">{tt(T.laden)}</p> : null}
          {brauchtDaten && daten && daten.fehler ? (
            <div><p className="zer-leise" role="alert">{tt(T.fehler)}</p><button type="button" className="zer-knopf" data-geste="erweitert-erneut" onClick={() => setDaten(null)}>{tt(T.erneut)}</button></div>
          ) : null}
          {karten.steuerung && bereit ? <NetzSteuerung modelle={daten.modelle} funktionen={daten.funktionen} /> : null}
          {karten.verbindungen && bereit ? <NetzVerbindungen modelle={daten.modelle} /> : null}
          {karten.funktion && bereit ? <FunktionReglerKarte modelle={daten.modelle} funktionen={daten.funktionen} laufend={daten.laufend} zuordnungen={daten.zuordnungen} heute={berlinTag(new Date())} steuerungRepo={steuerungRepository} /> : null}
          {karten.kanal ? <SignalKanalKarte /> : null}
        </div>
      ) : null}
    </section>
  );
}
