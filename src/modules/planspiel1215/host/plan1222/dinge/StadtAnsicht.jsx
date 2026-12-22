// ============================================================
//  PLANSPIEL · PLAN 1222 · DINGE — LES VUES DANS LES PANNEAUX DE LA VILLE (stadt.js les monte) :
//   · question « Baustellen »            StadtWoche : la semaine, le projet, la Schicht, « Was hängt woran? »
//   · fiche d'une maison de Baustelle    StadtBaustelle : ses Schichten, son projet
//   · fiche d'une gare, d'une condition, d'un profil   StadtOrt : les Schichten arrêtées LÀ
//  `stadt` = { wahl, zoom, sicht, setzen(x), licht(id) , woche() } : l'état gardé hors de React, la ville repeint ses panneaux souvent.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react";
import { Knopf, Gesten, Liste, Zeile, Reiter, Teil, Leer } from "../design/Bauteile.jsx";
import { PSD, NG, std, anzahl, did } from "./_form.js";
import { DingeKarte, ProjektZoom, SchichtZoom, Abhaengigkeiten, LichtInnen, Rahmen, Gitter, Legende } from "./DingeAnsicht.jsx";
import { kartenModell, lichtMenge } from "./karte.js";
import { anleuchten, nachbarnVon } from "./graph.js";
import { dingeAmOrt, namenAmHaus, zahlAmGlied } from "./stadtModell.js";

/** Le contexte `k` des vues, branché sur la ville. */
function useK(stadt) {
  const [, neu] = useState(0), S = stadt.zustand, setzen = (x) => { Object.assign(S, x); neu((n) => n + 1); };
  return { app: stadt.app, profil: stadt.profil, stand: stadt.stand(), montag: stadt.montag(), zoom: S.zoom, wahl: S.wahl, sicht: S.sicht, schmal: true, neu: () => stadt.licht(S.wahl),
    waehlen: (id) => { if (id && /^(g[1-7]|bed\.|prof\.)/.test(id)) { stadt.oeffnen(id); return; } setzen({ wahl: id }); stadt.licht(id); },
    zoomen: (stufe, id) => { stadt.merken(); setzen({ zoom: { stufe, id }, sicht: "netz", wahl: stufe === "unternehmen" ? null : id }); stadt.licht(stufe === "unternehmen" ? null : id); },
    sichtSetzen: (sicht) => setzen({ sicht }), auffrischen: () => neu((n) => n + 1) };
}
const Gewaehlt = ({ k }) => (k.wahl && !(k.zoom.id === k.wahl) ? <Rahmen k={k} was="Die Verbindungen">{(g) => (g.dinge.has(k.wahl) ? <section className="pdg-wahl" aria-label="Gewählt"><LichtInnen graph={g} k={k} /><Gesten><Knopf art="still" onClick={() => k.waehlen(null)}>Auswahl aufheben</Knopf></Gesten></section> : null)}</Rahmen> : null);

/** Un autre zoom ou un autre choix commence en haut du panneau ; une simple relecture ne bouge rien. */
function useAnfang(...was) {
  const ref = useRef(null), alt = useRef(was.join("|")), jetzt = was.join("|");
  useEffect(() => { if (alt.current === jetzt) return; alt.current = jetzt; const i = ref.current && ref.current.closest(".pl-blatt-i"); if (i) i.scrollTop = 0; }, [jetzt]);
  return ref;
}
export function StadtWoche({ stadt }) {
  const k = useK(stadt), Vue = k.sicht === "abhaengigkeiten" ? Abhaengigkeiten : k.zoom.stufe === "projekt" ? ProjektZoom : k.zoom.stufe === "schicht" ? SchichtZoom : DingeKarte;
  const ref = useAnfang(k.sicht, k.zoom.id, k.wahl);
  return <div ref={ref}>
    {(stadt.zustand.weg || []).length ? <Gesten><Knopf art="still" onClick={() => { stadt.zurueck(); k.auffrischen(); }}>Zurück</Knopf></Gesten> : null}
    <Reiter name="Ansicht" liste={[{ id: "netz", name: "Karte der Woche" }, { id: "abhaengigkeiten", name: "Was hängt woran?" }]} an={k.sicht} onWahl={k.sichtSetzen} />
    {k.sicht === "netz" ? <Gewaehlt k={k} /> : null}<Vue k={k} />
  </div>;
}

function BauInnen({ graph, k, stadt, bau }) {
  const namen = useMemo(() => namenAmHaus(graph, stadt.tafel(), bau), [graph, stadt, bau]);
  const licht = k.wahl && graph.dinge.has(k.wahl) && !k.wahl.startsWith("baustelle:") ? lichtMenge(anleuchten(graph, k.wahl)) : null;
  if (graph.welt.gelesen.plan === false) return <Leer titel={`Wochenplan: ${NG}`} />;
  if (!namen.length) return <p className="psd-satz">{graph.welt.kw}: keine Schicht auf dieser Baustelle.</p>;
  const m = kartenModell(graph, { baustellen: namen, licht, maxKacheln: 60 });
  const projekte = [...new Set(namen.flatMap((n) => nachbarnVon(graph, did("baustelle", n), "projekt")))].filter((x) => x.startsWith("projekt:")).map((x) => graph.dinge.get(x));
  return <><p className="psd-satz">{graph.welt.kw} · {m.summe.text}</p><Gitter graph={graph} k={k} modell={m} onMehr={() => {}} /><Legende amProjekt />
    {projekte.length ? <Liste name={projekte.every((p) => p.roh.nurOrt) ? "Baustelle" : "Projekt"}>{projekte.map((p) => <Zeile key={p.id} name={p.name} neben={p.roh.ohneRecht ? "Kette dieser Baustelle" : p.roh.ohneProjekt ? "Kein Projekt zugeordnet: Kette dieser Baustelle" : "Ganzes Projekt: Kette, LV, Nachtrag"} wert={std(p.stunden)} zustand={PSD[p.zustand]} onClick={() => k.zoomen("projekt", p.id)} />)}</Liste> : null}</>;
}
export function StadtBaustelle({ stadt, id }) {
  const k0 = useK(stadt), k = { ...k0, zoom: { stufe: "unternehmen", id: null }, zoomen: (stufe, x) => { stadt.merken(); stadt.woche({ zoom: { stufe, id: x }, wahl: x }); }, sichtSetzen: (sicht) => { stadt.merken(); stadt.woche({ sicht }); } };
  return <Teil titel="Schichten und was sie brauchen"><Gewaehlt k={k} /><Rahmen k={k} was="Die Schichten">{(g) => <BauInnen graph={g} k={k} stadt={stadt} bau={id} />}</Rahmen></Teil>;
}

function OrtInnen({ graph, k, ort }) {
  const [max, setMax] = useState(/^g[2-5]$/.test(ort) ? 3 : 6), l = useMemo(() => dingeAmOrt(graph, ort), [graph, ort]);
  if (!l || graph.welt.gelesen.plan === false) return <p className="psd-satz">Wochenplan: {NG}.</p>;
  const gl = /^g([2-5])$/.exec(ort), z = gl ? zahlAmGlied(graph, Number(gl[1])) : null, teil = (x, wort) => (x.n ? `${anzahl(x.n, "Einsatz", "Einsätze")} (${std(x.stunden)}) ${wort}` : null);
  const satz = z && !z.gelesen ? [`Stunden an diesem Bahnhof ${NG}. Der Stand je Schicht`, null] : z ? [[teil(z.verloren, gl[1] === "3" ? "noch nicht bestätigt" : "verloren"), teil(z.offen, "offen")].filter(Boolean).join(", ") || (gl[1] === "3" ? "alles bestätigt" : "nichts verloren, nichts offen"), teil(z.danach, "hängen noch")] : null;
  if (gl) l.sort((a, b) => (b.frueher ? 1 : 0) - (a.frueher ? 1 : 0));   // d'abord les Schichten que la gare compte
  if (!l.length) return <p className="psd-satz">{graph.welt.kw}: hier wartet keine Schicht.</p>;
  return <>{satz ? <p className="psd-satz">{!z.gelesen ? "" : z.text ? `Wie am Bahnhof, ${z.text}: ` : `${graph.welt.kw}: `}{satz[0]}.{satz[1] ? ` Danach in dieser Woche: ${satz[1]}.` : ""}</p>
    : <p className="psd-satz">Im Plan der ganzen Woche: {anzahl(l.length, "Schicht", "Schichten")} mit {std(l.reduce((n, x) => n + Math.round((x.stunden || 0) * 60), 0) / 60)} nicht in Ordnung.{/^bed/.test(ort) ? " Oben an der Brücke zählen nur gemeldete Fälle." : ""}</p>}
    {gl && gl[1] === "3" ? <p className="psd-satz">{z.frei.n ? `Ohne Person: ${anzahl(z.frei.n, "Einsatz", "Einsätze")} (${std(z.frei.stunden)}), Ersatz fehlt. ` : ""}Eine späte Antwort ist keine verlorene Stunde: der Posten bleibt besetzt.</p> : null}
    <Liste name="Schichten">{l.slice(0, max).map((x) => <Zeile key={x.id} name={x.name} neben={x.text} wert={x.stunden == null ? null : std(x.stunden)} zustand={PSD[x.zustand]} gewaehlt={k.wahl === x.id} onClick={() => k.zoomen("schicht", x.id)} />)}</Liste>
    {l.length > max ? <Knopf art="still" onClick={() => setMax(max + 30)}>{anzahl(l.length - max, "weitere Schicht", "weitere Schichten")}</Knopf> : null}</>;
}
export function StadtOrt({ stadt, id }) {
  const k0 = useK(stadt), k = { ...k0, zoomen: (stufe, x) => { stadt.merken(); stadt.woche({ zoom: { stufe, id: x }, wahl: x }); } };
  return <Teil titel="Welche Schichten hängen hier?"><Rahmen k={k} was="Die Schichten">{(g) => <OrtInnen graph={g} k={k} ort={id} />}</Rahmen></Teil>;
}
