// ============================================================
//  PLANSPIEL 1222 · K12 ville-modi · Platz.jsx — « Mein digitaler Zwilling » du bureau en tête de « Mein Platz » (concept 10.4).
//  Dans l'ordre : rôle, suppléance, objectif du jour, trois actions au plus (une alerte urgente n'est jamais coupée), puis ce qu'on
//  garde à l'œil. Toucher une action la montre dans la ville ; son bouton ouvre l'écran existant avec le cas. Rien ne s'écrit d'ici.
// ============================================================
import { NICHT_GELESEN, anzahlText } from "./modell.js";

const Wahl = ({ haupt, children, onClick, ...r }) => <button type="button" onClick={onClick} className={`vm-wahl${haupt ? " haupt" : ""}`} {...r}>{children}</button>;

function Aktion({ a, offen, t }) {
  return <div className={offen ? "vm-fall" : undefined} data-vm-aktion={a.key}>
    <button type="button" className="vm-zeile" aria-expanded={offen} onClick={() => t.platz(offen ? null : a)}>
      <span><b>{a.titel}</b><small>{[a.fuer ? `in Vertretung für ${a.fuer}` : null, a.was, a.frist, a.rest].filter(Boolean).join(" · ")}</small></span>
      {a.dringend ? <span className="vm-marke rot"><i aria-hidden="true">!</i>dringend</span> : null}</button>
    {offen ? <><p>Ergebnis: {a.ergebnis}</p>
      {a.gewinn ? <p data-vm-gewinn=""><b>{a.gewinn}</b></p> : null}{a.unsicher ? <p className="vm-leise">{a.unsicher}</p> : null}
      <div className="vm-reihe"><Wahl haupt data-vm-tun="" onClick={() => t.tun(a)}>{a.verb}</Wahl>{a.bau ? <Wahl onClick={() => t.innen(a.bau)}>Baustelle öffnen</Wahl> : null}{a.dienst ? <Wahl data-vm-zur-lage="" onClick={() => t.zurLage(a.dienst.id)}>Ganzer Dienst</Wahl> : null}</div></> : null}
  </div>;
}

export default function Platz({ b, z, t }) {
  if (!b) return <section className="vm" data-vm="platz" aria-label="Mein Tag"><h3>Mein Tag</h3><p className="vm-leise" role="status">wird gelesen …</p></section>;
  const v = b.vertretung;
  return <section className="vm" data-vm="platz" aria-label="Mein Tag">
    <div className="vm-kopf"><p className="vm-leise">Deine Rolle heute: {b.rolle}</p><b data-vm-satz="">{b.satz}</b><p data-vm-ziel="">{b.ziel}{b.ziele.length && b.ziele[0].stand ? ` · ${b.ziele[0].stand}` : ""}</p>
      {b.leer ? <p className="vm-leise">{b.leer}</p> : null}</div>
    {b.unvollstaendig ? <div data-vm-unvollstaendig=""><p><b>Noch nicht vollständig geprüft</b></p>{b.unvollstaendig.map((x) => <p key={x} className="vm-leise">{x}</p>)}<Wahl onClick={t.neu}>Erneut prüfen</Wahl></div> : null}
    <section data-vm-vertretung=""><h4>Heute in Vertretung</h4>
      {!v.gelesen ? <p className="vm-leise">{NICHT_GELESEN}</p> : v.da.length ? v.da.map((x) => <button key={x.key} type="button" className="vm-zeile" disabled={!x.ort} title={x.ort ? undefined : "Für diese Funktion gibt es keinen eigenen Ort in der Stadt."} onClick={() => t.oeffne(x.ort)}><span><b>{x.funktion}{x.fuer ? ` · für ${x.fuer}` : ""}</b><small>{[x.dauer, x.umfang.length ? x.umfang.join(", ") : null, x.rueckgabe].filter(Boolean).join(" · ")}</small></span></button>) : <p className="vm-leise">Du vertrittst heute niemanden.</p>}
      {v.mich ? <p className="vm-leise">Heute vertritt dich jemand: deine Aufgaben liegen auch dort.</p> : null}</section>
    {b.oben.length ? <section data-vm-aufgaben=""><h4>Meine Aufgaben heute</h4>
      {(z.liste ? [...b.oben, ...b.rest] : b.oben).map((a) => <Aktion key={a.key} a={a} offen={z.auswahl === a.key} t={t} />)}
      <div className="vm-reihe">{b.rest.length ? <Wahl aria-pressed={z.liste} data-vm-alle="" onClick={() => t.wahl({ liste: !z.liste })}>{z.liste ? "Nur das Wichtigste" : `Alle anzeigen (${b.oben.length + b.rest.length}${b.restDringend ? `, ${b.restDringend} weitere dringend` : ""})`}</Wahl> : null}
        {b.fremd ? <Wahl onClick={() => t.meinZwilling()}>{anzahlText(b.fremd, "weiterer Schritt", "weitere Schritte")} in „Mein Überblick“</Wahl> : null}</div></section> : null}
    {b.blick.length ? <section data-vm-blick=""><h4>Im Blick behalten · {b.blick.length}</h4><p className="vm-leise">Hier handelt jemand anderes.</p>
      {(z.liste ? b.blick : b.blick.slice(0, 3)).map((x) => <div key={x.key} className="vm-zeile"><span><b>{x.baustelle}</b><small>{[x.tag, x.was].filter(Boolean).join(" · ")}</small></span><span className="vm-marke">{x.wer}</span></div>)}
      {!z.liste && b.blick.length > 3 && !b.rest.length ? <Wahl onClick={() => t.wahl({ liste: true })}>Alle anzeigen ({b.blick.length})</Wahl> : null}</section> : null}
  </section>;
}
