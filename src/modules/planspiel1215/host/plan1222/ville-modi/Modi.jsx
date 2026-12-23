// ============================================================
//  PLANSPIEL 1222 · K12 ville-modi · Modi.jsx — le bandeau des modes et le poste de chaque mode, dans le panneau de la ville.
//  Tout ce qui se touche mène à un bâtiment de la ville ou à l'écran existant de l'app ; rien ne s'écrit d'ici.
//  `s` : l'état lu (quellen.js) ; `z` : le choix (zustand.js) ; `x` : les calculs de l'écran Zwilling (null = pas encore là) ;
//  `t` : les gestes de l'hôte { wahl, oeffne, innen, frage, ansicht, modus, neu, bauHeim }.
// ============================================================
import { MODI, STUFEN, FRAGEN, ORGANISATION, TUEREN, SIMULATION_SATZ, NICHT_GELESEN, lageBild, abhaengigkeiten, organisationBild, seitBesuch, anzahlText, stdText, tagText, ordnen, imHorizont } from "./modell.js";

export const Marke = ({ stufe, text }) => { const m = STUFEN[stufe]; return <span className={`vm-marke ${m.ton}`}><i aria-hidden="true">{m.zeichen}</i>{text || m.wort}</span>; };
const Wahl = ({ an, haupt, children, onClick, ...r }) => <button type="button" onClick={onClick} className={`vm-wahl${haupt ? " haupt" : ""}`} aria-pressed={an == null ? undefined : !!an} {...r}>{children}</button>;
const kurzTag = (iso) => tagText(iso).slice(0, 9);

export function Leiste({ modus, setzen }) {
  return <div className="vm-modi" role="group" aria-label="Blick auf den Betrieb">
    {MODI.map((m) => <button key={m.id} type="button" data-vm-modus={m.id} aria-pressed={modus === m.id} title={m.satz} onClick={() => setzen(modus === m.id ? null : m.id)}>{m.kurz}</button>)}
  </div>;
}

function Dienst({ d, onClick }) {
  return <button type="button" className="vm-zeile" data-vm-dienst={d.id} onClick={onClick}>
    <span><b>{d.baustelle}</b><small>{d.tag} · {d.plage} · {d.luecken.length ? `es fehlt: ${d.luecken.join(", ")}` : d.wartet.length ? `nicht bestätigt: ${d.wartet.join(", ")}` : d.funktionen.join(", ")}</small></span>
    <Marke stufe={d.stufe} /></button>;
}
/** Jamais une longue liste muette : les premiers, puis « weitere » avec leur nombre. */
function Dienste({ liste, mehr, t, leer }) {
  if (!liste.length) return <p className="vm-leise">{leer}</p>;
  const l = mehr ? liste : liste.slice(0, 6);
  return <div>{l.map((d) => <Dienst key={d.id} d={d} onClick={() => t.wahl({ auswahl: d.id })} />)}
    {liste.length > l.length ? <Wahl onClick={() => t.wahl({ liste: true })}>{anzahlText(liste.length - l.length, "weiterer Dienst", "weitere Dienste")}</Wahl> : null}</div>;
}

/** Pour qui veut vérifier (10.7) : la règle, l'heure de chaque lecture, ce qui a servi. */
function Womit({ d, s }) {
  const q = (s.quellen && s.quellen.eintraege) || [];
  return <details data-vm-womit=""><summary>Womit gerechnet?</summary>
    <p><b>Regel:</b> bereit, wenn alle Funktionen besetzt und bestätigt sind. Fragil, solange eine Bestätigung fehlt. Blockiert, wenn eine Funktion leer ist oder nicht durchgeführt wurde. Es zählt das ganze Team.</p>
    <p><b>Gerechnet mit:</b> {anzahlText(d.funktionen.length, "Funktion", "Funktionen")}, {anzahlText(d.geprueft.length, "geprüfte Bedingung", "geprüfte Bedingungen")}, {d.offen.length} offen, {d.ungeprueft.length} nicht geprüft.</p>
    {q.length ? <ul>{q.map((x) => <li key={x.titel}>{x.titel}: {x.zustand}{x.stand ? ` · Stand ${x.stand}` : ""}</li>)}</ul> : <p className="vm-leise">Stand der Daten {NICHT_GELESEN}.</p>}</details>;
}

/** Le volet de décision (10.2) ; les gestes ouvrent l'écran existant, avec ses droits. */
function Fall({ d, s, t, plan = null }) {
  return <section className="vm-fall" data-vm-fall={d.id} aria-label="Ausgewählte Entscheidung">
    <div className="vm-reihe"><h4 style={{ margin: 0, flex: 1 }}>{d.baustelle}</h4><Marke stufe={d.stufe} /></div>
    <p>{d.tag} · {d.plage} · {stdText(d.stunden)}</p>
    <p><b>{d.rolle}</b></p><p className="vm-leise">{d.satz}</p>
    <p>{d.rest.text}{d.wer ? ` · zuständig: ${d.wer}` : ""}{d.relais ? ` · Vertretung (Vorschlag): ${d.relais}` : ""}</p>
    {d.bedingungen.length ? <div>{d.bedingungen.map((b) => <button key={b.knoten} type="button" className="vm-zeile" onClick={() => t.oeffne(b.ort)}><span><b>{b.knoten}</b><small>{b.text}{b.wer ? ` · ${b.wer}` : ""}</small></span><span className={`vm-marke ${b.zustand === "offen" ? "rot" : ""}`}>{b.zustand}</span></button>)}</div> : null}
    <div className="vm-reihe">
      {d.gesten.filter((g) => t.darf(g.ansicht)).map((g, i) => <Wahl key={g.ansicht} haupt={i === 0 && g.offen} data-vm-ansicht={g.ansicht} onClick={() => t.ansicht(g.ansicht)}>{g.verb}</Wahl>)}
      {d.stufe !== "bereit" && !d.vorbei ? <Wahl data-vm-varianten="" onClick={() => t.modus("szenarien")}>Möglichkeiten durchspielen</Wahl> : null}
      {d.bau ? <Wahl onClick={() => t.innen(d.bau)}>Baustelle öffnen</Wahl> : null}
      {plan === d.id ? <Wahl haupt data-vm-zum-plan="" onClick={t.zumPlan}>Zurück zum Wochenplan</Wahl> : null}
      <Wahl data-vm-link="" onClick={() => t.link(d)}>Link kopieren</Wahl>
      <Wahl onClick={() => t.wahl({ auswahl: null })}>Schließen</Wahl>
    </div>
    <Womit d={d} s={s} /></section>;
}

function Lage({ s, z, t }) {
  const b = lageBild(s, z);
  if (!b.gelesen) return <NichtGelesen grund={b.grund} t={t} />;
  const k = b.zaehler, stufen = [["blockiert", k.blockiert], ["fragil", k.fragil], ["bereit", k.bereit]];
  return <>
    <div className="vm-kopf"><p className="vm-leise">Ganzer Betrieb · {b.woche} · {b.art}</p>
      <b data-vm-satz="">{b.kopf.satz}</b><p>{b.kopf.zahl}{b.kopf.gemessen ? ` · ${b.kopf.quote}` : ""}</p><p className="vm-leise">{b.folge}</p>
      <p className="vm-leise" data-vm-quellen={b.quellen.stand}>{b.quellen.text}{s.gelesenUm ? ` · Stand ${s.gelesenUm}` : ""}{s.liest ? " · wird neu gelesen" : ""}</p></div>
    <div className="vm-reihe"><Wahl onClick={() => t.oeffne("g3")}>Ursache prüfen</Wahl><Wahl onClick={() => t.modus("szenarien")}>Möglichkeiten vergleichen</Wahl>{b.quellen.offen.length || s.liest ? <Wahl disabled={s.liest} data-vm-neu="" onClick={t.neu}>{s.liest ? "Wird gelesen …" : "Neu lesen"}</Wahl> : null}</div>
    {b.fries.length ? <div className="vm-fries" role="group" aria-label="Zeitraum">{b.fries.map((f) => <Wahl key={f.key} data-vm-horizont={f.key} an={z.horizont === f.key} onClick={() => t.wahl({ horizont: f.key, auswahl: null, liste: false })}>{f.wort}<small>{f.gelesen ? anzahlText(f.anzahl, "Dienst", "Dienste") : NICHT_GELESEN}</small></Wahl>)}</div> : null}
    {b.fries.filter((f) => f.key === z.horizont && f.hinweis).map((f) => <p key={f.key} className="vm-leise">{f.wort}: {f.hinweis}</p>)}
    {b.gewaehlt ? <Fall d={b.gewaehlt} s={s} t={t} plan={z.plan} /> : null}
    <section><h4>Einsatzzusagen · {b.gesamt}</h4>
      <div className="vm-reihe" role="group" aria-label="Zustand">{stufen.map(([key, n]) => <Wahl key={key} data-vm-stufe={key} an={z.stufe === key} onClick={() => t.wahl({ stufe: z.stufe === key ? null : key, liste: false })}>{STUFEN[key].zeichen} {n} {STUFEN[key].wort}</Wahl>)}
        <Wahl data-vm-stufe="pruefen" an={z.stufe === "pruefen"} onClick={() => t.wahl({ stufe: z.stufe === "pruefen" ? null : "pruefen", liste: false })}>? {k.pruefen} zu prüfen</Wahl></div>
      <Dienste liste={b.dienste} mehr={z.liste} t={t} leer={z.stufe ? "Kein Dienst in diesem Zustand." : "Kein Dienst im Plan in diesem Zeitraum."} /></section>
    <Teilweise r={s.teil} z={z} t={t} />
  </>;
}

const NichtGelesen = ({ grund, t }) => <div className="vm-kopf" data-vm-nicht-gelesen=""><b>{NICHT_GELESEN}</b><p>{grund}</p><div className="vm-reihe"><Wahl onClick={t.neu}>Neu lesen</Wahl>{t.darf("plan") ? <Wahl onClick={() => t.ansicht("plan")}>Wochenplan öffnen</Wahl> : null}</div></div>;
const Warte = () => <p className="vm-leise" role="status">wird gelesen …</p>;

function Unternehmen({ s, z, x, t }) {
  const b = lageBild(s, { horizont: "h24", auswahl: z.auswahl });
  if (!b.gelesen) return <NichtGelesen grund={b.grund} t={t} />;
  const u = x && x.unternehmen, f = x && x.fristen, neu = seitBesuch(s.vorher, b.alle);
  return <>
    {b.gewaehlt ? <Fall d={b.gewaehlt} s={s} t={t} plan={z.plan} /> : null}
    <section data-vm-dienste=""><h4>{s.bezug.jetzt ? "Dienste in den nächsten 24 Std." : `Dienste · ${s.bezug.text}`} · {b.gesamt}</h4><Dienste liste={b.dienste} mehr={z.liste} t={t} leer="Kein Dienst im Plan in diesem Zeitraum." /></section>
    <section data-vm-einzelpunkte=""><h4>Einzelne Ausfallpunkte</h4>
      {!x ? <Warte /> : !u || !u.gelesen ? <><p className="vm-leise">{u ? u.grund : `${NICHT_GELESEN}.`}</p>{t.darf("plan") ? <Wahl onClick={() => t.ansicht("plan")}>Wochenplan öffnen</Wahl> : null}</> : u.verweigert ? <p className="vm-leise">{u.text}</p>
        : <>{u.einzelpunkte.length ? u.einzelpunkte.map((p) => <button key={`${p.art}.${p.id}`} type="button" className="vm-zeile" onClick={() => t.oeffne(p.art === "Fahrzeug" ? "prof.fuhrpark" : "prof.einsatzleiter")}><span><b>{p.name !== p.id ? p.name : p.art === "Fahrzeug" ? "Ein Fahrzeug (Kennzeichen nicht gelesen)" : "Eine Person (Name nicht gelesen)"}</b><small>{p.art} · fällt das weg, trifft es {p.faellt.join(", ")}</small></span></button>) : <p>Kein Dienst hängt an nur einer Person oder einem Fahrzeug.</p>}
          {u.fahrzeugeGeprueft ? null : <p className="vm-leise">Fahrzeuge: nicht gelesen oder nicht freigegeben, darum nicht geprüft.</p>}</>}</section>
    <section data-vm-fristen=""><h4>Optionen, die bald verfallen</h4>
      {!x ? <Warte /> : !f || !f.gelesen ? <p className="vm-leise">{f ? f.text : `${NICHT_GELESEN}.`}</p> : <>
        {[...f.abgelaufen.map((y) => [y, true]), ...f.bald.map((y) => [y, false])].slice(0, 8).map(([y, ab]) => <button key={y.id} type="button" className="vm-zeile" onClick={() => t.oeffne("ort.zeit")}><span><b>{y.titel}</b></span><span className={`vm-marke ${ab ? "rot" : "gold"}`}>{ab ? "abgelaufen" : "bis"} {tagText(y.frist)}</span></button>)}
        {!f.bald.length && !f.abgelaufen.length ? <p>In den nächsten {f.stunden} Std. verfällt keine Frist.</p> : null}</>}</section>
    <section data-vm-seit=""><h4>Seit deinem letzten Besuch</h4>
      {neu == null ? <p className="vm-leise">Erster Besuch auf diesem Gerät: ab jetzt wird verglichen.</p> : neu.length ? neu.slice(0, 8).map((n) => <button key={n.dienst.id} type="button" className="vm-zeile" onClick={() => t.wahl({ auswahl: n.dienst.id })}><span><b>{n.dienst.baustelle}</b><small>{n.dienst.tag} · {n.dienst.plage}</small></span><span>{n.vorher} → {n.jetzt}</span></button>) : <p>Nichts hat sich geändert.</p>}</section>
  </>;
}

const LINK = { offen: "rot", pruefen: "gold", ok: "ok" };
function Karte({ s, z, x, t }) {
  const b = lageBild(s, {}); if (!b.gelesen) return <NichtGelesen grund={b.grund} t={t} />;
  const alle = s.bezug.jetzt ? imHorizont(b.alle, "t7", s.jetzt) : b.alle, orte = [...new Map(ordnen(alle).reverse().map((d) => [d.baustelle, d])).values()].reverse();
  const tage = [...new Set(alle.map((d) => d.iso))].sort(), funktionen = [...new Set(alle.flatMap((d) => d.funktionen))].sort((p, q) => p.localeCompare(q, "de"));
  const a = abhaengigkeiten(alle, z.bau, z), k = x && x.karte, o = z.bau && k && k.gelesen && !k.verweigert ? k.orte.find((y) => y.ort === z.bau) : null;
  return <>
    <p className="vm-leise">{s.bezug.jetzt ? "Nächste 7 Tage" : s.bezug.text}. Die Linien in der Stadt zeigen, woran die Dienste hängen. Kein GPS.</p>
    <div className="vm-reihe" role="group" aria-label="Baustelle"><Wahl an={!z.bau} onClick={() => t.wahl({ bau: null })}>Alle Baustellen</Wahl>{orte.map((d) => <Wahl key={d.baustelle} data-vm-bau={d.baustelle} an={z.bau === d.baustelle} onClick={() => t.wahl({ bau: d.baustelle })}>{STUFEN[d.stufe].zeichen} {d.baustelle}</Wahl>)}</div>
    <div className="vm-reihe" role="group" aria-label="Tag"><Wahl an={!z.tag} onClick={() => t.wahl({ tag: null })}>Alle Tage</Wahl>{tage.map((d) => <Wahl key={d} data-vm-tag={d} an={z.tag === d} onClick={() => t.wahl({ tag: d })}>{kurzTag(d)}</Wahl>)}</div>
    <div className="vm-reihe" role="group" aria-label="Funktion"><Wahl an={!z.funktion} onClick={() => t.wahl({ funktion: null })}>Alle Funktionen</Wahl>{funktionen.map((f) => <Wahl key={f} an={z.funktion === f} onClick={() => t.wahl({ funktion: f })}>{f}</Wahl>)}</div>
    <section data-vm-links=""><h4>{z.bau || "Alle Baustellen"} · {anzahlText(a.dienste.length, "Dienst", "Dienste")}</h4>
      <p><b>Nächste Folge:</b> {a.folge}</p>
      {a.links.map((l) => <button key={l.knoten} type="button" className="vm-zeile" onClick={() => t.oeffne(l.ort)}><span><b>{l.knoten}</b><small>{l.zustand === "ok" ? "keine Aktion nötig" : l.verb}</small></span><span className={`vm-marke ${LINK[l.zustand]}`}>{l.text}</span></button>)}</section>
    {z.bau ? <section data-vm-anfahrt=""><h4>Startpunkte und Fahrten</h4>
      {!x ? <Warte /> : !k || !k.gelesen ? <p className="vm-leise">{k ? k.grund : `${NICHT_GELESEN}.`}</p> : k.verweigert ? <p className="vm-leise">{k.text}</p> : !o ? <p className="vm-leise">Diese Baustelle hat diese Woche keine Schicht.</p> : <>
        <p>{o.adresse || "Adresse fehlt: Fahrten sind nicht berechenbar."}</p>
        {o.startpunkte ? (o.startpunkte.length ? o.startpunkte.map((p) => <p key={p.name}>{p.name} → {p.fahrt}</p>) : <p className="vm-leise">Keine Unterkunft für diese Baustelle erfasst.</p>) : <p className="vm-leise">{o.startText}</p>}
        <p className="vm-leise">{o.fahrzeuge ? (o.fahrzeuge.length ? `Fahrzeuge: ${o.fahrzeuge.join(", ")}` : "Kein Fahrzeug zugeordnet.") : o.fahrzeugeText}</p></>}
      {orte.find((d) => d.baustelle === z.bau && d.bau) ? <Wahl onClick={() => t.innen(orte.find((d) => d.baustelle === z.bau).bau)}>Baustelle öffnen</Wahl> : null}</section> : null}
    <Wahl an={z.liste} onClick={() => t.wahl({ liste: !z.liste })}>Dienste als Liste</Wahl>
    {z.liste ? a.dienste.map((d) => <Dienst key={d.id} d={d} onClick={() => t.wahl({ modus: "lage", auswahl: d.id, horizont: "t7" })} />) : null}
  </>;
}

/** L'état a changé pendant qu'on simulait : ce qui est à refaire, ce qui reste valable (10.7). */
export function SeitSim({ r, t }) {
  if (!r) return null; const n = (z) => anzahlText(z, "Dienst", "Dienste");
  return <div className="vm-fall" role="status" data-vm-seit-sim=""><h4>Seit der Simulation geändert</h4>
    {r.quellen.length ? <p className="vm-leise">Neu gelesen: {r.quellen.join(", ")}</p> : null}
    {r.zeilen.map((z) => <p key={z.zeile}><b>{z.aenderung}</b> · {anzahlText(z.anzahl, "Änderung", "Änderungen")}<br /><small className="vm-leise">{z.entscheidung}</small></p>)}
    <p>Neu zu rechnen: <b>{n(r.neuRechnen)}</b> · gültig geblieben: <b>{n(r.stabil)}</b>{r.entfallen ? <> · entfallen: <b>{n(r.entfallen)}</b></> : null}</p>
    <div className="vm-reihe"><Wahl onClick={t.simNeu}>Neuen Stand übernehmen</Wahl></div></div>;
}
function Szenarien({ s, t }) {
  return <><p className="vm-sim" role="note">{SIMULATION_SATZ}</p><SeitSim r={s.seitSim} t={t} />
    <div>{FRAGEN.map((f) => <button key={f.id} type="button" className="vm-zeile" data-vm-frage={f.id} onClick={() => t.weg(f)}><span><b>{f.frage}</b><small>{f.wo}</small></span><span aria-hidden="true">›</span></button>)}</div></>;
}

/** AU-3.9 : « Was hängt woran? » — un service, et tout ce qui tient à lui ; toucher une ligne ouvre son bâtiment. */
function Netz({ s, z, t, b }) {
  const alle = b.gelesen ? ordnen(s.bezug.jetzt ? imHorizont(b.alle, "t7", s.jetzt) : b.alle) : [], n = s.netz;
  if (!b.gelesen) return <NichtGelesen grund={b.grund} t={t} />;
  if (!b.gewaehlt) return <section data-vm-netz-wahl=""><h4>Welcher Dienst?</h4><Dienste liste={alle} mehr={z.liste} t={t} leer="Kein Dienst im Plan in diesem Zeitraum." /></section>;
  return <section className="vm-fall" data-vm-netz={z.auswahl}><div className="vm-reihe"><h4 style={{ margin: 0, flex: 1 }}>{b.gewaehlt.baustelle}</h4><Marke stufe={b.gewaehlt.stufe} /></div><p>{b.gewaehlt.tag} · {b.gewaehlt.plage}</p>
    {n === undefined ? <Warte /> : !n ? <p className="vm-leise">Die Verbindungen dieses Dienstes sind {NICHT_GELESEN}.</p> : n.gruppen.map((g) => <div key={g.wort} data-vm-gruppe={g.wort}><h4>{g.wort}</h4>{g.satz ? <p className="vm-leise">{g.satz}</p> : null}
      {g.zeilen.map((x, i) => { const inhalt = <><span>{x.text}</span>{x.wort ? <span className={`vm-marke ${x.ton}`}>{x.wort}</span> : null}</>; return x.ort ? <button key={i} type="button" className="vm-zeile" onClick={() => t.oeffne(x.ort)}>{inhalt}</button> : <div key={i} className="vm-zeile">{inhalt}</div>; })}</div>)}
    <div className="vm-reihe"><Wahl data-vm-anderer="" onClick={() => t.wahl({ auswahl: null })}>Anderer Dienst</Wahl></div></section>;
}
/** 10.7 : ce qui n'a abouti qu'en partie. Rien ne repart d'ici : la reprise est dans le bâtiment du responsable. */
export function Teilweise({ r, z, t }) {
  if (!r) return null; const l = [...(r.entscheidungen || []), ...(r.dossiers || [])], fehlt = [r.entscheidungen ? null : "Entscheidungen", r.dossiers ? null : "Abläufe"].filter(Boolean);
  const Teil = ({ wort, ton, zeilen }) => (zeilen.length ? <div><h4><span className={`vm-marke ${ton}`}>{wort} · {zeilen.length}</span></h4>{zeilen.map((x, i) => <p key={i}>{x.text}{x.grund ? <small className="vm-leise"> · {x.grund}</small> : null}</p>)}</div> : null);
  return <section data-vm-teil=""><h4>Nur zum Teil erledigt{fehlt.length === 2 ? "" : ` · ${l.length}`}</h4>
    {fehlt.length ? <p className="vm-leise">{fehlt.join(" und ")}: {NICHT_GELESEN}.</p> : null}{!l.length && !fehlt.length ? <p className="vm-leise">Keine Entscheidung und kein Ablauf ist auf halbem Weg stehen geblieben.</p> : null}
    {l.slice(0, z.liste ? l.length : 4).map((x) => { const auf = z.teil === x.id; return <div key={x.id} className={auf ? "vm-fall" : undefined}><button type="button" className="vm-zeile" data-vm-teil-zeile={x.id} aria-expanded={auf} onClick={() => t.wahl({ teil: auf ? null : x.id })}><span><b>{x.titel}</b><small>{x.fertig.length} erledigt · {x.haengt.length} nicht gelungen · {x.offen.length} offen</small></span></button>
      {auf ? <>{[["Erledigt", "ok", x.fertig], ["Nicht gelungen", "rot", x.haengt], ["Noch offen", "gold", x.offen]].map(([wort, ton, zeilen]) => <Teil key={wort} wort={wort} ton={ton} zeilen={zeilen} />)}<Wahl haupt data-vm-teil-weiter="" onClick={() => t.oeffne(x.ort)}>{x.ort === "org.gedaechtnis" ? "Entscheidung ansehen" : "Dort weitermachen"}</Wahl></> : null}</div>; })}</section>;
}

function Organisation({ s, z, t }) {
  const b = lageBild(s, { auswahl: z.auswahl }), l = organisationBild(b.gelesen && s.bezug.jetzt ? imHorizont(b.alle, "t7", s.jetzt) : b.alle || [], s.profile, s);
  const schalter = <div className="vm-reihe" role="group" aria-label="Ansicht"><Wahl an={!z.netz} data-vm-netz-aus="" onClick={() => t.wahl({ netz: false })}>Wer trägt was?</Wahl><Wahl an={z.netz} data-vm-netz-an="" onClick={() => t.wahl({ netz: true })}>Was hängt woran?</Wahl></div>;
  if (s.mehr && z.netz) return <>{schalter}<Netz s={s} z={z} t={t} b={b} /></>;
  return <>{s.mehr ? schalter : null}
    <div className="vm-reihe">{ORGANISATION.filter((o) => !o.ansicht || t.darf(o.ansicht)).map((o) => <Wahl key={o.id} data-vm-org={o.id} onClick={() => (o.ort ? t.oeffne(o.ort) : t.ansicht(o.ansicht))}>{o.wort}</Wahl>)}</div>
    <section data-vm-profile=""><h4>Wer hält was · nächste 7 Tage</h4>{b.gelesen ? null : <p className="vm-leise">{b.grund}</p>}
      {(z.liste ? l : l.slice(0, 6)).map((p) => <button key={p.profil} type="button" className="vm-zeile" data-vm-profil={p.profil} onClick={() => t.oeffne(`prof.${p.profil}`)}><span><b>{p.name}</b><small>{p.vertretung ? `Vertretung (Vorschlag): ${p.vertretung}` : "keine Vertretung vorgeschlagen"}</small></span>
        {!b.gelesen ? <span className="vm-marke">{NICHT_GELESEN}</span> : !p.traegt ? <span className="vm-marke">trägt keinen Dienst direkt</span> : p.offen ? <span className="vm-marke rot">{anzahlText(p.offen, "Dienst wartet", "Dienste warten")}</span> : p.pruefen ? <span className="vm-marke gold">{p.pruefen} zu prüfen</span> : <span className="vm-marke ok">nichts offen</span>}</button>)}
      {z.liste || l.length <= 6 ? null : <Wahl onClick={() => t.wahl({ liste: true })}>{anzahlText(l.length - 6, "weiteres Profil", "weitere Profile")}</Wahl>}</section>
  </>;
}

export default function Modi({ s, z, x, t }) {
  const m = MODI.find((y) => y.id === z.modus), P = { s, z, x, t }; if (!m) return null;
  const tuer = TUEREN.find((y) => y.modus === m.id);
  return <section className="vm" data-vm={m.id} aria-label={m.titel}><div><h3>{m.titel}</h3><p className="vm-leise">{m.satz}</p></div>
    {z.hinweis ? <div className="vm-sim" role="status" data-vm-hinweis=""><p>{z.hinweis.text}</p>{z.hinweis.zeilen.map((x) => <p key={x}>{x}</p>)}</div> : null}
    {m.id === "lage" ? <Lage {...P} /> : m.id === "unternehmen" ? <Unternehmen {...P} /> : m.id === "karte" ? <Karte {...P} /> : m.id === "szenarien" ? <Szenarien {...P} /> : <Organisation {...P} />}
    {tuer && t.darf(tuer.ansicht) ? <Wahl data-vm-tuer={tuer.ansicht} onClick={() => t.ansicht(tuer.ansicht)}>Ganzer Bildschirm: {tuer.wort}</Wahl> : null}</section>;
}
