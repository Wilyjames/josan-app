// PLANSPIEL · PLAN 1222 · ABLÄUFE — les 53 modèles : un Ablauf choisi se lit comme un trajet entre fonctions, étape par étape.
//  Abszisse = l'ordre des étapes ; une ligne = une fonction qui y participe. Les Vorgänge en cours sont posés sur leur étape.
import { useState } from "react";
import { Etikett, Reiter, Zeichen } from "../../design/Bauteile.jsx";
import { linksJe } from "../index.js";
import { tageText } from "../worte.js";
import { useAblaeufe, PSD } from "./haken.js";
import "./ablaeufe.css";
import { Hier } from "../../../einstellen/einfach1222/Hier.jsx";   // les réglages de cet Ablauf, sur place (jamais Lohn)

const gross = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const ZUSTAND_RANG = { rot: 0, orange: 1, gruen: 2 };

export function Trajekt({ modell, punkte, fristen, k }) {
  const zeilen = [...new Set(modell.schritte.map((s) => s.funktion))], n = modell.schritte.length;
  return (
    <div className="pab-fahrplan" style={{ "--spalten": n, "--zeilen": zeilen.length }}>
      <svg className="pab-linie" viewBox={`0 0 ${n} ${zeilen.length}`} preserveAspectRatio="none" aria-hidden="true">
        <polyline points={modell.schritte.map((s, i) => `${i + 0.5},${zeilen.indexOf(s.funktion) + 0.5}`).join(" ")} />
      </svg>
      {zeilen.map((f, r) => <span key={f} className="pab-funktion" style={{ gridRow: r + 1 }}><span>{modell.schritte.find((s) => s.funktion === f).funktionName}</span></span>)}
      {modell.schritte.map((s, i) => {
        const hier = punkte.filter((p) => p.modell.ablauf === modell.id && p.modell.nr === s.nr).sort((a, b) => ZUSTAND_RANG[a.zustand] - ZUSTAND_RANG[b.zustand]);
        return <span key={s.nr} className="pab-station" style={{ gridColumn: i + 2, gridRow: zeilen.indexOf(s.funktion) + 1 }}><b>{s.nr}</b>
          {hier.length ? <span className="pab-zuege">{hier.map((p) => <button key={p.id} type="button" className="pab-zug" aria-label={`${p.name}, hier`} title={p.name} onClick={() => k.waehlen(`vorgang.${p.id}`)}><Zeichen zustand={PSD[p.zustand]} /></button>)}</span> : null}</span>;
      })}
      <ol className="pab-schritte">{modell.schritte.map((s) => {
        const f = fristen.je.get(`${modell.id}#${s.nr}`);
        return (
          <li key={s.nr}>
            <h4>{s.nr}. {s.titel}</h4>
            <dl className="psd-werte">
              <dt>Zuständig</dt><dd>{s.funktionName}</dd>
              <dt>Frist</dt><dd>{s.frist == null ? "Nicht hinterlegt" : s.frist === 0 ? "Am selben Tag" : tageText(s.frist)}{f && f.gemessen != null ? `, gemessen ${tageText(f.gemessen)}` : ", noch nicht gemessen"}{f && f.anteil != null ? ` (${f.anteil} % rechtzeitig)` : ""}</dd>
              <dt>Fertig, wenn</dt><dd>{s.ende.text}</dd>
              <dt>Der Zwilling</dt><dd>{s.lohn ? "Zeigt den Schritt nur. Lohn bleibt beim Menschen." : s.aktion ? `${gross(s.aktion.text)}. Stufe ${s.niveau.wert}: ${s.niveau.text}${s.niveau.quelle === "Vorgabe" ? " (Vorgabe)" : ""}` : "Noch nicht eingestuft"}</dd>
            </dl>
            {s.schutz.length ? <p className="pab-schutz">{s.schutz.map((x) => <Etikett key={x.key}>{x.text}</Etikett>)}</p> : null}
          </li>
        );
      })}</ol>
    </div>
  );
}

export function Verbindungen({ m, modell, waehlen }) {
  const l = linksJe(m.links, modell.id), name = (id) => (m.modelle.find((x) => x.id === id) || {}).name || id;
  const knopf = (id, wenn) => <li key={id}><button type="button" className="pab-verweis" onClick={() => waehlen(id)}>{name(id)}</button>{wenn ? <small> {wenn}</small> : null}</li>;
  return (
    <div className="pab-verbindungen">
      <div><h4>Wird gestartet durch</h4>{l.startet.length || l.kommtVon.length ? <ul>{l.startet.map((x) => <li key={x.id}>{x.text}{x.wenn ? <small> {x.wenn}</small> : null}</li>)}{l.kommtVon.map((x) => knopf(x.vonAblauf, "wenn dieser Ablauf endet"))}</ul> : <p>Nur von Hand</p>}</div>
      <div><h4>Am Ende meldet er</h4>{l.meldet.length ? <ul>{l.meldet.map((x) => knopf(x.nach, x.wenn))}</ul> : <p>Kein weiterer Ablauf</p>}</div>
      <div><h4>Ergänzt die Kette</h4>{l.ergaenzt.length ? <ul>{l.ergaenzt.map((x) => <li key={x.id}>{x.text}</li>)}</ul> : <p>Keine</p>}</div>
    </div>
  );
}

function Ketten({ m }) {
  return <ul className="pab-ketten">{m.ketten.map((c) => {
    const laeuft = (m.punkte || []).filter((p) => p.kettenCode === c.code);
    return <li key={c.code}><h4>{c.name}{laeuft.length ? <small> {laeuft.length} unterwegs</small> : null}</h4>
      <ol>{c.schritte.map((s) => { const hier = laeuft.filter((p) => p.schritt.nr === s.nr); return <li key={s.code} data-hier={hier.length ? "" : undefined}>{hier.map((p) => <Zeichen key={p.id} zustand={PSD[p.zustand]} />)}<b>{s.titel}</b><small>{s.ort ? s.ort.zeileLabel : ""}</small></li>; })}</ol></li>;
  })}</ul>;
}

export default function Fahrplan({ k }) {
  const m = useAblaeufe(k), punkte = m.punkte || [];
  const erst = punkte.find((p) => p.modell.ablauf && p.zustand !== "gruen") || punkte.find((p) => p.modell.ablauf);
  const [wahl, setWahl] = useState(null), [reiter, setReiter] = useState("modelle");
  const vonAussen = k.wahl && k.wahl.startsWith("abl.") ? k.wahl.slice(4) : null;
  const id = wahl || (vonAussen && m.modelle.some((x) => x.id === vonAussen) ? vonAussen : null) || (erst ? erst.modell.ablauf : "wochenplan_bestaetigung");
  const modell = m.modelle.find((x) => x.id === id);
  const ohneSchritt = punkte.filter((p) => p.modell.ablauf === id && !modell.schritte.some((s) => s.nr === p.modell.nr));
  const auswahl = (
    <nav aria-label="Ablauf wählen">{m.orte.filter((o) => o.modelle.length).map((o) => (
            <div key={o.key}><h4>{o.label}</h4><ul>{o.modelle.map((x) => { const l = punkte.filter((p) => p.modell.ablauf === x.id); const s = l.map((p) => p.zustand).sort((a, b) => ZUSTAND_RANG[a] - ZUSTAND_RANG[b])[0];
              return <li key={x.id}><button type="button" className="pab-wahl" aria-pressed={x.id === id} onClick={() => setWahl(x.id)}><span>{x.name}</span>{s ? <span className="pab-zahl"><Zeichen zustand={PSD[s]} />{l.length}</span> : null}</button></li>; })}</ul></div>
    ))}</nav>
  );
  return (
    <section className="pab-plan">
      <Reiter name="Abläufe und Ketten" an={reiter} onWahl={setReiter} liste={[{ id: "modelle", name: `${m.modelle.length} Abläufe` }, { id: "ketten", name: `${m.ketten.length} Ketten` }]} />
      {reiter === "ketten" ? <Ketten m={m} /> : (
        <div className="pab-plan-innen">
          {k.schmal ? <details className="pab-andere" key={id}><summary>Anderen Ablauf wählen</summary>{auswahl}</details> : auswahl}
          <div className="pab-plan-blatt">
            <h3>{modell.name}</h3>
            <p className="psd-quelle">Bringt voran: {modell.ort.zeileLabel} (vorgeschlagene Zuordnung).{modell.nieGespielt ? " Lohn: nur sichtbar, wird nie durchgespielt." : ""}{modell.alarm ? " Direkter Alarm an die Geschäftsführung." : ""}</p>
            <Trajekt modell={modell} punkte={punkte} fristen={m.fristen} k={k} />
            {ohneSchritt.length ? <p className="pab-ohne">Auch unterwegs, aber keinem Schritt dieser Vorlage zugeordnet: {ohneSchritt.map((p, i) => <span key={p.id}>{i ? ", " : ""}<button type="button" className="pab-verweis" onClick={() => k.waehlen(`vorgang.${p.id}`)}>{p.name}</button></span>)}</p> : null}
            {modell.nieGespielt ? null : <Hier key={id} orte={[`abl.${id}`]} titel="Diesen Ablauf einstellen" />}
            <Verbindungen m={m} modell={modell} waehlen={setWahl} />
          </div>
        </div>
      )}
    </section>
  );
}
