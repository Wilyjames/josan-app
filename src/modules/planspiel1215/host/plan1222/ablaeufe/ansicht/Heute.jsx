// PLANSPIEL · PLAN 1222 · ABLÄUFE — tous les Abläufe d'aujourd'hui, par métier ; un choix se lit comme un trajet entre profils.
import { useState } from "react";
import { katalogHeute, suchen } from "../katalog700.js";
import { Bahnen } from "./Bahnen.jsx";
import { Zeichen } from "../../design/Bauteile.jsx";
import { PSD } from "./haken.js";
import { Hier } from "../../../einstellen/einfach1222/Hier.jsx";   // les délais que porte l'ancien modèle repris (jamais Lohn)

const RANG = { rot: 0, orange: 1, gruen: 2 };
const zuVon = (punkte, id) => punkte.filter((p) => p.heute && p.heute.id === id);
const zustandVon = (l) => l.map((p) => p.zustand).sort((a, b) => RANG[a] - RANG[b])[0];
const Marke = ({ l }) => <span className="pab-zahl" title="unterwegs"><Zeichen zustand={PSD[zustandVon(l)]} />{l.length}</span>;

export default function Heute({ m, k, wahlVon }) {
  const K = katalogHeute(), punkte = m.punkte || [];
  const [bereich, setBereich] = useState(null), [wort, setWort] = useState(""), [id, setId] = useState(null);
  const a = id ? K.je.get(id) : null, treffer = suchen(wort), B = bereich && K.bereiche.find((x) => x.id === bereich);
  const knopf = (x) => { const l = zuVon(punkte, x.id); return <li key={x.id}><button type="button" className="pab-wahl" onClick={() => setId(x.id)}><span>{x.name}</span>{l.length ? <Marke l={l} /> : null}</button></li>; };
  if (a) {
    const l = zuVon(punkte, a.id), ohne = l.filter((p) => p.heute.nr == null), verweis = (x) => K.je.has(x) && <li key={x}><button type="button" className="pab-verweis" onClick={() => setId(x)}>{K.je.get(x).name}</button></li>;
    return <div className="pab-heute">
      <button type="button" className="pab-verweis" onClick={() => setId(null)}>Zurück zu {treffer ? "den Treffern" : a.bereichName}</button>
      <h3>{a.name}</h3>
      {a.lohn ? <p>Lohn bleibt beim Menschen. Der Zwilling zeigt hier nur den Namen.</p> : <>
        <Bahnen schritte={a.schritte} hier={(s) => l.filter((p) => p.heute.nr === s.nr)} k={k} />
        <ol className="pab-kurz">{a.schritte.map((s) => <li key={s.nr}><b>{s.nr}. {s.titel}</b><span>{s.funktionName}{s.schirm ? `, ${s.schirm}` : ""}</span></li>)}</ol></>}
      {a.lohn ? null : <Hier key={a.id} orte={[a.id, ...a.frueher].map((x) => `abl.${x}`)} titel="Diesen Ablauf einstellen" />}
      {ohne.length ? <p className="pab-ohne">Auch unterwegs, Schritt nicht zuordenbar: {ohne.map((p) => <button key={p.id} type="button" className="pab-verweis" onClick={() => k.waehlen(`vorgang.${p.id}`)}>{p.name}</button>)}</p> : null}
      <div className="pab-verbindungen">
        <div><h4>Kommt von</h4>{a.kommtVon.length ? <ul>{a.kommtVon.map(verweis)}</ul> : <p>Startet für sich</p>}</div>
        <div><h4>Danach</h4>{a.folgt.length ? <ul>{a.folgt.map(verweis)}</ul> : <p>Kein weiterer Ablauf</p>}</div>
        {a.frueher.length && !a.lohn ? <div><h4>Vorlage mit Frist und Ende</h4><ul>{a.frueher.map((x) => { const v = m.modelle.find((y) => y.id === x); return v ? <li key={x}><button type="button" className="pab-verweis" onClick={() => wahlVon(x)}>{v.name}</button></li> : null; })}</ul></div> : null}
      </div>
    </div>;
  }
  return <div className="pab-heute">
    <input className="pab-suche" type="search" value={wort} onChange={(e) => setWort(e.target.value)} placeholder="Ablauf suchen" aria-label="Ablauf suchen" />
    {treffer ? <><p>{treffer.anzahl === 1 ? "1 Treffer" : `${treffer.anzahl} Treffer`}{treffer.anzahl > treffer.liste.length ? `, die ersten ${treffer.liste.length}` : ""}</p><ul>{treffer.liste.map(knopf)}</ul></>
      : B ? <><button type="button" className="pab-verweis" onClick={() => setBereich(null)}>Alle Bereiche</button><h3>{B.name}</h3><ul>{B.ablaeufe.map(knopf)}</ul></>
        : <ul>{K.bereiche.map((x) => { const l = punkte.filter((p) => p.heute && K.je.get(p.heute.id).bereich === x.id); return <li key={x.id}><button type="button" className="pab-wahl" onClick={() => setBereich(x.id)}><span>{x.name}<small> {x.ablaeufe.length} Abläufe</small></span>{l.length ? <Marke l={l} /> : null}</button></li>; })}</ul>}
  </div>;
}
