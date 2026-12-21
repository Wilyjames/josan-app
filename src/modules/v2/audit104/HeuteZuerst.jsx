// ============================================================
//  V2 · AUDIT 10.4 · HeuteZuerst.jsx — « Heute zuerst » : le premier écran du concept 10.4 (rôle, délégations reçues,
//  objectif du jour, au plus trois actions, l'urgente toujours), au-dessus du bloc V2-MZ. Clé concept:v2_audit_10_4_1219.
//  Fichier VOISIN : mz/** (V2-MZ) et MeinZwilling.jsx (épinglé) ne sont pas touchés ; le bloc lit ce qu'ils lisent.
//  `mitAudit104(Schirm, { lesen, zieleLesen, gemeinsamQuelle })` : AUS (ou clé V2-MZ éteinte, ou écran `eingebettet`)
//  → exactement l'élément d'hier (même type, mêmes props), rien n'est lu. NON MONTÉ dans ce lot : le montage est une
//  ligne existante de tagesbericht/index.js à compléter (BESOIN COMPTE 1, rapport AUDIT-10-4.md).
//  Lecture seule : rien n'est écrit ni envoyé ; la paie n'est pas lue.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { v2Audit104An } from "./schalter.js";
import { v2MzAn } from "../ansicht/mz/schalter.js";
import { mzModell, kopieVerdikte, KOPIE_JETZT, PROFIL_NAME } from "../ansicht/mz/modell.js";
import { tagVon } from "../kern/index.js";
import { tagesziel, ersterSchirm } from "./erster.js";
import { v2Audit104SuiteAn, mitFristTag } from "./suite.js"; import { warumAn } from "../ansicht/warum/schalter.js"; import { useMitRechten } from "../ansicht/mzRechte/useRechte.js";   // I161g (fix:v2_mz_rechte_ungelesen_1219, AUS : même objet) : droits non lus → « nicht gelesen », jamais « keine … offen » · SUITE compte 2 (R1 R2 R3 B-A1), clé concept:v2_audit_10_4_suite_1219 — AUS : ce fichier rend comme avant
import { verlaufAkteur } from "../../../lib/akteurKarte.js";   // RACCORD (19.12) : sans prop `ich` (App.jsx monte <MeinZwilling/>), les profils de l'acteur — lus par akteurKarte (aucun import), PAS fixProfileSicht1216 (→ roles → paie ; cliquet keine-paie #111), comme fix403.js
/** Les profils de l'acteur (droles, sinon drole), même règle que fixProfileSicht1216.meineProfile, sans son graphe. */
const akteurProfile = (ich = undefined) => {
  try {
    const a = ich !== undefined ? ich : verlaufAkteur();
    if (!a) return [];
    const l = Array.isArray(a.droles) && a.droles.length ? a.droles : a.drole ? [a.drole] : [];
    return [...new Set(l.map(String).filter(Boolean))];
  } catch { return []; }
};

export const HZ_CSS = `
.v2hz{display:flex;flex-direction:column;gap:.5rem;padding:.875rem 1rem;border:1px solid var(--linie-weich);border-radius:.875rem;background:var(--grund)}
.v2hz-satz{margin:0;font-size:var(--fs-lg);font-weight:750}
.v2hz-zeile{display:flex;flex-wrap:wrap;gap:.375rem .625rem;align-items:center;font-size:var(--fs-sm)}
.v2hz-leise{color:var(--tx-muted);font-size:var(--fs-xs)}
.v2hz-liste{display:flex;flex-direction:column;gap:.375rem;margin:0;padding:0;list-style:none}
.v2hz-punkt{display:flex;flex-wrap:wrap;gap:.25rem .625rem;align-items:baseline;padding:.375rem 0;border-top:1px solid var(--linie-weich)}
.v2hz-punkt[data-dringend]{font-weight:700}
`;

const hinScrollen = (anker) => { try { const e = document.querySelector(`[data-anker="${anker}"]`); if (e && e.scrollIntoView) e.scrollIntoView({ behavior: "smooth", block: "start" }); } catch { /* rien */ } };

/** Le rendu, pur : `rolle` (noms), `vertretung` (fonctions reprises), `ziel` (tagesziel), `schirm` (ersterSchirm). */
export function HeuteZuerstBlock({ rolle = [], vertretung = [], ziel, schirm, onErneut = null }) {
  const s = schirm;
  const aktion = () => (s.aktion === "Erneut prüfen" ? (onErneut && onErneut()) : s.gebraucht ? hinScrollen(s.gebraucht) : null);
  return (
    <section className="v2hz" aria-label={tt("Heute zuerst")} data-anker="v2.hz">
      <style>{HZ_CSS}</style>
      <p className="v2hz-zeile">{tt("Deine Rolle heute")}: <b>{rolle.length ? rolle.join(" · ") : tt("nicht gemessen")}</b>
        {" · "}{tt("Heute in Vertretung")}: <b data-v2hz="vertretung">{vertretung.length ? vertretung.join(" · ") : tt("keine")}</b></p>
      <p className="v2hz-zeile" data-v2hz="ziel"><b>{tt(ziel.text)}</b>{ziel.ziele.length ? <span className="v2hz-leise">· {tt("Stand")}: {tt(ziel.ziele[0].stand)}{ziel.ziele.length > 1 ? ` · +${ziel.ziele.length - 1}` : ""}</span> : null}</p>
      <h4 className="v2hz-satz" data-v2hz="satz">{tt(s.satz)}</h4>
      <p className="v2hz-leise" data-v2hz="liste">{tt(s.listeTxt)}{s.unvollstaendigText ? ` · ${tt(s.unvollstaendigText)}` : ""}</p>
      {s.prioritaer.length ? (
        <ol className="v2hz-liste" data-v2hz="prio">
          {s.prioritaer.map((a) => (
            <li key={a.key} className="v2hz-punkt" data-art={a.art} {...(a.dringend ? { "data-dringend": "" } : {})}>
              {a.dringend ? <span>{tt(a.ueberfaellig ? "überfällig" : "dringend")} ·</span> : null}
              <span>{tt(a.titel)}</span>
              <span className="v2hz-leise">{tt(a.fristText)} · {tt("Ergebnis")}: {tt(a.ergebnis)}{a.funktion ? ` · ${a.funktion}` : ""}</span>
            </li>
          ))}
        </ol>
      ) : null}
      {s.weitere ? <p className="v2hz-leise" data-v2hz="weitere">{tt("Weitere")}: {s.weitere} · {tt("vollständige Liste unten")}</p> : null}
      {s.aktion ? <div><button type="button" className="v2e-knopf" data-klein="" data-geste="v2-hz-aktion" onClick={aktion}>{tt(s.aktion)}</button></div> : null}
    </section>
  );
}

import { mitPflichtAlarm } from "./pflichtAlarm.js";   /* fix:v2_mz_pflicht_alarm_1220 (AUS : même objet) */ /** SUITE (clé AN) · R1 + R2 : l'objectif du jour et les trois en tête seulement (rôle, Vertretung, ligne §10.2 : V2-MZ) ;
 *  une source non lue → « nicht gelesen », aucun compte. */ import { heute1221An, HeuteZuerst1221 } from "./heute1221.jsx";   /* css:v2_mz_heute_1221 (AUS : rendu d'hier) */
function HeuteZuerstSuiteBlock({ ziel, schirm }) { if (heute1221An()) return <HeuteZuerst1221 suite ziel={ziel} schirm={schirm} />;
  const s = schirm;
  const ganz = !!s.vollstaendig;
  return (
    <section className="v2hz" aria-label={tt("Heute zuerst")} data-anker="v2.hz" data-v2hz-suite="">
      <style>{HZ_CSS}</style>
      <h4 className="v2hz-satz">{tt("Heute zuerst")}</h4>
      <p className="v2hz-zeile" data-v2hz="ziel"><b>{tt(ziel.text)}</b>{ziel.ziele.length ? <span className="v2hz-leise">· {tt("Stand")}: {tt(ziel.ziele[0].stand)}{ziel.ziele.length > 1 ? ` · +${ziel.ziele.length - 1}` : ""}</span> : null}</p>
      {s.pflichtText ? <p className="v2hz-leise" data-v2hz="pflicht">{tt(s.pflichtText)}</p> : null}{ganz ? null : <p className="v2hz-leise" data-v2hz="nicht-gelesen">{tt("Eigene Aufgaben")}: {tt("nicht gelesen")} ({s.fehlt.map((x) => tt(x)).join(", ")})</p>}
      {s.prioritaer.length ? (
        <ol className="v2hz-liste" data-v2hz="prio">
          {s.prioritaer.map((a) => (
            <li key={a.key} className="v2hz-punkt" data-art={a.art} {...(a.dringend ? { "data-dringend": "" } : {})}>
              {a.dringend ? <span>{tt(a.ueberfaellig ? "überfällig" : "dringend")} ·</span> : null}
              <span>{tt(a.titel)}</span>
              <span className="v2hz-leise">{tt(a.fristText)} · {tt("Ergebnis")}: {tt(a.ergebnis)}{a.funktion ? ` · ${a.funktion}` : ""}</span>
            </li>
          ))}
        </ol>
      ) : null}
      {s.weitere ? <p className="v2hz-leise" data-v2hz="weitere">{ganz ? `${tt("Weitere")}: ${s.weitere}` : `${tt("Weitere")}: ${tt("nicht gelesen")}`} · {tt("vollständige Liste unten")}</p> : null}
    </section>
  );
}

const jetztMin = () => Math.floor(Date.now() / 60000);

/** Sans hook réel injecté : la copie (mêmes verdicts que la Lage fictive). Le hook réel (`useV2Verdikte`, porte filtrée
 *  d'anschluss) est passé par l'hôte au montage : ce fichier n'importe pas anschluss (chaîne de paie, banc graphe c2-paie). */
function useKopie(fiktiv) { return useMemo(() => ({ daten: fiktiv(), echt: false, grund: null }), [fiktiv]); }

function MitDaten({ ich = null, start = null, lesen = null, zieleLesen = null, gemeinsamQuelle = null, useVerdikte = useKopie }) {
  const [daten, setDaten] = useState(start);
  const [ziele, setZiele] = useState(null);
  const [runde, setRunde] = useState(0);
  const profile = ich && ich.drole ? [String(ich.drole)] : akteurProfile(ich || undefined);
  const drole = profile[0] || "";
  useEffect(() => {
    let lebt = true;
    if (!start && typeof lesen === "function") Promise.resolve().then(lesen).then((r) => { if (lebt) setDaten(r || { fehler: "nicht gelesen" }); }, () => { if (lebt) setDaten({ fehler: "nicht gelesen" }); });
    if (typeof zieleLesen === "function") Promise.resolve().then(() => zieleLesen(drole)).then((r) => { if (lebt) setZiele(r || { leseFehler: true }); }, () => { if (lebt) setZiele({ leseFehler: true }); });
    return () => { lebt = false; };
  }, [start, lesen, zieleLesen, drole, runde]);
  const heute = (daten && typeof daten.heute === "string" && daten.heute) || tagVon(jetztMin());
  const suite = v2Audit104SuiteAn();
  const gw = useMitRechten(useVerdikte(kopieVerdikte, suite ? { heute, runde, voll: true, heuteWoche: warumAn() } : { heute, runde, voll: true }));   // SUITE R3
  const mz = useMemo(() => mzModell({ profile, verdikte: gw.daten || [], jetzt: gw.echt ? jetztMin() : KOPIE_JETZT,
    vertretung: daten && daten.vertretung, heute, echt: gw.echt, grund: gw.grund, gelesen: true }), [profile.join(","), gw, daten, heute]);   // eslint-disable-line react-hooks/exhaustive-deps
  let gemeinsam = null;
  try { const l = gemeinsamQuelle && typeof gemeinsamQuelle.liste === "function" ? gemeinsamQuelle.liste() : null; gemeinsam = Array.isArray(l) ? l.length : null; } catch { gemeinsam = null; }
  const ziel = tagesziel({ ziele: ziele && Array.isArray(ziele.ziele) ? ziele.ziele : null, leseFehler: !!(ziele && ziele.leseFehler), drole, heute });
  if (suite) return <HeuteZuerstSuiteBlock ziel={ziel} schirm={mitPflichtAlarm(ersterSchirm({ mz: mitFristTag(mz), daten, heute, gemeinsam: null }), daten, heute)} />;   // SUITE R1 R2 B-A1 (la liste commune : V2-MZ)
  const schirm = mitPflichtAlarm(ersterSchirm({ mz, daten, heute, gemeinsam }), daten, heute);
  return <HeuteZuerstBlock rolle={profile.map((x) => PROFIL_NAME[x] || x)} vertretung={mz.vertretungen.map((x) => x.funktion)} ziel={ziel} schirm={schirm} onErneut={() => setRunde(runde + 1)} />;
}

/** Enveloppe l'écran (même voie que mz/host.jsx). AUS → l'élément d'hier, tel quel. */
export function mitAudit104(Schirm, { lesen = null, zieleLesen = null, gemeinsamQuelle = null, useVerdikte = useKopie } = {}) {
  function MeinZwillingAudit104(props) {
    if (!v2Audit104An() || !v2MzAn() || (props && props.eingebettet)) return <Schirm {...props} />;
    const p = props || {};
    return <><MitDaten ich={p.ich || null} start={p.start || null} lesen={p.lesen || lesen} zieleLesen={zieleLesen} gemeinsamQuelle={gemeinsamQuelle} useVerdikte={useVerdikte} /><Schirm {...props} /></>;
  }
  return MeinZwillingAudit104;
}
