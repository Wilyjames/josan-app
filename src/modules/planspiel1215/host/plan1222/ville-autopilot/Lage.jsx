// PLANSPIEL 1222 · K7 — l'état de l'autopilote : peut-il continuer (wache.js), ce qu'il fait en ce moment (gerade.js), les quatre
// nombres (zahlen.js). Aucun mouvement ; un geste n'écrit qu'au clic, par la porte existante, Geschäftsführung seule.
import { useState } from "react";
import { tt } from "../../../../../i18n.js";
import { linkAdresse } from "../../../../../lib/navigation/adresse.js";

const ZEIGE = 6, SELBST = linkAdresse("/mein_zwilling");
export function Wache({ m, laeuft, onNeu, onStopp, onStart, onWeiter }) {
  const stoppen = (b) => (b && m.darf && !m.gestoppt.some((x) => x.bereich === b));
  return <section className="va-wache" data-gut={m.gut ? "" : undefined} aria-label={tt("Darf er weitermachen?")}>
    <h4>{tt("Darf er weitermachen?")}</h4>
    {m.gut ? <p>{tt("Ja. Der Motor läuft, kein Bereich ist angehalten, und kein Schritt ist mehrmals hintereinander gescheitert.")}</p> : null}
    {m.gestoppt.map((x) => <div key={x.bereich} className="vw-karte" data-art="gestoppt" data-bereich={x.bereich}><b>{`${x.name}: ${tt("angehalten")}`}</b><p>{tt("Er schlägt hier nur noch vor und macht nichts mehr selbst. Was schon gesendet ist, bleibt sichtbar. Fällige Schritte macht ihr selbst.")}</p>
      <p className="vw-gesten"><a className="va-knopf" href={SELBST}>{tt("Selbst weitermachen")}</a>{m.darf ? <button type="button" className="va-knopf" data-geste="autopilot-start" disabled={laeuft} onClick={() => onStart(x)}>{tt("Wieder starten, wie für alle Bereiche")}</button> : <small>{tt("Wieder starten kann nur die Geschäftsführung.")}</small>}</p></div>)}
    {m.karten.map((k) => <div key={k.id} className="vw-karte" data-art={k.art}><b>{k.titel}</b><p>{k.was}</p><p>{k.folge}</p><p>{k.tun}</p>
      <p className="vw-gesten">{k.neu ? <button type="button" className="va-knopf" onClick={onNeu}>{tt("Neu lesen")}</button> : <a className="va-knopf" href={SELBST}>{tt("Selbst weitermachen")}</a>}
        {k.weiter ? k.weiter.darf ? <button type="button" className="va-knopf" data-geste="autopilot-weiter" disabled={laeuft || m.alt} title={m.alt ? tt("Diese Zahlen sind alt. Erst „Neu lesen“ antippen.") : undefined} onClick={() => onWeiter(k.weiter)}>{tt("Wieder selbst machen lassen")}</button> : <small>{tt("Das kann nur die Geschäftsführung.")}</small> : null}
        {stoppen(k.bereich) ? <button type="button" className="va-knopf" data-geste="autopilot-stopp" disabled={laeuft || m.alt} title={m.alt ? tt("Diese Zahlen sind alt. Erst „Neu lesen“ antippen.") : undefined} onClick={() => onStopp(k.bereich)}>{tt("Bereich anhalten")}</button> : k.bereich && !m.darf ? <small>{tt("Anhalten kann nur die Geschäftsführung.")}</small> : null}</p></div>)}
    {!m.gut && !m.karten.length && !m.gestoppt.length ? <p>{tt("Das ist hier nicht vollständig zu beurteilen.")}</p> : null}
    {m.unklar.length ? <p className="va-leise">{`${tt("Nicht gelesen")}: ${m.unklar.join(", ")}.`}</p> : null}
  </section>;
}

export function Gerade({ m }) {
  const [alle, setAlle] = useState(false), n = m.gleich.length + m.nachweis.length;
  const g = alle ? m.gleich : m.gleich.slice(0, ZEIGE), w = alle ? m.nachweis : m.nachweis.slice(0, ZEIGE);
  return <section className="va-gerade" aria-label={tt("Der Zwilling macht gerade")}>
    <h4>{tt("Der Zwilling macht gerade")}</h4>
    {!m.gelesen || (m.teil && !n) ? <p className="va-leise">{tt("Nicht gelesen.")}</p> : !n ? <p className="va-leise">{tt("Nichts läuft, und kein Nachweis steht aus.")}</p> : null}
    {g.length ? <><h5>{`${tt("Startet bald")} (${m.gleich.length})`}</h5><ul>{g.map((x) => <li key={x.id}><b>{x.name}</b><span>{x.was}</span><span>{x.text}</span></li>)}</ul></> : null}
    {w.length ? <><h5>{`${tt("Wartet auf den Nachweis")} (${m.nachweis.length})`}</h5><ul>{w.map((x) => <li key={x.id} data-nachweis=""><b>{[x.name, x.schritt].filter(Boolean).join(", ")}</b><span>{`${tt("Nachweis von")}: ${x.von}${x.frist ? `, ${tt("Frist")} ${x.frist}` : ""}`}</span><span>{`${tt("Nächste Erinnerung")}: ${x.erinnerung}`}</span></li>)}</ul></> : null}
    {!alle && (m.gleich.length > ZEIGE || m.nachweis.length > ZEIGE) ? <button type="button" className="va-knopf" onClick={() => setAlle(true)}>{`${tt("Alle zeigen")} (${n})`}</button> : null}
    {m.teil && n ? <p className="va-leise">{tt("Nur zum Teil gelesen: Es kann mehr sein.")}</p> : null}
  </section>;
}

export function Zahlen({ m }) {
  const [auf, setAuf] = useState(null), [bis, setBis] = useState(12), z = m.zahlen.find((x) => x.k === auf);
  return <section className="va-zahlen" aria-label={tt("Automatisch erledigt")}>
    <h4>{`${tt("Automatisch erledigt")}, ${m.tage} ${tt("Tage")}`}</h4>
    <div className="vz-reihe">{m.zahlen.map((x) => <button key={x.k} type="button" data-zahl={x.k} aria-expanded={auf === x.k} onClick={() => { setAuf(auf === x.k ? null : x.k); setBis(12); }}><strong>{x.anzahl == null ? tt("nicht gelesen") : m.teil ? `${tt("mind.")} ${x.anzahl}` : x.anzahl}</strong><span>{tt(x.name)}</span></button>)}</div>
    <p className="va-leise">{tt("Das sind Aktionen, keine Stunden. Eine Aktion bestätigt keine Arbeitszeit.")}</p>
    {z ? <div className="vz-offen" data-offen={z.k}><h5>{tt(z.name)}</h5><p>{`${tt("Regel")}: ${z.regel}`}</p>
      {z.liste.length ? <ul>{z.liste.slice(0, bis).map((x) => <li key={x.id}><b>{x.name}</b><span>{x.was}</span><span>{x.wann}</span><span>{x.stand}</span></li>)}</ul> : <p>{z.anzahl == null ? tt("Nicht gelesen.") : tt(z.leer)}</p>}
      {z.liste.length > bis ? <button type="button" className="va-knopf" onClick={() => setBis(bis + 12)}>{`${tt("Weitere zeigen")} (${z.liste.length - bis})`}</button> : null}
      <p>{`${tt("Ausnahmen")}: ${m.ausnahmen.join(" ")}`}</p></div> : null}
  </section>;
}
