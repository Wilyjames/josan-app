// INFO-STANDARD (23.12.2026) — la ligne riche, UNE pour toute l'app. Affichage seul : elle ne lit, ne compte et n'écrit rien (règles : info.js).
//   <InfoListe punkte={[…]} oeffnen={(ziel, punkt) => …} gut="61 von 75 Schichten sind sicher." leer="…" />     ou une seule : <ul className="iz"><InfoZeile punkt={p} oeffnen={…} /></ul>
// La ligne porte Was, seit/bis et la Folge ; ouverte, elle porte les autres réponses, le geste, et la liste exacte derrière le nombre.
import { useId, useState } from "react";
import { tt } from "../../../i18n.js";
import { antworten, gruppieren, ordnen, suchen, VIELE } from "./info.js";
import "./info.css";

/** Les réponses seules, pour une carte qui a déjà son titre et son bouton. `ohne` : ce que la carte montre déjà ; `nur` : des réponses déjà choisies. */
export function InfoAntworten({ punkt: p, oeffnen = null, ohne = [], nur = null, ...rest }) {
  return <dl className="iz-antworten" {...rest}>{(nur || antworten(p).antworten).filter((x) => !ohne.includes(x.k)).map((x) => <div key={x.k}><dt>{tt(x.frage)}</dt><dd data-fehlt={x.da ? undefined : ""}>{tt(x.text)}{x.ergaenzen && x.ergaenzen.ziel && oeffnen ? <button type="button" className="iz-link" onClick={() => oeffnen(x.ergaenzen.ziel, p)}>{tt(x.ergaenzen.text || "Eintragen")}</button> : null}</dd></div>)}</dl>;
}

export function InfoZeile({ punkt: p, oeffnen = null, offen: start = false }) {
  const [offen, setOffen] = useState(start), id = useId(), a = antworten(p), tun = p.tun || {}, liste = Array.isArray(p.eintraege) ? p.eintraege.filter(Boolean) : null, geht = (ziel) => !!(ziel && oeffnen);
  return (
    <li className="iz-zeile" data-gruppe={p.gruppe || "spaeter"} data-info={p.id}>
      <button type="button" className="iz-kopf" aria-expanded={offen} aria-controls={offen ? id : undefined} onClick={() => setOffen((x) => !x)}>
        <span className="iz-text"><strong>{tt(a.was)}</strong><span className="iz-zeit">{tt(a.kurz)}</span><span className="iz-folge" data-fehlt={a.folgeDa ? undefined : ""}>{a.folgeDa ? <b>{tt("Sonst:")}</b> : null} {tt(a.folge)}</span></span>
        {p.anzahl != null ? <span className="iz-zahl"><b>{p.anzahl.toLocaleString("de-DE")}</b>{p.einheit ? <small>{tt(p.einheit)}</small> : null}</span> : null}
        <span className="iz-pfeil" aria-hidden="true" />
      </button>
      {offen ? <div className="iz-mehr" id={id}>
        <InfoAntworten punkt={p} oeffnen={oeffnen} />
        {tun.text && geht(tun.ziel) ? <button type="button" className="iz-tun" onClick={() => oeffnen(tun.ziel, p)}>{tt(tun.text)}</button> : null}
        {liste && liste.length ? <ul className="iz-eintraege" aria-label={tt("Dazu gehören")}>{liste.map((e, i) => <li key={e.id || i}>{geht(e.ziel) ? <button type="button" className="iz-link" onClick={() => oeffnen(e.ziel, p)}>{tt(e.text)}</button> : tt(e.text)}</li>)}</ul> : null}
      </div> : null}
    </li>
  );
}

/** Toute la liste : ordonnée, en groupes comptés et avec recherche dès qu'elle est longue. `punkte` null = pas lu (jamais « nichts offen »). */
export function InfoListe({ punkte, oeffnen = null, gut = "", leer = "Hier liegt gerade nichts.", ungelesen = "Nicht gelesen.", ...rest }) {
  const [wort, setWort] = useState(""), alle = punkte || [], viele = alle.length > VIELE, da = viele ? suchen(alle, wort) : alle, reihe = (l) => <ul className="iz">{l.map((p) => <InfoZeile key={p.id} punkt={p} oeffnen={oeffnen} />)}</ul>;
  return (
    <section className="iz-rahmen" {...rest}>
      {punkte == null ? <p className="iz-satz" role="status">{tt(ungelesen)}</p> : !alle.length ? <p className="iz-satz">{tt(leer)}</p> : null}
      {viele ? <label className="iz-suche"><span>{tt("Suchen")}</span><input type="search" className="inp" value={wort} onChange={(e) => setWort(e.target.value)} />{wort.trim() ? <small role="status">{da.length} {tt("von")} {alle.length}</small> : null}</label> : null}
      {!viele ? (alle.length ? reihe(ordnen(alle)) : null) : gruppieren(da).map((g) => <section key={g.k} className="iz-gruppe" data-gruppe={g.k}><h4>{tt(g.titel)} <small>{g.punkte.length}</small></h4>{reihe(g.punkte)}</section>)}
      {gut ? <p className="iz-satz" data-gut="">{tt(gut)}</p> : null}
    </section>
  );
}
