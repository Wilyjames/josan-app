// ============================================================
//  PLANSPIEL · WENN-EINS P3 (compte 2, 22.12.2026) — « ÜBERNEHMEN » sous chaque résultat de « Wenn? ».
//  La liste, le Ja, la relecture avant d'écrire, le résultat et « Rückgängig » sont ceux de la main commune (plan1222/hand/) ;
//  ici : quoi lui donner (wennEinsHand1222.js) et où la montrer. Les réglages qui évitent la même situation : einstellen/einfach1222.
//  Clé commune planspiel:plan_konzept_1222, chargé par import() clé AN seulement. Aucune écriture dans ce fichier.
//  La carte est montée par WennEins1222.jsx À LA PLACE du résultat : écrire change l'état de l'app, donc le résultat ; la carte,
//  elle, reste — sinon « Rückgängig » disparaîtrait juste après le Ja.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import HandUebernehmen from "./plan1222/hand/HandUebernehmen.jsx";
import { aktionenVon, reglerOrte } from "./wennEinsHand1222.js";
import { lageVon, OrtRegler } from "./einstellen/einfach1222/index.js";
import { GRUENDE, grundWort, lageVonWenn, vorschlagVon, ablehnen, praezedenz } from "./wennEinsGedaechtnis1222.js";
import { messungJetzt } from "./plan1222/hand/tagebuch.js";
import { tagebuchLesen } from "./plan1222/hand/tagebuchLesen.js";
import { tagebuchNeu } from "./plan1222/hand/HandTagebuch.jsx";

const CSS = `
.we.we .wh{display:grid;gap:.5rem;padding:.75rem;border:1px solid var(--akzent);border-radius:.875rem;background:var(--flaeche-hoch)}
.we.we .wh b{font-size:.875rem}.we.we .wh .we-haupt{justify-self:stretch;text-align:center}
.we.we .wh-gruende{display:flex;flex-wrap:wrap;gap:.5rem}.we.we .wh summary{cursor:pointer;min-height:2.75rem;display:flex;align-items:center}
.we.we .wh-hand{display:grid;gap:.5rem}.we.we .wh ul{display:grid;gap:.375rem;margin:0;padding-left:1.125rem;font-size:.8125rem;line-height:1.4;overflow-wrap:anywhere}
`;
const n1 = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;

/** AU-6.8 : ce qui a déjà été décidé de cette possibilité, et le refus avec son motif. Un refus écrit UNE ligne au Verlauf, rien d'autre. */
const verlaufPorten = async () => (await import("./plan1222/hand/porten.js")).echtePorten();
export function Gedaechtnis({ b, r, ereignisse, optionen, option, name, lesen = tagebuchLesen, porten = verlaufPorten }) {
  const lage = useMemo(() => lageVonWenn(b, ereignisse, r), [b, ereignisse, r]), titel = name || (optionen.find((o) => o.id === option) || {}).name || "Vorschlag";
  const [roh, setRoh] = useState(undefined), [auf, setAuf] = useState(false), [grund, setGrund] = useState(null), [stand, setStand] = useState("");
  useEffect(() => { let da = true; Promise.resolve().then(lesen).then((l) => { if (da) setRoh(Array.isArray(l) ? l : null); }, () => { if (da) setRoh(null); }); return () => { da = false; }; }, [lesen, stand]);
  const p = useMemo(() => praezedenz(roh, lage, option), [roh, lage, option]);
  const eintragen = async () => {
    setStand("laeuft");
    try { await ablehnen({ option, name: titel, grund, lage, optionen, messung: messungJetzt() }, await porten()); setStand("fertig"); setAuf(false); tagebuchNeu(); }
    catch (e) { console.warn("[wenn] Ablehnung", e && e.message); setStand("fehler"); }
  };
  return <div className="wh" data-wh-gedaechtnis={roh === undefined ? "liest" : roh === null ? "nicht-gelesen" : p ? "da" : "leer"}>
    <b>Schon einmal entschieden?</b>
    {roh === undefined ? <p role="status">Frühere Entscheidungen werden gelesen …</p> : roh === null ? <p>Frühere Entscheidungen: nicht gelesen.</p> : !p ? <p>In ähnlichen Fällen wurde dieser Vorschlag noch nie entschieden.</p> : <>
      <p data-wh-satz="">{p.satz}</p>
      <details><summary>Fälle von damals ({p.zeilen.length})</summary><ul>{p.zeilen.slice(0, 6).map((z) => <li key={z.id}><strong>{z.wann}, {z.wort}{z.grund ? `: ${z.grund}` : ""}.</strong> {z.vergleich} {z.sonst}</li>)}</ul></details></>}
    {stand === "fertig" ? <p role="status" data-wh-abgelehnt="">{`Abgelehnt: ${grundWort(grund)}. Das steht jetzt im Verlauf. Am Plan ändert sich nichts.`}</p>
      : !auf ? <button type="button" className="we-k" data-wh-nein="" onClick={() => setAuf(true)}>Ablehnen</button> : <>
        <p>Warum nicht? Eingetragen werden nur der Grund und diese Lage, ohne Namen. Am Plan ändert sich nichts.</p>
        <div className="wh-gruende" role="group" aria-label="Grund">{GRUENDE.map(([k, t]) => <button key={k} type="button" className="we-k" data-wh-grund-wahl={k} aria-pressed={grund === k} onClick={() => setGrund(k)}>{t}</button>)}</div>
        <div className="wh-gruende"><button type="button" className="we-haupt" data-wh-nein-ja="" disabled={!grund || stand === "laeuft"} onClick={eintragen}>{stand === "laeuft" ? "Wird eingetragen …" : "Ablehnung eintragen"}</button><button type="button" className="we-k" onClick={() => { setAuf(false); setGrund(null); }}>Doch nicht</button></div>
        {stand === "fehler" ? <p role="alert">Nicht eingetragen. Bitte noch einmal versuchen.</p> : null}</>}
  </div>;
}

/** Le bouton, avec ce qui se passera, avant de l'ouvrir. */
export function Angebot({ b, r, name = "", am, starten, ereignisse = null, optionen = [], option = null }) {
  const a = useMemo(() => aktionenVon(b, r), [b, r]);
  const merk = ereignisse && option && r && r.roh && r.zeilen.length ? { b, r, ereignisse, optionen, option, name } : null;
  if (a.grund) return <><p className="we-grund" data-wh-grund="">{a.grund}</p>{merk ? <><style>{CSS}</style><Gedaechtnis {...merk} /></> : null}</>;
  const was = [a.direkt ? `${n1(a.direkt, "Änderung", "Änderungen")} direkt in der App` : "", a.aufgaben ? n1(a.aufgaben, "Aufgabe", "Aufgaben") : ""].filter(Boolean).join(" und ");
  return (
    <><div className="wh" data-wh="">
      <style>{CSS}</style>
      <b>{name ? `${name} übernehmen` : "So übernehmen"}</b>
      <p>{`${was}.${a.direkt ? "" : " Das kann die App nicht selbst ändern, deshalb geht es als Aufgabe raus."} Du siehst erst die Liste. Ohne dein Ja passiert nichts.`}</p>
      <button type="button" className="we-haupt" data-wh-start="" onClick={() => starten({ titel: name ? `${name} übernehmen` : "Simulation übernehmen", aktionen: a.aktionen, stunden: a.stunden, am, vorschlag: merk ? vorschlagVon(option, lageVonWenn(b, ereignisse, r), optionen) : null })}>Übernehmen</button>
    </div>{merk ? <Gedaechtnis {...merk} /> : null}</>
  );
}

export function Blatt({ hand, zu, neu, porten = null }) {
  //  la main ne montre que le titre d'une tâche : son contenu se lit ici, avant le Ja
  const inhalt = hand.aktionen.filter((a) => a.werte && a.werte.beschreibung);
  return <div className="wh-hand" data-wh-hand=""><style>{CSS}</style>
    <HandUebernehmen titel={hand.titel} aktionen={hand.aktionen} simuliertAm={hand.am} erwartetStunden={hand.stunden} vorschlag={hand.vorschlag || null} onNeuRechnen={neu} onZu={zu} {...(porten ? { porten } : {})} />
    {inhalt.map((a) => <section key={a.id} className="wh" data-wh-inhalt={a.werte.besitzerRolle}><b>{`Das steht in der Aufgabe: ${a.werte.titel}`}</b><ul>{a.werte.beschreibung.split("\n").filter((t) => t.startsWith("- ")).map((t) => <li key={t}>{t.slice(2)}</li>)}</ul></section>)}</div>;
}

/** Ce qu'on règle pour que cela arrive moins ; rien à régler ici, ou catalogue pas branché : rien n'est dessiné. */
export function Regler({ ereignisse, r }) {
  const lage = typeof window !== "undefined" ? lageVon(window.PL_APP) : null, orte = reglerOrte(ereignisse, r);
  if (!lage || !orte.length) return null;
  return <div data-wh-regler={orte.join(" ")}>{orte.map((o, i) => <OrtRegler key={o} lage={lage} ort={o} titel={i ? "" : "Damit das seltener passiert"} leiste={i === orte.length - 1} />)}</div>;
}
