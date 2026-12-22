// ============================================================
//  PLANSPIEL · C2-KONZEPT-RESTE P12 (22.12.2026) — « Passen die Vorschläge noch? » en bas de Fahrgemeinschaft (concept V2, R58). Chargée à
//  la demande par host/pied1221/fahrtAnalyse.js, clé planspiel:fahrt_analyse_1222 AN. À l'ouverture, l'analyse est refaite sur les
//  données de maintenant et comparée à la dernière enregistrée ; on essaie « cette personne ne conduit pas ». Rien n'est écrit d'ici :
//  enregistrer ou confirmer reste un geste de l'écran Fahrgemeinschaft.
// ============================================================
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { ansichtenVon } from "../../../lib/roles.js";
import { heuteIso } from "../../../lib/dates.js";
import { appStand, appStandAbonnieren, appStandVersion } from "../../v2/anschluss/appStand.js";
import { zeitDe } from "../../v2/ansicht/fahrgemeinschaft/fgEcht.js";
import { fahrtErlaubt } from "./fahrtAnalyseOrt1222.js";
import { fahrtRechnen, fahrtTage } from "./fahrtAnalyse1222.js";
import { fahrtLesen } from "./fahrtAnalyseLesen1222.js";
import { tagText } from "./wennEinsModell1222.js";
import { appOeffnen } from "./resteLesen1222.js";

export const FAHRT_CSS = `
.ps1215 .pli-fahrt{margin:.75rem 0 0;padding:.75rem;border:1px solid var(--ps-rand,#1D3549);border-radius:1rem;background:var(--ps-kn,#13283A);color:var(--tx-body,#B9CEDC);line-height:1.45;font-size:var(--fs-md);min-width:0;overflow-wrap:anywhere}
.ps1215 .pli-fahrt h2{margin:0 0 .25rem;color:var(--tinte,#F2F7FA);font-size:var(--fs-lg,0.9375rem)}
.ps1215 .pli-fahrt h3{margin:0 0 .25rem;color:var(--tinte,#F2F7FA);font-size:var(--fs-md)}
.ps1215 .pli-fahrt p{margin:.25rem 0}
.ps1215 .pli-fahrt b{color:var(--tinte,#F2F7FA)}
.ps1215 .pli-fahrt button{font:inherit;font-size:var(--fs-md);color:inherit;background:transparent;border:1px solid var(--ps-rand,#1D3549);border-radius:.625rem;min-height:2.75rem;padding:.5rem .75rem;cursor:pointer;text-align:left}
.ps1215 .pli-fahrt button:focus-visible{outline:.125rem solid var(--pi-akzent,#5FC3E4);outline-offset:.125rem}
.ps1215 .pli-fahrt button[aria-pressed="true"]{border-color:var(--pi-akzent,#5FC3E4);color:var(--tinte,#F2F7FA)}
.ps1215 .pli-fahrt .fa-reihe{display:flex;flex-wrap:wrap;gap:.5rem;margin:.5rem 0}
.ps1215 .pli-fahrt .fa-ort{margin:.5rem 0 0;padding:.75rem;border-radius:.625rem;background:#08121B;border-left:.25rem solid var(--fa-ton)}
.ps1215 .pli-fahrt [data-stand="gleich"]{--fa-ton:#3FB37F}.ps1215 .pli-fahrt [data-stand="anders"]{--fa-ton:#F2A33A}.ps1215 .pli-fahrt [data-stand="nie"]{--fa-ton:#5FC3E4}
.ps1215 .pli-fahrt .fa-zwei{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr));gap:.75rem;margin:.5rem 0}
.ps1215 .pli-fahrt .fa-auto{margin:.375rem 0 0;padding:.5rem .625rem;border:1px solid var(--ps-rand,#1D3549);border-radius:.625rem}
.ps1215 .pli-fahrt .fa-sitze{display:flex;flex-wrap:wrap;gap:.25rem;margin-top:.25rem}
.ps1215 .pli-fahrt .fa-sitze span{padding:.125rem .5rem;border-radius:.375rem;background:#1B3A50}
.ps1215 .pli-fahrt .fa-sitze span:first-child{background:#5FC3E4;color:#08121B;font-weight:600}
`;
const AUSLOESER = Object.freeze({ oeffnen: "beim Öffnen", knopf: "auf Knopfdruck", daten: "weil sich der Plan geändert hat" });

const Autos = ({ l, leer }) => (l.length ? l.map((a, i) => (
  <div className="fa-auto" key={i} data-fahrt-auto=""><span>{a.kennzeichen || (a.privat ? "Privates Auto" : "Auto")}{a.plaetze ? `, ${a.plaetze} ${a.plaetze === 1 ? "Platz" : "Plätze"} für Mitfahrer` : ""}</span>
    <div className="fa-sitze"><span>{`fährt: ${a.fahrer.name || "offen"}`}</span>{a.mitfahrer.map((m, j) => <span key={j}>{m.name || "Mitfahrer"}</span>)}</div></div>)) : <p>{leer}</p>);

/** Une Baustelle un jour donné : l'enregistré à gauche, le nouveau calcul à droite, puis l'essai. */
export function FahrtOrtKarte({ d, tag, ort, gerechnet, start = [] }) {
  const [ohne, setOhne] = useState(start);
  const basis = useMemo(() => fahrtRechnen(d, tag, ort, { regeln: d.regeln }), [d, tag, ort]);
  const r = useMemo(() => (ohne.length ? fahrtRechnen(d, tag, ort, { regeln: d.regeln, ohneFahrer: ohne }) : basis), [d, tag, ort, ohne, basis]);
  const fahrer = [...new Map([...basis.neu, ...r.neu].filter((a) => a.fahrer.id).map((a) => [a.fahrer.id, a.fahrer])).values()];
  const offen = basis.alt.length + r.neu.length > 0;
  const satz = basis.stand === "nie" && basis.versorgt ? "Alle haben an diesem Tag schon eine Fahrt." : basis.stand === "anders" && !basis.neu.length ? `Der gespeicherte Vorschlag passt nicht mehr: ${basis.versorgt ? "Alle haben schon eine Fahrt" : "Zurzeit ergibt sich keine gemeinsame Fahrt"}.`
    : basis.stand === "anders" && !basis.alt.length ? "Seit der letzten Analyse ist eine gemeinsame Fahrt möglich geworden." : basis.stand === "nie" ? "Für diesen Tag wurde noch nichts gerechnet." : basis.stand === "gleich" ? "Der gespeicherte Vorschlag passt noch." : `Der gespeicherte Vorschlag passt nicht mehr: ${basis.anders.join(" und ")} ${basis.anders.length === 1 && basis.anders[0] === "Fahrzeug" ? "hat" : "haben"} sich geändert.`;
  return (
    <div className="fa-ort" data-fahrt-ort={ort} data-stand={basis.stand}>
      <h3>{ort}</h3>
      <p><b>{satz}</b></p>
      {basis.stand === "nie" && basis.versorgt ? null : <div className="fa-zwei">
        <div data-fahrt-alt=""><b>Gespeichert</b>
          <p>{!basis.letzte.gab ? "Noch keine Analyse." : `Letzte Analyse: ${(basis.letzte.zeit && zeitDe(basis.letzte.zeit)) || "Zeit nicht gespeichert"}. Ausgelöst von: ${basis.letzte.ausloeser}.`}</p>
          {basis.letzte.gab ? <Autos l={basis.alt} leer="Kein offener Vorschlag." /> : null}</div>
        <div data-fahrt-neu=""><b>{ohne.length ? "Probe" : "Neu gerechnet"}</b>
          <p>{ohne.length ? `${zeitDe(gerechnet.zeit)}, ohne ${fahrer.filter((f) => ohne.includes(f.id)).map((f) => f.name).join(" und ") || "bisherigen Fahrer"} am Steuer.` : `${zeitDe(gerechnet.zeit)}, ${AUSLOESER[gerechnet.grund]}.`}</p>
          <Autos l={r.neu} leer="Zurzeit lässt sich keine gemeinsame Fahrt bilden." />
          {r.gruppen.map((g, i) => <p key={i}>{`Ohne Fahrer: ${g.namen.join(", ")}.`}</p>)}
          {r.einzeln.map((p, i) => <p key={i}>{`${p.name}: ${p.grund}.`}</p>)}
          {r.schonUnterwegs ? <p>{`${r.schonUnterwegs} ${r.schonUnterwegs === 1 ? "Person hat" : "Personen haben"} an diesem Tag schon eine Fahrt.`}</p> : null}</div>
      </div>}
      {fahrer.length ? <><p>Was, wenn jemand nicht fahren kann?</p>
        <div className="fa-reihe" role="group" aria-label="Wer fährt nicht?">{fahrer.map((f) => <button type="button" key={f.id} aria-pressed={ohne.includes(f.id)} data-fahrt-ohne={f.id} onClick={() => setOhne(ohne.includes(f.id) ? ohne.filter((x) => x !== f.id) : [...ohne, f.id])}>{`${f.name} fährt nicht`}</button>)}</div></> : null}
      <p data-fahrt-bestaetigt={basis.bestaetigt}>{basis.bestaetigt ? `Bestätigt: ${basis.bestaetigt} ${basis.bestaetigt === 1 ? "Fahrt" : "Fahrten"}.${offen ? " Alles andere ist nur ein Vorschlag." : ""}` : offen ? "Nichts davon ist bestätigt. Es ist nur ein Vorschlag." : "Hier ist kein Vorschlag offen."}</p>
    </div>
  );
}

export function FahrtBild({ d, heute, gerechnet, oeffnen = appOeffnen }) {
  const t = useMemo(() => fahrtTage(d, heute), [d, heute]), [wahl, setWahl] = useState(null);
  const tag = t.tage.find((x) => x.tag === wahl) || t.tage.find((x) => x.tag === t.start) || null;
  if (!tag) return <p data-fahrt-leer="">In den nächsten sieben Tagen fahren nirgends zwei Personen zur selben Baustelle.</p>;
  return <>
    <div className="fa-reihe" role="group" aria-label="Tag">{t.tage.map((x) => <button type="button" key={x.tag} aria-pressed={x.tag === tag.tag} data-fahrt-tag={x.tag} onClick={() => setWahl(x.tag)}>{tagText(x.tag)}</button>)}</div>
    {tag.orte.map((o) => <FahrtOrtKarte key={`${tag.tag}|${o}`} d={d} tag={tag.tag} ort={o} gerechnet={gerechnet} />)}
    <div className="fa-reihe"><button type="button" data-fahrt-tuer="" onClick={() => oeffnen("fahrgemeinschaft")}>In Fahrgemeinschaft speichern oder bestätigen</button></div>
  </>;
}

/** `rechte`, `lesen`, `heute`, `sd` : les portes des bancs. */
export function FahrtAnalyse({ profil = null, weeks = null, rechte = undefined, lesen = fahrtLesen, heute = "", sd = undefined }) {
  let darf = rechte; if (darf === undefined) { try { darf = ansichtenVon(profil); } catch { darf = []; } }
  const erlaubt = fahrtErlaubt(darf);
  useSyncExternalStore(appStandAbonnieren, appStandVersion, appStandVersion);
  const s = appStand(), plan = weeks || (s && s.weeks) || null, stamm = sd === undefined ? (s && s.sd) || null : sd;
  const [d, setD] = useState(null), [laeuft, setLaeuft] = useState(false);
  const holen = useCallback((grund) => Promise.resolve().then(() => lesen({ weeks: plan, sd: stamm })).catch(() => ({ fehlt: ["Fahrgemeinschaft"] })).then((x) => ({ x, gerechnet: { zeit: new Date().toISOString(), grund } })), [lesen, plan, stamm]);
  useEffect(() => {
    if (!erlaubt) return undefined;
    let da = true;
    // plan ou Stammdaten changés : l'analyse est refaite, même jour, même Baustelle
    holen("oeffnen").then((n) => { if (da) setD((alt) => (alt && alt.x.fehlt && !alt.x.fehlt.length ? { ...n, gerechnet: { ...n.gerechnet, grund: "daten" } } : n)); });
    return () => { da = false; };
  }, [erlaubt, holen]);
  if (!erlaubt) return null;   // sans droit : rien n'est lu, rien n'est montré
  return (
    <section className="pli-fahrt" aria-label="Passen die Vorschläge noch?" data-fahrt-analyse="">
      <style>{FAHRT_CSS}</style>
      <h2>Passen die Vorschläge für gemeinsame Fahrten noch?</h2>
      <p>Hier wird mit den Daten von jetzt neu gerechnet und mit dem Gespeicherten verglichen. Geändert wird dabei nichts.</p>
      {!d ? <p>Wird gerechnet …</p> : d.x.fehlt.length ? <p data-fahrt-ungelesen="">{`Nicht gelesen: ${d.x.fehlt.join(", ")}.`}</p> : <FahrtBild d={d.x} heute={heute || heuteIso()} gerechnet={d.gerechnet} />}
      {d ? <button type="button" disabled={laeuft} data-fahrt-neu-rechnen="" onClick={() => { setLaeuft(true); holen("knopf").then((n) => { setD(n); setLaeuft(false); }); }}>{laeuft ? "Wird gerechnet …" : "Jetzt neu rechnen"}</button> : null}
    </section>
  );
}
export default FahrtAnalyse;
