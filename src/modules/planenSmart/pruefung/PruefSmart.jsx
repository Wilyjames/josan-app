// S6-PLANEN (V5 §7.5) — ce que le Prüfassistent gagne sous josan:zwilling_eins_1223 : l'annonce de fin de mois, une question, un geste par cause, la mémoire des chantiers.
// Rien ne part et rien ne s'écrit sans un clic ; « Monat schließen » n'est jamais offert ici.
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
import BitteKarte from "../gemeinsam/BitteKarte.jsx";
import NachweisKarte from "./NachweisKarte.jsx";
import RelaisKnopf from "../gemeinsam/RelaisKnopf.jsx";
import { pruefAntwort, beispieleFuer, gesteFuer, relaisInhalt, vorschau, nachPerson } from "./pruefung.js";
import "./pruefung.css";

export function PruefVorschau({ monat, heute, punkte, pruefung, offen, abschluss }) {
  const v = useMemo(() => vorschau({ monat, heute, punkte, pruefung, offen, abschluss }), [monat, heute, punkte, pruefung, offen, abschluss]);
  if (!v) return null;
  return (
    <div className="psp-vorschau" data-anker="lohn-pruef-vorschau">
      <b>{tt("Vorschau")}</b>
      {v.blockiert.length ? <p className="psp-satz">{tt("Monatsende")}: {v.ende}. {tt("Noch zu klären, sonst lässt sich der Monat nicht abschließen")}: {v.blockiert.length} {tt(v.blockiert.length === 1 ? "Ursache" : "Ursachen")}.</p> : null}
      {v.unbestaetigt ? <p className="psp-satz">{v.unbestaetigt} {tt(v.unbestaetigt === 1 ? "gelaufene Schicht ist noch nicht bestätigt." : "gelaufene Schichten sind noch nicht bestätigt.")}</p> : null}
      {v.unbestaetigt === null ? <p className="psp-satz psp-leise">{tt("Die Bestätigungen sind hier nicht gelesen.")}</p> : null}
    </div>
  );
}

export function PruefFrage({ welt, onZiel = null, darf = false, stellen = undefined, nachweise = null }) {
  const [text, setText] = useState(""), [frage, setFrage] = useState("");
  const a = useMemo(() => (frage ? pruefAntwort(frage, welt) : null), [frage, welt]);
  const beispiele = useMemo(() => beispieleFuer(welt), [welt]), los = (t) => { const f = clean(t); if (!f) return; setText(f); setFrage(f); };
  return (
    <div className="psp-frage" data-anker="lohn-pruef-frage">
      <div className="psp-feld">
        <input type="text" className="pa2-satz-feld" data-anker="lohn-pruef-frage-feld" value={text} aria-label={tt("Frage zum Monat")} placeholder={tt("Frag Josan zu diesem Monat")}
          onChange={(e) => { setText(e.target.value); setFrage(""); }} onKeyDown={(e) => { if (e.key === "Enter") los(text); }} />
        <button type="button" className="pa2-btn" data-anker="lohn-pruef-frage-los" disabled={!text.trim()} onClick={() => los(text)}>{tt("Fragen")}</button>
      </div>
      {frage ? (
        <div className="psp-antwort" role="status" data-anker="lohn-pruef-antwort">
          {!a ? <p className="psp-satz">{tt("Das habe ich nicht verstanden. Unten stehen Beispiele.")}</p> : (<>
            <p className="psp-titel">{tt(a.titel)}</p>
            {a.auswahl ? <div className="psp-akt">{a.auswahl.map((x) => <button key={x} type="button" className="pa2-chip" onClick={() => los(`${frage} ${x}`)}>{x}</button>)}</div> : null}
            <Zeilen zeilen={a.zeilen} onZiel={onZiel} />
            {a.hinweis ? <p className="psp-satz psp-leise">{tt(a.hinweis)}</p> : null}
            {a.ziel && onZiel ? <button type="button" className="pa2-btn" onClick={() => onZiel(a.ziel)}>{tt(a.knopf || "Dorthin gehen")}</button> : null}
            {a.bitte ? darf ? <BitteKarte key={frage} art={a.bitte.art} personen={a.bitte.personen} {...(stellen ? { stellen } : {})} /> : <p className="psp-satz psp-leise">{tt("Anfordern kann nur, wer den Lohn bearbeiten darf.")}</p> : null}
            {a.dokument ? !darf ? <p className="psp-satz psp-leise">{tt("Nachweise vorbereiten kann nur, wer den Lohn bearbeiten darf.")}</p> : nachweise ? <NachweisKarte key={`${frage}|${welt.monat}`} port={nachweise} maIds={a.dokument.maIds} onZiel={onZiel} /> : <p className="psp-satz psp-leise">{tt("Der Lohn dieses Monats ist hier nicht vollständig gelesen. Darum gibt es noch kein Dokument.")}</p> : null}
          </>)}
        </div>) : null}
      <details className="psp-mehr"><summary>{tt("Was kann ich fragen?")}</summary><div className="psp-akt">{beispiele.map((b) => <button key={b} type="button" className="pa2-chip" onClick={() => los(b)}>{b}</button>)}</div></details>
    </div>
  );
}
function Zeilen({ zeilen, onZiel }) {
  const [alle, setAlle] = useState(false), l = alle ? zeilen : zeilen.slice(0, 8);
  if (!zeilen.length) return null;
  return (<>
    <ul className="psp-liste">{l.map((z, i) => <li key={i}>{z.ziel && onZiel ? <button type="button" className="psp-zeile" title={tt("Zur Stelle springen")} onClick={() => onZiel(z.ziel)}><span>{tt(z.text)}</span><span aria-hidden="true">›</span></button> : <span className="psp-zeile">{tt(z.text)}</span>}</li>)}</ul>
    {zeilen.length > l.length ? <button type="button" className="pa2-btn" onClick={() => setAlle(true)}>{tt("Alle zeigen")} ({zeilen.length})</button> : null}
  </>);
}

/** Sous une cause : qui et quoi (déplié), puis le geste. */
export function PruefGeste({ gruppe, zeilen, monat, profil, relais = null, darf = false, onZiel = null, stellen = undefined }) {
  const g = useMemo(() => gesteFuer(gruppe, { zeilen, profil }), [gruppe, zeilen, profil]), r = relaisInhalt(gruppe, monat);
  return (
    <div className="psp-geste" data-anker={`lohn-pruef-geste-${gruppe.key}`}>
      <details className="psp-mehr"><summary>{tt("Welche?")}</summary><Zeilen zeilen={gruppe.punkte.map((p) => ({ text: `${p.name}: ${tt(p.text)}`, ziel: p.ziel }))} onZiel={onZiel} /></details>
      {g.ansicht ? <><p className="psp-satz psp-leise">{tt(g.ansicht.text)}</p>{onZiel ? <button type="button" className="pa2-btn" onClick={() => onZiel(g.ansicht.ziel)}>{tt(g.ansicht.knopf)}</button> : null}</> : null}
      {g.satz && onZiel && darf ? <span className="psp-satz-tat"><button type="button" className="pa2-btn" data-anker="lohn-pruef-satz" onClick={() => onZiel(g.satz.ziel)}>{tt("Stundensatz eintragen")}</button><small>{g.satz.name}{g.satz.offen > 1 ? `, ${tt("danach noch")} ${g.satz.offen - 1}` : ""}</small></span> : null}
      {darf && g.bitte ? <BitteKarte art={g.bitte.art} personen={g.bitte.personen} {...(stellen ? { stellen } : {})} /> : null}
      {darf ? g.relais.map((an) => <RelaisKnopf key={an} an={an} relais={relais} frage={r.frage} fakten={r.fakten} />) : null}
    </div>
  );
}

/** Unter den offenen Punkten des Monats: die beiden Anfragen, die nur die Personen selbst beantworten können. */
export function PruefOffen({ offen, sd, darf = false, stellen = undefined }) {
  const l = useMemo(() => (offen ? [["bestaetigung", nachPerson((offen.bestaetigung || []).filter((s) => !s.abgelehnt), sd)], ["ist", nachPerson(offen.istFehlt || [], sd)]].filter(([, p]) => p.length) : []), [offen, sd]);
  if (!darf || !l.length) return null;
  return <div className="psp-geste" data-anker="lohn-pruef-offen">{l.map(([art, personen]) => <BitteKarte key={art} art={art} personen={personen} {...(stellen ? { stellen } : {})} />)}</div>;
}

export function PruefOrte({ orte }) {
  if (!orte || !orte.liste.length) return null;
  return (
    <div data-anker="lohn-pruef-orte">
      <Zeilen zeilen={orte.liste.map((x) => ({ text: `${x.name}: ${tt(x.satz)} ${tt("in")} ${x.monate.length} ${tt("von")} ${x.von} ${tt("Monaten")}. ${tt(x.lehre)}` }))} />
    </div>
  );
}
