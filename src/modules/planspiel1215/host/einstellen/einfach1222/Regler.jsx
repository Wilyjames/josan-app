// ============================================================
//  EINSTELLEN EINFACH 1222 — un réglage, une phrase, son effet. Et la barre « Übernehmen » / « Rückgängig ».
//  Le même composant partout : fiches, intérieurs, Abläufe, « Wenn? », page de l'entreprise. Aucun <select>, aucun mot technique.
// ============================================================
import { useId, useState } from "react";
import { Knopf, Zustand } from "../../plan1222/design/Bauteile.jsx";
import { gleich, schritt, wertText, GRUND_MAX } from "./lage.js";
import { useLage } from "./useLage.js";
import { stufenBeispiel } from "./stufen.js";
import { herkunftText } from "./herkunft.js";
import { NurFuer } from "./NurFuer.jsx";

function Zahl({ r, wert, waehlen, laeuft }) {
  const g = r.grenzen, runter = typeof wert === "number" && g.min != null && wert <= g.min, hoch = typeof wert === "number" && g.max != null && wert >= g.max;
  return (
    <div className="e22-zahl" role="group" aria-label={r.name}>
      <button type="button" className="e22-pm" aria-label="weniger" disabled={laeuft || runter} onClick={() => waehlen(schritt(r, wert, -1))}>−</button>
      <output className="e22-wert" aria-live="polite">{wertText(r, wert)}</output>
      <button type="button" className="e22-pm" aria-label="mehr" disabled={laeuft || hoch} onClick={() => waehlen(schritt(r, wert, 1))}>+</button>
    </div>
  );
}

/** « von … bis … » : deux nombres, le premier toujours plus petit. */
function Spanne({ r, wert, waehlen, laeuft }) {
  const g = r.grenzen, w = wert && wert.min != null ? wert : null, st = g.schritt || 1;
  if (!w) return <Knopf gesperrt={laeuft ? "Wird gespeichert" : ""} onClick={() => waehlen({ min: g.min, max: g.max })}>Grenzen setzen</Knopf>;
  const teil = (k, name, unten, oben) => (
    <div className="e22-zahl" role="group" aria-label={`${r.name}: ${name}`}>
      <button type="button" className="e22-pm" aria-label={`${name} weniger`} disabled={laeuft || w[k] - st < unten} onClick={() => waehlen({ ...w, [k]: w[k] - st })}>−</button>
      <output className="e22-wert" aria-live="polite">{name} {w[k]} {g.einheitText}</output>
      <button type="button" className="e22-pm" aria-label={`${name} mehr`} disabled={laeuft || w[k] + st > oben} onClick={() => waehlen({ ...w, [k]: w[k] + st })}>+</button>
    </div>
  );
  return <>{teil("min", "von", g.min, w.max - st)}{teil("max", "bis", w.min + st, g.max)}</>;
}

/** Un choix : fermé, il montre la valeur ; ouvert, des phrases à cocher (au plus 5, le reste derrière « Alle zeigen »). */
function Wahl({ r, wert, waehlen, laeuft, einspruch = null }) {
  const [offen, setOffen] = useState(false), [alle, setAlle] = useState(false), name = useId();
  const frei = (r.grenzen.optionen || []).filter((o) => !o.gesperrt);
  if (!offen) return <button type="button" className="e22-wahl" aria-expanded="false" disabled={laeuft} onClick={() => setOffen(true)}><span>{wertText(r, wert)}</span><b>ändern</b></button>;
  const vorn = frei.filter((o) => gleich(o.wert, wert) || (r.empfohlen && gleich(o.wert, r.empfohlen.wert)));
  const kurz = frei.length <= 6 || alle ? frei : [...vorn, ...frei.filter((o) => !vorn.includes(o))].slice(0, 5);
  return (
    <fieldset className="e22-liste" disabled={laeuft}>
      <legend className="e22-nur-vorlesen">{r.name}</legend>
      {kurz.map((o) => (
        <label key={JSON.stringify(o.wert)} className="e22-option">
          <input type="radio" name={name} checked={gleich(o.wert, wert)} onChange={() => { waehlen(o.wert); setOffen(false); }} />
          <span>{o.text}{r.empfohlen && gleich(o.wert, r.empfohlen.wert) ? <small> · Vorschlag des Zwillings</small> : null}{r.form === "stufe" && typeof o.wert === "number" ? <small className="e22-beispiel">{stufenBeispiel(o.wert, einspruch)}</small> : null}</span>
        </label>
      ))}
      {kurz.length < frei.length ? <Knopf art="still" onClick={() => setAlle(true)}>Alle {frei.length} zeigen</Knopf> : null}
    </fieldset>
  );
}

function Mehrere({ r, wert, waehlen, laeuft }) {
  const da = Array.isArray(wert) ? wert : [];
  return (
    <fieldset className="e22-liste" disabled={laeuft}>
      <legend className="e22-nur-vorlesen">{r.name}</legend>
      {(r.grenzen.optionen || []).filter((o) => !o.gesperrt).map((o) => (
        <label key={JSON.stringify(o.wert)} className="e22-option"><input type="checkbox" checked={da.some((x) => gleich(x, o.wert))} onChange={(e) => waehlen(e.target.checked ? [...da, o.wert] : da.filter((x) => !gleich(x, o.wert)))} /><span>{o.text}</span></label>
      ))}
    </fieldset>
  );
}

const ART = { gemessen: "Gemessen", geschaetzt: "Geschätzt", gerechnet: "Gerechnet" };
export function Wirkung({ w, quelle = true }) {
  if (!w) return <p className="e22-wirkung" role="status">Wirkung wird gerechnet …</p>;
  return (
    <div className="e22-wirkung" data-e22-berechenbar={w.berechenbar ? "" : undefined} role="status">
      {(w.proben || []).some((p) => p.text === w.satz) ? null : <p>{w.satz}{!w.berechenbar && w.grund ? <span>: {w.grund}</span> : null}</p>}
      {(w.proben || []).length ? <dl className="e22-proben">{w.proben.map((p) => <div key={p.zeit} data-e22-probe={p.zeit} data-e22-gemessen={p.gemessen ? "" : undefined}><dt>{p.name}</dt><dd>{p.text}</dd></div>)}</dl> : null}
      {(w.saetze || []).filter((t) => t !== w.satz).slice(0, 4).map((t, i) => <p key={`s${i}`} className="e22-neben">{t}</p>)}
      {(w.andere || []).slice(0, 2).map((a, i) => <p key={i} className="e22-neben">{String(a.text).startsWith("Das ") ? "" : "Auch betroffen: "}{a.text}</p>)}
      {quelle && w.stunden && w.stunden.quelle ? <p className="e22-neben">{ART[w.stunden.art] || "Gerechnet"} · {w.stunden.quelle}</p> : null}
      {w.proben && w.gilt ? <p className="e22-neben" data-e22-gilt="">{w.gilt}</p> : null}
    </div>
  );
}

/** Un réglage. `lage` : la réserve commune ; `knapp` : seulement la main (le nom et l'effet sont déjà dits autour). */
export function ReglerZeile({ lage, regler, knapp = false }) {
  const [weite, setWeite] = useState(null), reichweite = regler.reichweite || null;   // une Frist : cette Baustelle, tout le client, ou l'entreprise
  const r = (weite && lage.nach(weite)) || regler;
  const Z = useLage(lage), neu = Object.prototype.hasOwnProperty.call(Z.entwurf, r.id), wert = neu ? Z.entwurf[r.id] : r.heute.wert;
  const waehlen = (v) => lage.waehlen(r, v), grundId = useId();
  const zu = r.fest ? r.fest.satz : r.darf.ja ? "" : r.darf.warum;
  const Form = r.form === "zahl" ? Zahl : r.form === "spanne" ? Spanne : r.form === "personen" || r.form === "profile" ? Mehrere : Wahl;
  return (
    <li className="e22-regler" data-e22-regler={regler.id} data-e22-neu={neu ? "" : undefined}>
      {knapp ? null : <h4>{r.name}</h4>}
      <p className="e22-satz">{r.satz}</p>
      {reichweite ? <div className="e22-weite" role="group" aria-label="Wofür gilt das?">{reichweite.map((x) => <button key={x.id} type="button" aria-pressed={r.id === x.id} disabled={Z.laeuft} onClick={() => setWeite(x.id)}>{x.text}</button>)}</div> : null}
      {zu ? <p className="e22-fest"><b>{r.heute.text}</b><span>{zu}</span></p> : <Form r={r} wert={wert} waehlen={waehlen} laeuft={Z.laeuft} einspruch={r.form === "stufe" ? lage.nach("netz.einspruch_stunden")?.heute.wert ?? null : undefined} />}
      {herkunftText(r) ? <p className="e22-neben" data-e22-herkunft="">{herkunftText(r)}</p> : null}
      {knapp ? null : neu ? <p className="e22-neben">Heute: {r.heute.text}. <button type="button" className="e22-link" disabled={Z.laeuft} onClick={() => lage.verwerfen([r.id])}>So lassen</button></p>
        : !zu && r.empfohlen && !gleich(r.empfohlen.wert, r.heute.wert) ? (
          <div className="e22-vorschlag"><p><b>Der Zwilling schlägt vor: {r.empfohlen.text}.</b> {r.empfohlen.warum}</p><Knopf data-e22-vorschlag onClick={() => waehlen(r.empfohlen.wert)}>Vorschlag nehmen</Knopf></div>
        ) : null}
      {neu && !knapp ? <Wirkung w={Z.wirkung[r.id]} /> : null}
      {!knapp && ((r.auskunft || []).length || (r.regeln || []).length) ? (
        <details className="e22-alle e22-woher"><summary>Woher kommt der Wert?</summary>
          {(r.auskunft || []).map((t, i) => <p key={i} className="e22-neben">{t}</p>)}
          {(r.regeln || []).length ? <><p className="e22-neben"><b>Wann schlägt der Zwilling ein neues Ziel vor?</b></p><ul className="e22-regeln">{r.regeln.map((x) => <li key={x.id} data-e22-ok={x.ok ? "ja" : "nein"}><span className="e22-nur-vorlesen">{x.ok ? "Erfüllt: " : "Nicht erfüllt: "}</span>{x.text}</li>)}</ul></> : null}
        </details>) : null}
      {neu && r.grundNoetig ? <label className="e22-grund" htmlFor={grundId}>Grund<input id={grundId} type="text" autoComplete="off" maxLength={GRUND_MAX} value={Z.grund[r.id] ?? r.grundVorschlag ?? ""} onChange={(e) => lage.grundSetzen(r.id, e.target.value)} /></label> : null}
      {knapp && r.frist?.portee !== "firma" ? null : <NurFuer lage={lage} regler={r} Zeile={ReglerZeile} />}
      {Z.fehler[r.id] ? <p className="e22-fehler" role="alert">{Z.fehler[r.id]}</p> : null}
    </li>
  );
}

/** Une seule barre par panneau : ce qui va changer, « Übernehmen » ; après : ce qui a changé, « Rückgängig ». */
export function Leiste({ lage, zusammen = null }) {
  const Z = useLage(lage), ids = Object.keys(Z.entwurf).filter((id) => lage.nach(id));
  if (ids.length) {
    const eins = ids.length === 1 ? lage.nach(ids[0]) : null;
    return (
      <div className="e22-leiste" data-e22-leiste="neu">
        <p>{eins ? <><b>{eins.name}</b><br />{eins.heute.text} → {wertText(eins, Z.entwurf[eins.id])}</> : <b>{ids.length} Änderungen</b>}{zusammen ? <><br />{zusammen}</> : null}</p>
        <div><Knopf art="haupt" data-e22-uebernehmen gesperrt={Z.laeuft ? "Wird gespeichert" : ""} onClick={() => lage.uebernehmen(ids)}>{Z.laeuft ? "Wird gespeichert …" : "Übernehmen"}</Knopf><Knopf art="still" gesperrt={Z.laeuft ? "Wird gespeichert" : ""} onClick={() => lage.verwerfen()}>Verwerfen</Knopf></div>
      </div>
    );
  }
  if (Z.letzte) {
    const geht = Z.letzte.filter((x) => x.beleg && (!x.zurueck || x.zurueck.moeglich));
    return (
      <div className="e22-leiste" data-e22-leiste="fertig" role="status">
        <div className="e22-getan"><Zustand zustand="ok" wort={Z.letzte.length === 1 ? "Übernommen" : `${Z.letzte.length} Änderungen übernommen`} />{Z.letzte.length === 1 ? <p>{Z.letzte[0].name}: {Z.letzte[0].vorher} → {Z.letzte[0].nachher}</p> : null}{Z.meldung ? <p className="e22-fehler">{Z.meldung.text}</p> : null}</div>
        {geht.length ? <Knopf data-e22-zurueck gesperrt={Z.laeuft ? "Wird zurückgenommen" : ""} onClick={() => lage.zurueck(geht)}>Rückgängig</Knopf> : null}
      </div>
    );
  }
  return Z.meldung ? <div className="e22-leiste" role="status"><p>{Z.meldung.text}</p></div> : null;
}
