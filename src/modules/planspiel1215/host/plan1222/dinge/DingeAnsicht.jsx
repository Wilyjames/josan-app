// ============================================================
//  PLANSPIEL · PLAN 1222 · DINGE — LES VUES (React). Chaque vue reçoit { k } (contrat : ../register.js) et dessine un modèle pur
//  (karte.js, projekt.js, schicht.js, abhaengigkeiten.js, graph.js) : aucun calcul ici, aucune écriture, aucun identifiant affiché.
//   DingeKarte        sous la chaîne : les objets de la semaine, Projekte × Tage
//   ProjektZoom       la chaîne de l'heure de CE projet, son LV, son Nachtrag, ses preuves
//   SchichtZoom       couverte, confirmée, conditions une par une, remplaçants
//   Abhaengigkeiten   qui est demandé à deux endroits, et ce qui tombe si un objet manque
//   DingeLicht        l'objet touché : ce qu'il allume
// ============================================================
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { DROLE_LABEL } from "../../../../../lib/roles.js";
import { appStandAbonnieren } from "../../../../v2/anschluss/appStand.js";
import { Zeichen, Zustand, Knopf, Gesten, Liste, Zeile, Teil, Leer, Fehler, Laden } from "../design/Bauteile.jsx";
import { ART, GLIEDER, BEDINGUNGEN, ZUSTAND, PSD, NG, NICHT_DEIN, liste, std, menge, anzahl } from "./_form.js";
import { anleuchten, dingId, dingeDerArt } from "./graph.js";
import { kartenModell, artenLeiste, artListe, lichtMenge, lichtAmOrt } from "./karte.js";
import { projektZoom } from "./projekt.js";
import { vierZahlen, schichtLage } from "./lage.js";
import { schichtZoom, bedingungenVon } from "./schicht.js";
import { abhaengigkeitenVon, geteiltSicht, zeitleiste } from "./abhaengigkeiten.js";
import { dingeLaden, dingeSpaeter } from "./laden.js";
import { dingeJetzt, dingeMerken } from "./halten.js";
import { dingeStilSetzen } from "./dinge.css.js";
import { handObjekt, ersatzAktion } from "./handObjekt.js";
import { handFenster } from "../hand/fenster.js";

// la seule main qui écrit : chargée au moment où un geste est possible, jamais avant
const HandGesten = lazy(() => import("../hand/HandGesten.jsx")), HandUebernehmen = lazy(() => import("../hand/HandUebernehmen.jsx"));

/** Le graphe de la semaine : relu quand le plan, l'état commun ou l'état déposé change ; l'ancien reste visible pendant la lecture. */
function useGraph(k, laden = dingeLaden) {
  const { app, profil, stand, montag = null } = k, schichten = stand ? stand.schichten : null, plan = app && app._q ? app._q.leitstand : null;
  const [z, setZ] = useState(() => ({ graph: dingeJetzt(app), fehler: false }));
  const [runde, setRunde] = useState(0);
  useEffect(() => { dingeStilSetzen(); const mehr = () => setRunde((n) => n + 1), a = appStandAbonnieren(mehr), b = dingeSpaeter(mehr); return () => { a(); b(); }; }, []);
  useEffect(() => {
    let da = true;
    laden({ app, stand, profil, montag, jetzt: Date.now() }).then((g) => {
      if (!da) return;
      const neu = dingeJetzt(app) !== g;
      dingeMerken(app, g); setZ({ graph: g, fehler: false, fuer: plan });
      if (neu && typeof k.neu === "function") k.neu();   // la chaîne se redessine avec les points des objets
    }, (e) => { console.error(e); if (da) setZ((alt) => ({ ...alt, fehler: true })); });
    return () => { da = false; };
    // `stand` est un objet neuf à chaque dessin : ses Schichten disent s'il a changé
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [app, profil, schichten, plan, montag, runde, laden]);
  // un graphe d'avant la lecture dit « nicht gelesen » : tant que la lecture court, c'est « wird gelesen »
  const wartet = !!z.graph && !!z.graph.welt.gelesen && z.graph.welt.gelesen.plan === false && !z.fehler && (!(app && app._q) || (!!plan && z.fuer !== plan));
  return { ...z, wartet, nochmal: () => setRunde((n) => n + 1) };
}

const Form = ({ art }) => <svg className="pdg-form" viewBox="0 0 24 24" aria-hidden="true"><path d={ART[art].pfad} /></svg>;
const profilName = (p) => DROLE_LABEL[p] || p;
const Wert = ({ children }) => <p className="psd-quelle">{children}</p>;

/** Lecture, erreur, semaine vide : les mêmes trois phrases partout. */
export function Rahmen({ k, was, children }) {
  const g = useGraph(k);
  if (!g.graph || g.wartet) return <div className="pdg">{g.fehler ? <Fehler titel={`${was}: ${NG}`}><p>Die Woche konnte nicht gelesen werden.</p><Knopf onClick={g.nochmal}>Noch einmal lesen</Knopf></Fehler> : <Laden>{was} werden gelesen …</Laden>}</div>;
  return <div className="pdg">{g.fehler ? <Fehler titel="Nicht aktualisiert"><p>Du siehst den letzten gelesenen Stand.</p><Knopf onClick={g.nochmal}>Noch einmal lesen</Knopf></Fehler> : null}{children(g.graph)}</div>;
}

/** Ce qui est choisi (un objet, un maillon, une condition) → les objets allumés, ou null. */
const lichtVon = (graph, wahl) => (wahl ? (graph.dinge.has(wahl) ? lichtMenge(anleuchten(graph, wahl)) : lichtAmOrt(graph, wahl)) : null);

const Weg = ({ k, teile }) => <ol className="pdg-weg">{teile.map(([name, stufe, id], i) => <li key={name + i}>{stufe ? <button type="button" onClick={() => k.zoomen(stufe, id)}>{name}</button> : <span aria-current="page">{name}</span>}</li>)}</ol>;

// ------------------------------------------------------------
//  LA GRILLE
// ------------------------------------------------------------
const kurzZeit = (z) => { const m = /^(\d{1,2}):(\d{2})\D+(\d{1,2}):(\d{2})$/.exec(z || ""), f = (h, min) => `${Number(h)}:${min}`; return m ? [f(m[1], m[2]), f(m[3], m[4])] : null; };

function Kachel({ graph, x, amProjekt, zeile, tag, gewaehlt, onClick }) {
  const eine = x.id ? graph.dinge.get(x.id) : null, zeit = amProjekt && eine ? kurzZeit(x.zeit) : null;
  return (
    <button type="button" className="pdg-kachel" data-psd-zustand={PSD[x.zustand]} data-licht={x.licht == null ? undefined : x.licht ? "ja" : "nein"} aria-pressed={x.id ? gewaehlt === x.id : undefined}
      aria-label={eine ? `${x.text}${x.zeit ? "" : `, Zeit ${NG}`}` : `${zeile}, ${tag.text}: ${x.text}`} onClick={onClick}>
      {x.konflikt ? <span className="pdg-doppelt" title="Doppelt verlangt oder zu knapp">2</span> : null}
      <b data-uhr={amProjekt && eine ? "" : undefined}><Zeichen zustand={PSD[x.zustand]} />{amProjekt && eine ? (zeit ? <span>{zeit[0]}<span className="pdg-bis">–{zeit[1]}</span></span> : "?") : x.zahl}</b>
      {amProjekt && eine
        ? <span className="pdg-posten" aria-hidden="true">{eine.roh.posten.slice(0, 6).map((p, i) => <i key={i} data-da={p.person ? "" : undefined} />)}</span>
        : <><span className="pdg-anteil" aria-hidden="true">{["rot", "offen", "unbekannt", "ok", "ohne"].filter((z) => x.zaehler[z]).map((z) => <i key={z} data-psd-zustand={PSD[z]} style={{ "--n": x.zaehler[z] }} />)}</span><span className="pdg-lang">{std(x.stunden)}</span></>}
    </button>
  );
}

export function Gitter({ graph, k, modell, onMehr }) {
  const amProjekt = modell.zoom === "projekt";
  const tippen = (z, x) => (x.id ? k.waehlen(k.wahl === x.id ? null : x.id) : amProjekt ? onMehr() : k.zoomen("projekt", z.id));
  return (
    <div className="pdg-gitter" role="group" aria-label={modell.titel}>
      <span className="pdg-ecke" />
      {modell.tage.map((t) => <span key={t.iso} className="pdg-tag" data-heute={t.heute ? "" : undefined}><b>{t.kurz}</b>{t.tag.slice(0, 6)}</span>)}
      {modell.zeilen.map((z) => (
        <div key={z.id} className="pdg-zeile" data-licht={z.licht == null ? undefined : z.licht ? "ja" : "nein"}>
          <button type="button" className="pdg-name" onClick={() => (amProjekt ? k.waehlen(k.wahl === z.id ? null : z.id) : k.zoomen("projekt", z.id))}>
            <span>{z.name}</span><small>{anzahl(z.schichten, "Schicht", "Schichten")} mit {anzahl(z.einsaetze, "Einsatz", "Einsätzen")} · {std(z.stunden)}</small>
          </button>
          {z.zellen.map((c, i) => <span key={c.iso} className="pdg-zelle">{c.kacheln.map((x) => <Kachel key={x.ids[0]} graph={graph} x={x} amProjekt={amProjekt} zeile={z.name} tag={modell.tage[i]} gewaehlt={k.wahl} onClick={() => tippen(z, x)} />)}</span>)}
        </div>
      ))}
    </div>
  );
}
export const Legende = ({ amProjekt }) => (
  <ul className="pdg-legende" aria-label="Zeichen">
    {["rot", "offen", "unbekannt", "ok"].map((z) => <li key={z}><Zeichen zustand={PSD[z]} />{ZUSTAND[z].wort}</li>)}
    <li><span className="pdg-doppelt">2</span>doppelt verlangt oder zu knapp</li>
    {amProjekt ? <li>Uhrzeit: Beginn der Schicht</li> : null}
    {amProjekt ? <li><span className="pdg-posten"><i data-da="" /><i /></span>Posten besetzt, Posten frei</li> : <li>Zahl: Schichten an diesem Tag</li>}
  </ul>
);

function Weitere({ k, w }) {
  if (!w) return null;
  return <details><summary>{anzahl(w.zeilen, "weitere Zeile", "weitere Zeilen")}: {anzahl(w.schichten, "Schicht", "Schichten")} · {std(w.stunden)}</summary>
    <Liste name="Weitere Zeilen">{w.liste.map((z) => <Zeile key={z.id} name={z.name} wert={anzahl(z.schichten, "Schicht", "Schichten")} zustand={PSD[z.zustand]} onClick={() => k.zoomen("projekt", z.id)} />)}</Liste></details>;
}

function Arten({ graph, licht, an, setAn }) {
  const l = useMemo(() => artenLeiste(graph, { licht }), [graph, licht]);
  return (
    <ul className="pdg-arten" aria-label="Die Dinge der Woche">
      {l.map((a) => (
        <li key={a.art} data-leer={a.gelesen ? undefined : ""}><button type="button" aria-pressed={an === a.art} onClick={() => setAn(an === a.art ? null : a.art)}>
          <Form art={a.art} /><b>{a.gelesen ? a.zahl : a.ohneRecht ? NICHT_DEIN : NG}</b>{a.gelesen && a.zahl ? <Zeichen zustand={PSD[a.zustand]} /> : <span />}
          <small>{a.label}{a.zaehler.rot ? `, ${a.zaehler.rot} blockiert` : a.zaehler.offen ? `, ${a.zaehler.offen} offen` : ""}</small></button></li>))}
    </ul>
  );
}

const oeffnen = (k, id) => (id.startsWith("projekt:") ? k.zoomen("projekt", id) : k.waehlen(id));

function ArtListe({ graph, k, art }) {
  const [max, setMax] = useState(12);
  const l = useMemo(() => artListe(graph, art, { max }), [graph, art, max]);
  if (!l.gesamt) return <Leer titel={`Keine ${l.label} in dieser Woche`} />;
  return <Teil titel={l.label}><Liste name={l.label}>{l.eintraege.map((e) => <Zeile key={e.id} name={e.name} neben={e.grund || e.wort} wert={art === "schicht" || art === "lv" ? null : anzahl(e.schichten, "Schicht", "Schichten")} zustand={PSD[e.zustand]} gewaehlt={k.wahl === e.id} onClick={() => oeffnen(k, e.id)} />)}</Liste>
    {l.mehr ? <Knopf art="still" onClick={() => setMax(max + 40)}>{anzahl(l.mehr, "weiterer Eintrag", "weitere Einträge")}</Knopf> : null}</Teil>;
}

function KarteInnen({ graph, k }) {
  const [art, setArt] = useState(null);
  const licht = useMemo(() => lichtVon(graph, k.wahl), [graph, k.wahl]);
  const m = useMemo(() => kartenModell(graph, { licht }), [graph, licht]), alle = useMemo(() => dingeDerArt(graph, "schicht").map((d) => d.roh), [graph]);
  if (graph.welt.gelesen && graph.welt.gelesen.plan === false) return <Leer titel={`Wochenplan: ${NG}`}><p>Ohne Wochenplan zeigt die Karte keine Dinge.</p></Leer>;
  return <>
    <header className="pdg-kopf"><h2>Die Dinge der Woche</h2><p>{[graph.welt.kw, m.summe.text].filter(Boolean).join(" · ")}</p></header>
    {liste(graph.welt.unterwegs).length ? <p className="psd-satz" role="status">Wird noch gelesen: {graph.welt.unterwegs.join(", ")}.</p> : null}
    {licht ? null : <VierZahlen graph={graph} schichten={alle} />}
    <Arten graph={graph} licht={licht} an={art} setAn={setArt} />
    {art ? <ArtListe key={art} graph={graph} k={k} art={art} /> : null}
    {m.zeilen.length ? <><Gitter graph={graph} k={k} modell={m} /><Weitere k={k} w={m.weitere} /><Legende /></> : <Leer titel="Keine Schicht in dieser Woche" />}
  </>;
}
export const DingeKarte = ({ k }) => <Rahmen k={k} was="Die Dinge der Woche">{(g) => <KarteInnen graph={g} k={k} />}</Rahmen>;

// ------------------------------------------------------------
//  ZOOM PROJEKT
// ------------------------------------------------------------
const gliedZustand = (g) => (!g.gelesen ? "ungelesen" : g.verlust > 0 ? (g.nr === 3 ? "spaet" : "blockiert") : g.offen > 0 ? "spaet" : "ok");
const Kette = ({ kette }) => (
  <ol className="pdg-kette" data-quer="" aria-label="Kette der Stunde in diesem Projekt">
    {kette.map((g) => <li key={g.nr} className="pdg-glied" data-psd-zustand={gliedZustand(g)} data-engpass={g.engpass ? "" : undefined}>
      <b>{g.label}</b><span>{g.gelesen ? std(g.ist) : NG}</span>
      <small>{[g.soll != null ? `Soll ${std(g.soll)}` : null, g.verlust > 0 ? `${g.nr === 3 ? "noch nicht bestätigt" : "verloren"} ${std(g.verlust)}` : null, g.offen > 0 ? `offen ${std(g.offen)}` : null, g.geschaetzt ? "geschätzt" : null, profilName(g.profil)].filter(Boolean).join(" · ")}</small></li>)}
  </ol>
);

function LvZeile({ x }) {
  const a = x.anteil == null ? null : Math.min(1, x.anteil);
  return <div className="pdg-lv"><p><Zeichen zustand={PSD[x.zustand]} />{x.nr} {x.text}</p>
    <div className="psd-balken" role="img" aria-label={a == null ? `Verbrauch ${NG}` : `${menge(x.verbraucht, x.einheit)} von ${menge(x.soll, x.einheit)} verbraucht`} data-psd-zustand={a == null ? "ungelesen" : undefined} style={a == null ? undefined : { "--ist": a }}><i /></div>
    <small>{[`Rest ${menge(x.rest, x.einheit)} von ${menge(x.soll, x.einheit)}`, x.geplant != null ? `diese Woche noch ${std(x.geplant)}` : null, x.wort].filter(Boolean).join(" · ")}</small></div>;
}

function ProjektInnen({ graph, k }) {
  const id = k.zoom.id === "projekt:" ? "projekt:" : dingId(graph, "projekt", k.zoom.id);
  const p = useMemo(() => (id ? projektZoom(graph, id) : null), [graph, id]);
  const licht = useMemo(() => lichtVon(graph, k.wahl), [graph, k.wahl]);
  const [offen, setOffen] = useState(false);   // « 5 weitere » dans une case : toutes les Schichten une à une
  const m = useMemo(() => (id ? kartenModell(graph, { zoom: "projekt", projekt: id, licht, ...(offen ? { maxKacheln: 60 } : {}) }) : null), [graph, id, licht, offen]);
  const [alle, setAlle] = useState(false);
  const zurueck = <Weg k={k} teile={[["Unternehmen", "unternehmen", null], [p ? p.titel : "Ohne Projekt"]]} />;
  if (!m || (!p && !m.zeilen.length)) return <>{zurueck}<Leer titel="Dieses Projekt ist nicht im Plan der Woche"><p>Wähle ein anderes Projekt auf der Karte.</p><Knopf onClick={() => k.zoomen("unternehmen", null)}>Alle Projekte zeigen</Knopf></Leer></>;
  const karte = m.zeilen.length ? <Teil titel="Schichten"><Gitter graph={graph} k={k} modell={m} onMehr={() => setOffen(true)} /><Weitere k={k} w={m.weitere} /><Legende amProjekt /></Teil> : <Teil titel="Schichten"><Leer titel="Keine Schicht in dieser Woche" /></Teil>;
  if (!p) return <>{zurueck}<header className="pdg-kopf"><h2>{m.titel}</h2><p>{m.summe.text}</p></header>{karte}</>;
  const rot = p.schichten.filter((s) => s.zustand === "rot"), belegOffen = p.beleg.zeilen.filter((z) => z.zustand !== "ok");
  const lv = p.lv.positionen, zeigen = alle ? lv : lv.filter((x) => x.zustand !== "ok" && x.zustand !== "ohne").slice(0, 8), kurz = zeigen.length || alle ? zeigen : lv.slice(0, 3);
  return <>
    {zurueck}
    <header className="pdg-kopf"><h2>{p.titel}</h2><Zustand zustand={PSD[p.zustand]} wort={ZUSTAND[p.zustand].wort} />
      <p>{[p.kw, m.summe.text, p.huelle ? `Hülle der Woche ${std(p.huelle.stunden)}` : p.ohneProjekt || p.ohneRecht ? null : `Hülle der Woche: ${NG}`].filter(Boolean).join(" · ")}</p></header>
    <p className="pdg-antwort">{p.engpass ? `${p.engpass.text}.` : p.kette.some((g) => g.gelesen) ? rot.length ? `Noch ist keine Stunde verloren. Blockiert: ${anzahl(rot.length, "Schicht", "Schichten")}, ${std(rot.reduce((n, s) => n + (s.stunden || 0), 0))}` : "Hier geht diese Woche keine Stunde verloren." : `Kette der Stunde: ${NG}`}</p>
    <Teil titel={`Die Stunde dieses Projekts${p.zeitraum ? `, ${p.zeitraum}` : ""}`}><Kette kette={p.kette} />
      {p.huelle ? <Wert>Ganze Woche: {std(p.stunden)} im Plan, {std(p.huelle.stunden)} in der Hülle ({p.huelle.quelle}). {p.huelle.abstand >= 0 ? `Frei in der Hülle: ${std(p.huelle.abstand)}` : `Über der Hülle: ${std(-p.huelle.abstand)}`}</Wert> : null}</Teil>
    {karte}
    <div className="pdg-spalten">
      <Teil titel="LV und Nachtrag"><p className="psd-satz"><Zeichen zustand={PSD[p.nachtrag.zustand]} /> {p.nachtrag.text}</p>
        {p.lv.text ? <Wert>{p.lv.text}</Wert> : null}
        {kurz.map((x) => <LvZeile key={x.id} x={x} />)}
        {lv.length > kurz.length ? <Knopf art="still" onClick={() => setAlle(true)}>Alle {lv.length} Positionen zeigen</Knopf> : null}</Teil>
      <Teil titel="Nachweis rechtzeitig"><p className="psd-satz"><Zeichen zustand={PSD[p.beleg.zustand]} /> {p.beleg.text}</p>
        {belegOffen.length ? <Liste name="Leistungsnachweise">{belegOffen.slice(0, 12).map((z) => <Zeile key={z.id} name={z.name} neben={z.text} wert={z.stunden ? std(z.stunden) : null} zustand={PSD[z.zustand]} onClick={() => k.waehlen(z.id)} />)}</Liste> : null}
        {belegOffen.length > 12 ? <Wert>{anzahl(belegOffen.length - 12, "weitere Schicht", "weitere Schichten")} auf der Karte oben</Wert> : null}</Teil>
    </div>
  </>;
}
export const ProjektZoom = ({ k }) => <Rahmen k={k} was="Das Projekt">{(g) => <ProjektInnen key={k.zoom.id} graph={g} k={k} />}</Rahmen>;

// ------------------------------------------------------------
//  ZOOM SCHICHT
// ------------------------------------------------------------
/** Ouvre l'écran de l'app par la porte de la fenêtre ; sans elle, le dire. */
function useAppZiel() {
  const [nein, setNein] = useState(false);
  return [nein, (ziel) => { const f = handFenster(); setNein(!(f && typeof f.ziel === "function" && f.ziel(ziel) !== false)); }];
}
/** La fiche courte : quoi, quand, combien, ce qui manque, jusqu'à quand, qui. UNE action. */
function Lage({ s, zeigen }) {
  const [nein, auf] = useAppZiel(), l = s.lage; if (!l || l.ruhig) return null;
  return <section className="pdg-lage" data-art={l.art} aria-label="Was jetzt zählt">
    {l.leer ? <p className="pdg-antwort">{l.saetze.join(" ")}</p> : <><p className="pdg-lage-zeile"><Zeichen zustand="spaet" />{l.zeile}</p><p className="psd-satz">{l.saetze.slice(1).join(" ")}</p></>}
    <Gesten><Knopf art="haupt" onClick={() => (l.aktion.art === "wochenplan" ? auf({ view: "plan", weekTag: s.weekTag }) : zeigen(l.aktion.nr))}>{l.aktion.text}</Knopf></Gesten>
    {l.aktion.danach ? <Wert>{l.aktion.danach}</Wert> : null}{nein ? <p className="psd-satz" role="status">Der Wochenplan lässt sich von hier nicht öffnen. Bitte über das Menü öffnen.</p> : null}
  </section>;
}
/** Quatre comptes, jamais mélangés : un poste, un groupe de besoin, une personne, une heure. */
function VierZahlen({ graph, schichten }) {
  const z = useMemo(() => vierZahlen(schichten, { jetzt: graph.welt.jetzt ?? null, bedarfGelesen: !(graph.welt.gelesen && graph.welt.gelesen.bedarf === false) }), [graph, schichten]);
  const l = [["Posten ohne Person", z.posten], ["Funktionen ohne Person", z.gruppen], ["Personen ohne Zusage", z.personen], ["Stunden nicht gesichert", std(z.stunden)]];
  return <Teil titel={z.ab ? "Noch zu sichern, ab jetzt" : "Noch zu sichern"}><dl className="pdg-vier">{l.map(([n, w]) => <div key={n}><dt>{n}</dt><dd>{w == null ? NG : w}</dd></div>)}</dl></Teil>;
}

function Ersatz({ e, k, auf = false }) {
  const ort = useRef(null);
  useEffect(() => { const x = ort.current; if (!auf || !x) return; if (x.tagName === "DETAILS") x.open = true; const rolle = x.closest(".pl-blatt-i"); if (rolle) rolle.scrollTop += x.getBoundingClientRect().top - rolle.getBoundingClientRect().top; else x.scrollIntoView({ block: "nearest" });   // seulement le panneau, jamais la page
    const h = x.querySelector("button, summary"); if (h) h.focus({ preventScroll: true }); }, [auf]);
  // le geste est figé au moment du choix : après le Ja le poste porte déjà la nouvelle personne, le résultat et « Rückgängig » restent à l'écran
  const [geste, setGeste] = useState(null), wer = geste && geste.wer, aktionen = geste && geste.aktionen;
  const tippen = (p) => { const a = e.hand && ersatzAktion(e.hand, p); if (!a) { k.waehlen(`person:${p.person}`); return; } setGeste(wer && wer.person === p.person ? null : { wer: p, aktionen: [a] }); };   // sans case dans le plan : la personne se montre seulement
  const titel = e.offen ? `${e.funktion}: unbesetzt` : `${e.funktion}: ${e.jetzt}`;
  const inhalt = <>{e.fehlt ? <p className="psd-satz">{e.fehlt} steht im Plan, zählt hier aber nicht.</p> : null}<p className="psd-satz">{e.text}</p>
    {e.sofort.length ? <Liste name={`Sofort möglich für ${e.funktion}`}>{e.sofort.slice(0, 8).map((p) => <Zeile key={p.person} name={p.name} neben="in Regel und frei" zustand="ok" gewaehlt={!!wer && wer.person === p.person} onClick={() => tippen(p)} />)}</Liste> : null}
    {e.sofort.length > 8 ? <Wert>{anzahl(e.sofort.length - 8, "weitere Person", "weitere Personen")} sofort möglich</Wert> : null}
    {e.klaeren.length ? <details open={e.offen && !e.sofort.length}><summary>Nach Klärung: {anzahl(e.klaeren.length, "Person", "Personen")}</summary><Liste name={`Nach Klärung für ${e.funktion}`}>{e.klaeren.slice(0, 12).map((p) => <Zeile key={p.person} name={p.name} neben={p.gruende.join(", ") || "bitte klären"} zustand="spaet" gewaehlt={!!wer && wer.person === p.person} onClick={() => tippen(p)} />)}</Liste>{e.klaeren.length > 12 ? <Wert>{anzahl(e.klaeren.length - 12, "weitere Person", "weitere Personen")} nach Klärung möglich</Wert> : null}</details> : null}
    {aktionen && wer.gruende.length ? <p className="psd-satz" role="status">Vorher klären mit {wer.name}: {wer.gruende.join(", ")}</p> : null}
    {aktionen ? <Suspense fallback={<Laden />}><HandUebernehmen eingebettet titel={`${wer.name} springt ein`} aktionen={aktionen} onZu={() => setGeste(null)} /></Suspense> : e.hand ? <Suspense fallback={null}><HandGesten objekt={e.hand} /></Suspense> : null}</>;
  return e.offen ? <div ref={ort}><Teil titel={titel}>{inhalt}</Teil></div> : <details ref={ort} className="pdg-ersatz"><summary>{titel}, Ersatz zeigen</summary>{inhalt}</details>;
}

function SchichtInnen({ graph, k }) {
  const id = dingId(graph, "schicht", k.zoom.id), s = useMemo(() => (id ? schichtZoom(graph, id) : null), [graph, id]), [zeige, setZeige] = useState(null);
  if (!s) return <><Weg k={k} teile={[["Unternehmen", "unternehmen", null], ["Schicht"]]} /><Leer titel="Diese Schicht ist nicht im Plan der Woche"><Knopf onClick={() => k.zoomen("unternehmen", null)}>Alle Projekte zeigen</Knopf></Leer></>;
  const zeigen = (nr) => setZeige((z) => ({ nr, mal: (z ? z.mal : 0) + 1 }));
  const dinge = s.dinge.flatMap((d) => d.eintraege.map((e) => ({ ...e, label: d.label })));
  const doppelt = s.gruende.filter((g) => g.code === "geteilt");
  return <>
    <Lage s={s} zeigen={zeigen} />
    <Weg k={k} teile={[["Unternehmen", "unternehmen", null], ...(s.projekt ? [[s.projekt.name, "projekt", s.projekt.id]] : []), [`Schicht ${s.wann}`]]} />
    <header className="pdg-kopf"><h2>{s.titel}</h2><Zustand zustand={PSD[s.zustand]} wort={ZUSTAND[s.zustand].wort} /><p>{s.wann} · {s.zeit === NG ? `Zeit: ${NG}` : s.zeit} · {std(s.stunden)}</p></header>
    <Liste name="Kurz">
      <Zeile name={s.gedeckt.text} zustand={PSD[s.gedeckt.zustand]} />
      <Zeile name={s.bestaetigt.text} zustand={PSD[s.bestaetigt.zustand]} />
      {doppelt.map((g) => <Zeile key={g.ding + g.text} name={g.text} zustand="blockiert" onClick={() => k.waehlen(g.ding)} />)}
    </Liste>
    <div className="pdg-spalten">
      <Teil titel={`Bedingungen: ${s.bedingungenGruen} von ${s.bedingungen.length - s.bedingungen.filter((b) => b.zustand === "ohne").length} gesichert`}><Liste name="Bedingungen">{s.bedingungen.map((b) => <Zeile key={b.key} name={b.label} neben={b.text} wert={profilName(b.profil)} zustand={PSD[b.zustand]} onClick={b.zustand === "ohne" ? undefined : () => k.waehlen(`bed.${b.key}`)} />)}</Liste></Teil>
      <Teil titel="Besetzung und Ersatz">{s.ersatz.length ? s.ersatz.map((e) => <Ersatz key={e.nr} e={e} k={k} auf={zeige && zeige.nr === e.nr ? zeige.mal : 0} />) : <p className="psd-satz">Posten: {NG}</p>}</Teil>
      <Teil titel="Der Weg dieser Stunden"><ol className="pdg-kette">{s.weg.map((w) => <li key={w.nr} className="pdg-glied" data-psd-zustand={PSD[w.zustand]}><b>{w.label}</b><span>{w.text}</span>
        {w.verlustStunden > 0 || w.offenStunden > 0 ? <small>{[w.verlustStunden > 0 ? `${w.nr === 3 ? "noch nicht bestätigt" : "verloren"} ${std(w.verlustStunden)}` : null, w.offenStunden > 0 ? `offen ${std(w.offenStunden)}` : null].filter(Boolean).join(" · ")}</small> : null}</li>)}</ol></Teil>
      <Teil titel="Was dazugehört"><Liste name="Was dazugehört">
        {s.lv.map((x) => <Zeile key={x.id} name={x.name} neben="LV-Position" zustand={PSD[x.zustand]} onClick={() => k.waehlen(x.id)} />)}
        {s.leute.map((p, i) => <Zeile key={p.id + i} name={p.name} neben={p.funktion} zustand={PSD[p.zustand]} onClick={() => k.waehlen(p.id)} />)}
        {dinge.map((d) => <Zeile key={d.id} name={d.name} neben={d.label} zustand={PSD[d.zustand]} onClick={() => k.waehlen(d.id)} />)}
        <Zeile name={s.ln.id ? "Leistungsnachweis" : s.ln.text} neben={s.ln.id ? s.ln.text : null} zustand={PSD[s.ln.zustand]} onClick={s.ln.id ? () => k.waehlen(s.ln.id) : undefined} /></Liste></Teil>
    </div>
  </>;
}
export const SchichtZoom = ({ k }) => <Rahmen k={k} was="Die Schicht">{(g) => <SchichtInnen key={k.zoom.id} graph={g} k={k} />}</Rahmen>;

// ------------------------------------------------------------
//  ABHÄNGIGKEITEN
// ------------------------------------------------------------
function Konflikt({ graph, k, x }) {
  const z = zeitleiste(graph, x);
  return <section className="pdg-konflikt"><button type="button" onClick={() => k.waehlen(x.ding)}><Form art={x.art} />{x.name}</button>
    <p className="psd-satz">{x.text} {std(x.std)} betroffen.</p>
    {z ? <ol className="pdg-leiste" aria-label="Zur selben Zeit">{z.balken.map((b) => <li key={b.id}><button type="button" onClick={() => k.zoomen("schicht", b.id)}><span>{b.name} · {b.wann}{b.zeit ? `, ${b.zeit}` : ""}</span><i style={{ "--l": b.links, "--b": b.breite }} /></button></li>)}</ol> : null}</section>;
}

function AbhInnen({ graph, k }) {
  const g = useMemo(() => geteiltSicht(graph), [graph]), [max, setMax] = useState(8);
  const id = k.wahl && graph.dinge.has(k.wahl) ? k.wahl : null, a = useMemo(() => (id ? abhaengigkeitenVon(graph, id) : null), [graph, id]);
  return <>
    <header className="pdg-kopf"><h2>Was hängt woran?</h2><p>{graph.welt.kw}</p></header>
    {a ? <Teil titel={`Wenn ${a.name} fehlt`}><p className="pdg-antwort">{a.text}</p>
      <div className="pdg-spalten">
        <div>{a.schichten.length && a.art !== "schicht" ? <Liste name="Betroffene Schichten">{a.schichten.slice(0, 20).map((s) => <Zeile key={s.id} name={s.name} neben={s.zeit} wert={std(s.stunden)} zustand={PSD[s.zustand]} onClick={() => k.zoomen("schicht", s.id)} />)}</Liste> : null}
          {a.schichten.length > 20 ? <Wert>{anzahl(a.schichten.length - 20, "weitere Schicht", "weitere Schichten")}</Wert> : null}</div>
        <div>{a.braucht.map((b) => <Liste key={b.art} name={b.label}>{b.eintraege.slice(0, 12).map((e) => <Zeile key={e.id} name={e.name} neben={ART[b.art].eins} zustand={PSD[e.zustand]} onClick={() => k.waehlen(e.id)} />)}</Liste>)}</div>
      </div><Gesten><Knopf onClick={() => k.waehlen(null)}>Auswahl aufheben</Knopf></Gesten></Teil> : <p className="psd-satz">Tippe auf ein Ding: du siehst, welche Schichten und Stunden daran hängen.</p>}
    <Teil titel="Doppelt verlangt"><p className="pdg-antwort">{g.text}</p>
      {g.konflikte.slice(0, max).map((x) => <Konflikt key={x.ding + x.kurz} graph={graph} k={k} x={x} />)}
      {g.konflikte.length > max ? <Knopf art="still" onClick={() => setMax(max + 20)}>{anzahl(g.konflikte.length - max, "weiterer Konflikt", "weitere Konflikte")}</Knopf> : null}
      {g.nichtGelesen.length ? <Wert>{g.nichtGelesen.join(", ")}: {NG}. Dort kann ein Konflikt fehlen.</Wert> : null}</Teil>
    {g.geteilt.length ? <Teil titel="Mehrfach eingeplant, ohne Konflikt"><details><summary>{anzahl(g.geteilt.length, "Ding", "Dinge")}</summary>
      <Liste name="Mehrfach eingeplant">{g.geteilt.slice(0, 40).map((x) => <Zeile key={x.ding} name={x.name} neben={x.orte.slice(0, 3).join(", ") + (x.orte.length > 3 ? ` und ${x.orte.length - 3} weitere` : "")} wert={x.kurz} zustand="ok" onClick={() => k.waehlen(x.ding)} />)}</Liste>
      {g.geteilt.length > 40 ? <Wert>{g.geteilt.length - 40} weitere</Wert> : null}</details></Teil> : null}
  </>;
}
export const Abhaengigkeiten = ({ k }) => <Rahmen k={k} was="Die Abhängigkeiten">{(g) => <AbhInnen graph={g} k={k} />}</Rahmen>;

// ------------------------------------------------------------
//  DINGELICHT — en tête de la fiche : ce que l'objet touché allume
// ------------------------------------------------------------
export function LichtInnen({ graph, k }) {
  const hand = useMemo(() => handObjekt(graph, k.wahl), [graph, k.wahl]);
  const a = useMemo(() => anleuchten(graph, k.wahl), [graph, k.wahl]), d = a ? graph.dinge.get(a.id) : null;
  if (!a) return null;
  const eigen = a.art === "schicht" ? new Map(bedingungenVon(d).map((b) => [b.key, b])) : null, lage = a.art === "schicht" ? schichtLage(d.roh, { jetzt: graph.welt.jetzt ?? null }) : null, lv = a.art === "schicht" ? a.dinge.filter((x) => x.startsWith("lv:")).map((x) => graph.dinge.get(x)) : [];
  const an = new Map(a.glieder.map((g) => [g.nr, g.wie])), bed = new Map(a.bedingungen.map((b) => [b.key, b]));
  const projekt = a.dinge.find((x) => x.startsWith("projekt:")), ziel = a.art === "schicht" ? ["schicht", a.id, "Ganze Schicht zeigen"] : a.art === "projekt" ? ["projekt", a.id, "Ganzes Projekt zeigen"] : a.art === "ln" && a.schichten[0] ? ["schicht", a.schichten[0], "Schicht zeigen"] : (a.art === "lv" || a.art === "baustelle") && projekt ? ["projekt", projekt, "Projekt zeigen"] : null;
  return <>
    <header className="pdg-kopf"><h2><Form art={a.art} />{a.name}</h2><Zustand zustand={PSD[a.zustand]} wort={ZUSTAND[a.zustand].wort} /></header>
    {lage && !lage.ruhig ? <p className="pdg-lage-zeile"><Zeichen zustand={lage.leer ? "blockiert" : "spaet"} />{lage.zeile}</p> : null}
    {d.gruende.length ? <Liste name="Warum">{d.gruende.slice(0, 6).map((g, i) => <Zeile key={i} name={g.text} neben={profilName(g.profil)} zustand={PSD[g.zustand]} />)}</Liste> : null}
    {d.ungelesen && d.ungelesen.length ? <Wert>{d.ungelesen.join(", ")}: {NG}</Wert> : null}
    <Teil titel="Glieder der Kette"><ul className="pdg-licht">{GLIEDER.map((g) => <li key={g.nr} data-wie={an.get(g.nr)}>{g.nr} {g.label}</li>)}</ul></Teil>
    <Teil titel="Bedingungen"><ul className="pdg-licht">{BEDINGUNGEN.map((b) => { const x = bed.get(b.key); return <li key={b.key} data-wie={x ? x.wie : undefined}>{x || eigen ? <Zeichen zustand={PSD[(eigen ? eigen.get(b.key) : x).zustand]} /> : null}{b.label}{eigen ? <small>{eigen.get(b.key).wort}</small> : null}</li>; })}</ul></Teil>
    {lv.length ? <Teil titel="LV-Position"><Liste name="LV-Position">{lv.map((x) => <Zeile key={x.id} name={x.name} zustand={PSD[x.zustand]} onClick={() => k.waehlen(x.id)} />)}</Liste></Teil> : null}
    <Teil titel="Zuständig"><ul className="pdg-licht">{a.profile.map((p) => <li key={p.key} data-wie={p.wie}>{profilName(p.key)}</li>)}</ul></Teil>
    <Teil titel="Abläufe">{a.ablaeufe.text ? <p className="psd-satz">{a.ablaeufe.text}</p> : <Liste name="Laufende Abläufe">{a.ablaeufe.laufend.slice(0, 8).map((v) => <Zeile key={v.id} name={v.titel} zustand={PSD[v.zustand]} />)}</Liste>}</Teil>
    <Gesten>{ziel && !(k.zoom && k.zoom.stufe === ziel[0] && k.zoom.id === ziel[1]) ? <Knopf art="haupt" onClick={() => k.zoomen(ziel[0], ziel[1])}>{ziel[2]}</Knopf> : null}
      {k.sicht !== "abhaengigkeiten" ? <Knopf onClick={() => k.sichtSetzen("abhaengigkeiten")}>Was hängt daran?</Knopf> : null}</Gesten>
    {hand ? <Teil titel="Hier erledigen"><Suspense fallback={<Laden />}><HandGesten objekt={hand} /></Suspense></Teil> : null}
  </>;
}
/** Un point qui n'est pas un objet (un maillon, un profil) : rien à dire ici, sa fiche est à une autre fenêtre. */
export function DingeLicht({ k }) {
  if (!k.wahl || !/^(projekt|lv|baustelle|schicht|person|fahrzeug|unterkunft|material|nachweis|ln):/.test(k.wahl)) return null;
  return <Rahmen k={k} was="Die Verbindungen">{(g) => <LichtInnen graph={g} k={k} />}</Rahmen>;
}
