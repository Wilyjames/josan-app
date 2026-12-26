// ============================================================
//  EINSTELLUNGEN DES ZWILLINGS (Chef, 25.12.2026 : « le réglage du Zwilling doit être optimisé … tout doit être interconnecté, pas de
//  Lücke, tous les paramètres bien réglés »). Un seul écran, par sujet : le nom, la valeur avec son unité, d'où elle vient, son effet.
//  Tout est ouvert : aucune ligne à déplier pour voir ou changer une valeur. Rien n'est écrit avant « Übernehmen ».
// ============================================================
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { verlaufAkteur } from "../../../lib/akteurKarte.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { zuSchirm } from "../../suche/ziel.js";
import { standardSpeichern, useStandardwerte } from "../../standardwerte/repository.js";
import { zwillingEchtzeit } from "../../zwillingZustand/echtzeit.js";
import { gleich, schritt, wertText, GRUND_MAX } from "../../planspiel1215/host/einstellen/einfach1222/lage.js";
import { useLage } from "../../planspiel1215/host/einstellen/einfach1222/useLage.js";
import { ANSICHTEN, LOHN, TEILE, THEMEN, filtern, standardText, standardVon, wirktText, zahlLesen, zeilenBauen } from "./themen1225.js";
import { EINGESTELLT, quelleBauen, wertRegler } from "./laden1225.js"; import { gemessenText, spurText } from "./gemessen1225.js"; import { einstellungAbonnieren } from "../leitstand/einstellungSofort1225.js";
import QuerWirkung from "../../planspiel1215/host/plan1222/regler/QuerWirkung.jsx";
import "./einstellungen1225.css";

const zahlText = (w) => (typeof w === "number" ? String(w).replace(".", ",") : "");
export const AUFGABEN_VORN = 8, SCHUB = 40;

/** « − 72 + Stunden » : taper le nombre ou avancer d'un pas ; hors des bornes, la phrase le dit et rien n'est pris. */
function Zahl({ r, wert, waehlen, laeuft, name = r.name }) {
  const g = r.grenzen, [text, setText] = useState(null), falsch = text != null && text.trim() !== "" && zahlLesen(r, text) == null, id = useId();
  const nimm = (t) => { setText(t); const n = zahlLesen(r, t); if (n != null) waehlen(n); };
  return (
    <div className="ez-zahl-huelle">
      <div className="ez-zahl" role="group" aria-label={tt(name)}>
        <button type="button" aria-label={tt("weniger")} disabled={laeuft || (typeof wert === "number" && g.min != null && wert <= g.min)} onClick={() => { setText(null); waehlen(schritt(r, wert, -1)); }}>−</button>
        <input inputMode="decimal" autoComplete="off" value={text ?? zahlText(wert)} placeholder="–" aria-label={`${tt(name)}${g.einheitText ? ` (${tt(g.einheitText)})` : ""}`} aria-invalid={falsch || undefined} aria-describedby={falsch ? id : undefined} disabled={laeuft}
          onChange={(e) => nimm(e.target.value)} onBlur={() => { if (!falsch) setText(null); }} />
        <button type="button" aria-label={tt("mehr")} disabled={laeuft || (typeof wert === "number" && g.max != null && wert >= g.max)} onClick={() => { setText(null); waehlen(schritt(r, wert, 1)); }}>+</button>
        <span className="ez-einheit">{tt(g.einheitText || "")}</span>
      </div>
      {falsch ? <p className="ez-falsch" id={id} role="alert">{tt("Bitte eine Zahl von")} {zahlText(g.min)} {tt("bis")} {zahlText(g.max)} {tt("eingeben.")}</p> : null}
    </div>
  );
}
function Spanne({ r, wert, waehlen, laeuft }) {
  const g = r.grenzen, st = g.schritt || 1;
  if (!wert || wert.min == null) return <button type="button" className="ez-knopf" disabled={laeuft} onClick={() => waehlen({ min: g.min, max: g.max })}>{tt("Grenzen setzen")}</button>;
  const teil = (k, name, min, max) => <Zahl r={{ ...r, grenzen: { ...g, min, max } }} name={`${r.name}: ${name}`} wert={wert[k]} laeuft={laeuft} waehlen={(n) => waehlen({ ...wert, [k]: n })} />;
  return <div className="ez-spanne"><span>{tt("von")}</span>{teil("min", "von", g.min, wert.max - st)}<span>{tt("bis")}</span>{teil("max", "bis", wert.min + st, g.max)}</div>;
}
function Wahl({ r, wert, waehlen, laeuft }) {
  const l = (r.grenzen.optionen || []).filter((o) => !o.gesperrt), da = l.some((o) => gleich(o.wert, wert));
  return (
    <JosanWahl className="ez-wahl" aria-label={tt(r.name)} disabled={laeuft} value={JSON.stringify(wert ?? null)} onChange={(e) => waehlen(JSON.parse(e.target.value))}>
      {da ? null : <option value={JSON.stringify(wert ?? null)}>{tt(wertText(r, wert))}</option>}
      {l.map((o) => <option key={JSON.stringify(o.wert)} value={JSON.stringify(o.wert)}>{tt(o.text)}</option>)}
    </JosanWahl>
  );
}
/** Plusieurs personnes ou profils : la valeur est écrite sur le bouton, le clic montre la liste à cocher. */
function Mehrere({ r, wert, waehlen, laeuft }) {
  const [auf, setAuf] = useState(false), da = Array.isArray(wert) ? wert : [], id = useId();
  return (
    <div className="ez-mehrere">
      <button type="button" className="ez-knopf ez-werte" aria-expanded={auf} aria-controls={id} disabled={laeuft} aria-label={`${tt(r.name)} ${wertText(r, wert)}`} onClick={() => setAuf(!auf)}><span>{wertText(r, wert)}</span><i aria-hidden="true">▾</i></button>
      {auf ? <fieldset id={id} className="ez-liste" disabled={laeuft}><legend>{tt(r.name)}</legend>
        {(r.grenzen.optionen || []).filter((o) => !o.gesperrt).map((o) => <label key={JSON.stringify(o.wert)}><input type="checkbox" checked={da.some((x) => gleich(x, o.wert))} onChange={(e) => waehlen(e.target.checked ? [...da, o.wert] : da.filter((x) => !gleich(x, o.wert)))} /><span>{tt(o.text)}</span></label>)}
      </fieldset> : null}
    </div>
  );
}
const FORM = { zahl: Zahl, spanne: Spanne, personen: Mehrere, profile: Mehrere };

function Wirkung({ w, beleg = null }) {
  if (!w) return <p>{tt("Wirkung wird gerechnet …")}</p>;
  if (w.quer) return <><p><b>{w.satz}</b></p><QuerWirkung quer={w.quer} saetze={(w.saetze || []).filter((t) => t !== w.satz)}>{beleg}</QuerWirkung></>;
  return <><p>{w.satz}{!w.berechenbar && w.grund ? `: ${w.grund}` : ""}</p>{(w.saetze || []).filter((t) => t !== w.satz).slice(0, 3).map((t, i) => <p key={i}>{t}</p>)}{(w.andere || []).slice(0, 2).map((a, i) => <p key={`a${i}`}>{tt("Auch betroffen")}: {a.text}</p>)}</>;
}

/** La main d'un réglage et ce qui la suit : le brouillon avec son effet, le refus, le retour au standard. */
function Steller({ lage, r, Z, nurLesen }) {
  const neu = Object.prototype.hasOwnProperty.call(Z.entwurf, r.id), wert = neu ? Z.entwurf[r.id] : r.heute.wert, Form = FORM[r.form] || Wahl;
  if (r.fest || nurLesen || !r.darf.ja) return <b className="ez-fest">{tt(r.heute.text)}</b>;
  return <Form r={r} wert={wert} laeuft={Z.laeuft} waehlen={(v) => lage.waehlen(r, v)} />;
}
const zuSatz = (r) => (r.fest ? r.fest.satz : r.darf.ja ? "" : r.darf.warum);
function Danach({ lage, r, Z, nurLesen, gesagt = "", beleg = null }) {
  const neu = Object.prototype.hasOwnProperty.call(Z.entwurf, r.id), id = useId(), frei = !r.fest && !nurLesen && r.darf.ja;
  const s = standardVon(r), vor = r.empfohlen && !gleich(r.empfohlen.wert, r.heute.wert) ? r.empfohlen : null, nimm = (v) => lage.waehlen(r, v);
  const zuStandard = frei && !neu && s && !gleich(s.wert, r.heute.wert) ? s : null, vorschlag = frei && !neu && vor && !(zuStandard && gleich(zuStandard.wert, vor.wert)) ? vor : null;
  const zu = !frei && zuSatz(r) !== gesagt ? zuSatz(r) : "";
  if (!neu && !Z.fehler[r.id] && !zuStandard && !vorschlag && !zu) return null;
  return (
    <div className="ez-danach">
      {neu ? <div className="ez-neu" role="status"><p><b>{tt("Heute")}: {tt(r.heute.text)}</b> <button type="button" className="ez-link" disabled={Z.laeuft} onClick={() => lage.verwerfen([r.id])}>{tt("So lassen")}</button></p><Wirkung w={Z.wirkung[r.id]} beleg={beleg} />
        {r.grundNoetig ? <label htmlFor={id}>{tt("Grund (freiwillig)")}<input id={id} type="text" autoComplete="off" maxLength={GRUND_MAX} value={Z.grund[r.id] ?? r.grundVorschlag ?? ""} onChange={(e) => lage.grundSetzen(r.id, e.target.value)} /></label> : null}</div> : null}
      {zuStandard ? <button type="button" className="ez-link" disabled={Z.laeuft} onClick={() => nimm(zuStandard.wert)}>{tt("Zurück zum Standard")}: {tt(zuStandard.text)}</button> : null}
      {vorschlag ? <p>{tt("Vorschlag des Zwillings")}: <button type="button" className="ez-link" disabled={Z.laeuft} onClick={() => nimm(vorschlag.wert)}>{tt(vorschlag.text)}</button> {tt(vorschlag.warum)}</p> : null}
      {zu ? <p>{tt(zu)}</p> : null}
      {Z.fehler[r.id] ? <p className="ez-falsch" role="alert">{tt(Z.fehler[r.id])}</p> : null}
    </div>
  );
}
const hatNeu = (Z, id) => Object.prototype.hasOwnProperty.call(Z.entwurf, id);

/** Ce que la valeur vaut (mesurée sur combien de cas, ou pas encore) et qui l'a changée en dernier ; pas lu : rien. */
function Beleg({ r, beleg }) {
  const g = gemessenText(r, beleg.messung), s = spurText(beleg.spuren && beleg.spuren.get(r.id));
  return <>{g ? <small data-ez-gemessen="">{tt(g)}</small> : null}{s ? <small data-ez-spur="">{tt(s)}</small> : null}</>;
}

function Zeile({ z, lage, Z, nurLesen, zeigen, gesagt, beleg }) {
  if (z.betrieb) {
    const b = z.betrieb;
    return (
      <li className="ez-zeile" data-ez={z.id}>
        <div className="ez-text"><h5>{tt(b.name)}</h5>{b.hinweis ? <p>{tt(b.hinweis)}</p> : null}<small>{tt(b.standard)}</small></div>
        <div className="ez-hand"><b className="ez-fest">{tt(b.wert)}</b>{b.ziel ? <button type="button" className="ez-link" onClick={() => zeigen(b.ziel.view)}>{tt("Ändern in")} {tt(b.ziel.name)}</button> : null}</div>
      </li>
    );
  }
  if (z.aufgabe) {
    const v = lage.nach(`verteilung.${z.aufgabe}`), a = lage.nach(`autonomie.${z.aufgabe}`); if (!v && !a) return null;
    return (
      <li className="ez-zeile ez-aufgabe" data-ez={z.id} data-neu={(v && hatNeu(Z, v.id)) || (a && hatNeu(Z, a.id)) || undefined}>
        <div className="ez-text"><h5>{tt(z.name)}</h5>{v ? <small>{tt("Bekommt")}: {tt(standardText(v))}</small> : null}{v ? <Beleg r={v} beleg={beleg} /> : null}{a ? <Beleg r={a} beleg={beleg} /> : null}</div>
        <div className="ez-hand">{v ? <Steller lage={lage} r={v} Z={Z} nurLesen={nurLesen} /> : null}{a ? <Steller lage={lage} r={a} Z={Z} nurLesen={nurLesen} /> : null}</div>
        {[v, a].filter((r) => r && (hatNeu(Z, r.id) || Z.fehler[r.id])).map((r) => <Danach key={r.id} lage={lage} r={r} Z={Z} nurLesen={nurLesen} />)}
      </li>
    );
  }
  const r = z.regler, w = wirktText(r), quer = !!(hatNeu(Z, r.id) && Z.wirkung[r.id] && Z.wirkung[r.id].quer), belegt = <Beleg r={r} beleg={beleg} />;   // pendant le choix, la mesure et la trace passent sous « Warum? »
  return (
    <li className="ez-zeile" data-ez={r.id} data-neu={hatNeu(Z, r.id) || undefined}>
      <div className="ez-text"><h5>{tt(z.name)}</h5><p>{z.ablauf ? `${tt(z.ablauf)}. ` : ""}{tt(r.satz)}</p><small>{[tt(standardText(r)), w].filter(Boolean).join(" · ")}</small>{quer ? null : belegt}</div>
      <div className="ez-hand"><Steller lage={lage} r={r} Z={Z} nurLesen={nurLesen} /></div>
      <Danach lage={lage} r={r} Z={Z} nurLesen={nurLesen} gesagt={gesagt} beleg={quer ? belegt : null} />
    </li>
  );
}

function Teil({ name, liste, vorn, ...rest }) {
  const [n, setN] = useState(vorn), zu = liste.map((z) => (z.regler ? zuSatz(z.regler) : "")).filter(Boolean), gesagt = zu.length > 1 && zu.every((t) => t === zu[0]) ? zu[0] : "";   // la même raison pour toutes : dite une fois, en tête
  return (
    <section className="ez-teil"><h4>{tt(name)} <span>{liste.length}</span></h4>
      {gesagt ? <p>{tt(gesagt)}</p> : null}
      <ul>{liste.slice(0, n).map((z) => <Zeile key={z.id} z={z} gesagt={gesagt} {...rest} />)}</ul>
      {liste.length > n ? <button type="button" className="ez-knopf ez-mehr" onClick={() => setN(n + SCHUB)}>{tt("Weitere zeigen")}: {tt("noch")} {(liste.length - n).toLocaleString("de-DE")}</button> : null}
    </section>
  );
}

function Leiste({ lage, Z }) {
  const ids = Object.keys(Z.entwurf).filter((id) => lage.nach(id)), nein = ids.map((id) => Z.fehler[id]).filter(Boolean), eins = ids.length === 1 ? lage.nach(ids[0]) : null;
  if (ids.length) return (
    <div className="ez-leiste" data-ez-leiste="neu"><p>{eins ? <><b>{tt(eins.name)}</b> {tt(eins.heute.text)} → {tt(wertText(eins, Z.entwurf[eins.id]))}</> : <b>{ids.length} {tt("Änderungen")}</b>}{nein.length ? <span className="ez-falsch" role="alert">{nein.length > 1 ? `${nein.length} ${tt("nicht gespeichert")}: ` : ""}{tt(nein[0])}</span> : null}</p>
      <button type="button" className="ez-knopf" disabled={Z.laeuft} onClick={() => lage.verwerfen()}>{tt("Verwerfen")}</button><button type="button" className="ez-knopf ez-voll" data-ez-uebernehmen disabled={Z.laeuft} onClick={() => lage.uebernehmen(ids)}>{tt(Z.laeuft ? "Wird gespeichert …" : "Übernehmen")}</button></div>
  );
  if (Z.letzte) {
    const geht = Z.letzte.filter((x) => x.beleg && (!x.zurueck || x.zurueck.moeglich)), l = Z.letzte;
    return <div className="ez-leiste" data-ez-leiste="fertig" role="status"><p><b>{l.length === 1 ? tt("Übernommen") : `${l.length} ${tt("Änderungen übernommen")}`}</b>{l.length === 1 ? ` ${tt(l[0].name)}: ${tt(l[0].vorher)} → ${tt(l[0].nachher)}` : ""}{Z.meldung ? ` ${tt(Z.meldung.text)}` : ""}</p>{geht.length ? <button type="button" className="ez-knopf" data-ez-zurueck disabled={Z.laeuft} onClick={() => lage.zurueck(geht)}>{tt("Rückgängig")}</button> : null}</div>;
  }
  return Z.meldung ? <div className="ez-leiste" role="status"><p>{tt(Z.meldung.text)}</p></div> : null;
}

/** L'écran, une fois lu. `quelle` : laden1225.js#quelleBauen ; `start` : bancs et captures. */
export function EinstellungenSicht({ quelle, nr = 0, standard = null, nurLesen = false, zeigen = (view) => zuSchirm(view, ""), start = {} }) {
  const { lage } = quelle, Z = useLage(lage), kat = lage.katalog(), betrieb = quelle.betrieb(), neu = Object.keys(Z.entwurf);
  const [such, setSuch] = useState(start.such || ""), [ansicht, setAnsicht] = useState(start.ansicht || ""), [thema, setThema] = useState(start.thema ?? 0), oben = useRef(null);
  const zeilen = useMemo(() => zeilenBauen({ regler: kat.regler, quellen: quelle.app._q, werte: [...quelle.fristen(), ...wertRegler(standard)], betrieb: betrieb || [] }), [kat, quelle, standard, betrieb, Z.letzte, Z.meldung, Z.fehler, nr]);
  const frei = !!such.trim() || !!ansicht, sicht = filtern(zeilen, { such, ansicht, neu, thema: frei ? -1 : thema });
  const zahl = (a) => filtern(zeilen, { ansicht: a, neu }).length, jeThema = THEMEN.map((_, i) => zeilen.filter((z) => z.thema === i).length);
  const wahl = (i) => { setSuch(""); setAnsicht(""); setThema(i); const e = oben.current; if (e && e.getBoundingClientRect().top < 0) e.scrollIntoView({ block: "start" }); };
  const themen = THEMEN.map((t, i) => ({ ...t, i, liste: sicht.filter((z) => z.thema === i) })).filter((t) => t.liste.length);
  const beleg = { messung: quelle.messung ? quelle.messung() : null, spuren: quelle.spuren ? quelle.spuren() : null };
  const fehlt = [...kat.nichtGelesen.map((x) => x.text), ...(quelle.betriebFehlt() ? ["Betriebswerte: nicht gelesen"] : [])];
  return (
    <div className="ez" ref={oben} data-anker="zwilling.einstellungen">
      <div className="ez-kopf">
        <input type="search" className="ez-suche" value={such} placeholder={tt("Einstellung suchen")} aria-label={tt("Einstellung suchen")} autoComplete="off" onChange={(e) => setSuch(e.target.value)} />
        <div className="ez-filter" role="group" aria-label={tt("Zeigen")}>{ANSICHTEN.map(([k, t]) => <button key={k} type="button" aria-pressed={ansicht === k} onClick={() => setAnsicht(k)}>{tt(t)} <span>{zahl(k).toLocaleString("de-DE")}</span></button>)}</div>
      </div>
      <JosanWahl className="ez-wahl ez-thema-wahl" lesen aria-label={tt("Thema")} value={frei ? "" : String(thema)} platzhalter={tt("Thema wählen")} onChange={(e) => wahl(Number(e.target.value))}>
        <option value="-1">{tt("Alle Themen")}</option>{THEMEN.map((t, i) => (jeThema[i] ? <option key={t.name} value={String(i)}>{tt(t.name)}</option> : null))}
      </JosanWahl>
      <nav className="ez-themen" aria-label={tt("Themen")}>
        <button type="button" aria-current={!frei && thema < 0 ? "true" : undefined} onClick={() => wahl(-1)}><b>{tt("Alle Themen")}</b><span>{zeilen.length.toLocaleString("de-DE")}</span></button>
        {THEMEN.map((t, i) => (jeThema[i] ? <button key={t.name} type="button" aria-current={!frei && thema === i ? "true" : undefined} onClick={() => wahl(i)}><b>{tt(t.name)}</b><span>{jeThema[i].toLocaleString("de-DE")}</span></button> : null))}
      </nav>
      <div className="ez-inhalt">
        {fehlt.length ? <p className="ez-hinweis" role="status">{fehlt.map((t) => tt(t)).join(" · ")}</p> : null}
        {betrieb || quelle.betriebFehlt() ? null : <p className="ez-hinweis" role="status">{tt("Die Betriebswerte werden gelesen …")}</p>}
        {themen.length ? null : <p className="ez-hinweis" role="status">{tt(such.trim() ? "Dazu gibt es keine Einstellung. Versuche ein anderes Wort." : ansicht === "neu" ? "Du hast noch nichts geändert." : ansicht === "leer" ? "Jede Einstellung hat einen Wert." : "Hier ist noch nichts eingestellt.")}</p>}
        {themen.map((t) => (
          <div key={t.name} className="ez-thema"><h3>{tt(t.name)}{t.i === LOHN && !t.liste.some((z) => z.regler && !z.regler.fest) ? <span>{tt("nur ansehen")}</span> : null}</h3>
            {TEILE.map(([name], k) => { const l = t.liste.filter((z) => z.teil === k); return l.length ? <Teil key={`${t.i}.${k}.${such}.${ansicht}`} name={name} liste={l} vorn={k === 5 ? AUFGABEN_VORN : Infinity} lage={lage} Z={Z} nurLesen={nurLesen} zeigen={zeigen} beleg={beleg} /> : null; })}
          </div>
        ))}
      </div>
      <Leiste lage={lage} Z={Z} />
    </div>
  );
}

const profilEcht = () => { try { return (verlaufAkteur() || {}).drole || null; } catch { return null; } };
/** L'onglet « Einstellungen » : lit une fois, puis relit quand le serveur signale un changement et qu'aucun brouillon n'est ouvert. `gespeichert` : la page relit ses autres onglets. */
export default function EinstellungenThemen({ nurLesen = false, gespeichert = () => {} }) {
  const standard = useStandardwerte(), stRef = useRef(standard), [quelle, setQuelle] = useState(null), [nr, setNr] = useState(0), [versuch, setVersuch] = useState(0), sagen = useRef(gespeichert);
  useEffect(() => { stRef.current = standard; sagen.current = gespeichert; });
  useEffect(() => {
    let lebt = true, q = null, ab = () => {};
    const hoert = () => sagen.current();
    quelleBauen({ profil: profilEcht(), standard: { stand: () => stRef.current, speichern: standardSpeichern }, geaendert: () => { if (lebt) setNr((n) => n + 1); } }).catch(() => ({ fehler: true })).then((x) => {
      if (!lebt) { if (x.ab) x.ab(); return; }
      q = x; setQuelle(x); if (x.fehler) return;
      const nachlesen = () => { if (!document.hidden && !Object.keys(q.lage.stand().entwurf).length) q.neu(); }, a1 = zwillingEchtzeit(nachlesen, { an: () => true }), a2 = einstellungAbonnieren(nachlesen);   // a2 : jede Einstellung, auch Stufen und Betriebswerte, auf einem anderen Gerät geändert
      ab = () => { a1(); a2(); };
    });
    window.addEventListener(EINGESTELLT, hoert);
    return () => { lebt = false; ab(); window.removeEventListener(EINGESTELLT, hoert); if (q && q.ab) q.ab(); };
  }, [versuch]);
  if (!quelle) return <p className="ez-hinweis" role="status">{tt("Die Einstellungen werden gelesen …")}</p>;
  if (quelle.fehler) return <div className="ez-hinweis" role="alert"><p>{tt("Die Einstellungen der App sind gerade nicht lesbar.")}</p><button type="button" className="ez-knopf" onClick={() => { setQuelle(null); setVersuch((n) => n + 1); }}>{tt("Noch einmal lesen")}</button></div>;
  return <EinstellungenSicht quelle={quelle} nr={nr} standard={standard} nurLesen={nurLesen} />;
}
