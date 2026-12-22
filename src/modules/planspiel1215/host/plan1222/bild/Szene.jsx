// ============================================================
//  PLANSPIEL 1222 · bild/ — LA PAGE de la scène : fil d'Ariane (4 niveaux), bascule Netz / Abhängigkeiten, 4 tuiles, la carte
//  (Karte.jsx) et les places des autres morceaux (register.js). Un contexte `k` pour tous ; rien n'est lu ni écrit ici.
// ============================================================
import { Component, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Fiche from "./Fiche.jsx";
import { modelleSammeln, standSammeln, teileFuer } from "../register.js";
import { beiLesung } from "./lesung.js";
import { szeneModell, zwillingAus, verbunden, STUFEN, PROFIL_NAME, KREIS } from "./modell.js";
import Karte, { Lampe } from "./Karte.jsx";
import { ProjektStreifen, ProjektEbene, ProfilEbene, SchichtEbene, Verbindungen } from "./Ebenen.jsx";

class Wand extends Component {
  constructor(p) { super(p); this.state = { tot: false }; }
  static getDerivedStateFromError() { return { tot: true }; }
  componentDidCatch(e) { console.error(e); }
  render() { return this.state.tot ? <p className="p22-leer">Dieser Teil lädt gerade nicht.</p> : this.props.children; }
}
export function Platz({ name, k, sonst = null }) {
  const L = teileFuer(name); if (!L.length) return sonst;
  return L.map(({ id, Teil }) => <Wand key={id}><Suspense fallback={null}><div className={`p22-teil t-${id}`} data-teil={id}><Teil k={k} /></div></Suspense></Wand>);
}

const STUFE_WORT = { unternehmen: "Unternehmen", projekt: "Projekt", profil: "Profil", schicht: "Schicht" };
const seite = () => (typeof window !== "undefined" && window.PL_SEITE) || null;

function useSchmal(ref) {
  const [s, setS] = useState(() => typeof window !== "undefined" && window.innerWidth < 760);
  useEffect(() => { const el = ref.current; if (!el || typeof ResizeObserver !== "function") return undefined; const ro = new ResizeObserver(([e]) => setS(e.contentRect.width < 700)); ro.observe(el); return () => ro.disconnect(); }, [ref]);
  return s;
}

export default function Szene({ app, fichePlatz = null }) {
  const ref = useRef(null), schmal = useSchmal(ref), kopfRef = useRef(null);
  const [rev, setRev] = useState(0), [pfad, setPfad] = useState([{ stufe: "unternehmen", id: null }]), [wahl, setWahl] = useState(null), [sicht, setSicht] = useState("netz");
  useEffect(() => beiLesung(() => setRev((x) => x + 1)), []);
  // le panneau « Betrieb » arrive après la première lecture (lecture du journal) : relu une fois plus tard
  useEffect(() => { const t = setTimeout(() => setRev((x) => x + 1), 6000); return () => clearTimeout(t); }, []);
  const stand = useMemo(() => {
    const s = app.planStand || standSammeln(app); if (!s) return null;
    if (s.zwilling) return s; let z; try { z = zwillingAus(app.fluss); } catch { z = null; }
    return z ? { ...s, zwilling: z } : s;
  }, [app, rev]);   // eslint-disable-line react-hooks/exhaustive-deps -- rev : une nouvelle lecture
  const liest = !stand && !app.lesen, zoom = pfad[pfad.length - 1], projekt = (pfad.find((p) => p.stufe === "projekt") || {}).id || null;
  const modell = useMemo(() => szeneModell(stand, { projekt: zoom.stufe === "projekt" ? zoom.id : null }), [stand, zoom]);

  const k = useMemo(() => {
    const oeffnen = (id, reiter) => { const S = seite(); if (S && S.oeffne) S.oeffne(id, reiter); };
    const zoomen = (stufe, id = null) => { setWahl(null); setPfad((alt) => { const i = STUFEN.indexOf(stufe), rest = alt.filter((p) => STUFEN.indexOf(p.stufe) < i); return stufe === "unternehmen" ? [{ stufe, id: null }] : [...rest, { stufe, id }]; }); };
    return { app, profil: app.profil, stand, gelesen: !!stand, liest, zoom, projekt, wahl, sicht, schmal, oeffnen, zoomen, sichtSetzen: setSicht,
      waehlen: (id, ziel) => { const kreis = KREIS.find((x) => x.id === id); setWahl((alt) => (alt === id ? null : id)); if (id && id !== wahl) oeffnen(ziel || (kreis && kreis.ziel) || id); },
      innen: (id) => { const S = seite(); return !!(S && S.innen && S.innen(id)); }, frage: (n) => { const S = seite(); if (S && S.frage) S.frage(n, true); }, neu: () => setRev((x) => x + 1) };
  }, [app, stand, liest, zoom, projekt, wahl, sicht, schmal]);
  const zusatz = useMemo(() => modelleSammeln(k), [k]);
  const linien = useMemo(() => { const L = [...verbunden(modell, wahl), ...zusatz.linien.filter((l) => !wahl || l.von === wahl || l.nach === wahl)]; return L.map((l) => ({ ...l, von: ortVon(l.von, modell), nach: ortVon(l.nach, modell) })).filter((l) => l.von !== l.nach); }, [modell, wahl, zusatz]);
  const K = { ...k, linien };

  const nameVon = (p) => (p.stufe === "projekt" ? ((stand && stand.projekte) || []).find((x) => x.id === p.id)?.name || "Projekt" : p.stufe === "profil" ? PROFIL_NAME[p.id] || "Profil"
    : p.stufe === "schicht" ? (((stand && stand.schichten) || []).find((x) => x.id === p.id) || {}).baustelle || "Schicht" : "Unternehmen");
  const aufZurueck = (e) => { if (e.key !== "Escape") return; if (wahl) { e.stopPropagation(); setWahl(null); } else if (pfad.length > 1) { e.stopPropagation(); setPfad(pfad.slice(0, -1)); } };
  useEffect(() => { if (pfad.length > 1 && kopfRef.current) { kopfRef.current.focus({ preventScroll: true }); if (ref.current.getBoundingClientRect().top < 0) ref.current.scrollIntoView({ block: "start" }); } }, [pfad]);
  // la fiche de la ville fermée par son propre bouton : le point n'est plus choisi
  const gehoert = useRef(false);
  useEffect(() => { const PL = window.PL; if (gehoert.current || !PL || !PL.auf) return; gehoert.current = true; PL.auf("blatt", (id, zeile) => { if (!id && zeile == null) setWahl(null); }); }, [rev]);
  // un point choisi pendant que la ville démarrait : sa fiche s'ouvre dès qu'elle est là
  useEffect(() => { if (fichePlatz && wahl) k.oeffnen((KREIS.find((x) => x.id === wahl) || {}).ziel || wahl); }, [fichePlatz]);   // eslint-disable-line react-hooks/exhaustive-deps -- à l'arrivée de la ville seulement

  const gross = zoom.stufe === "unternehmen" || zoom.stufe === "projekt";
  const kacheln = <ul className="p22-kacheln" aria-label="Lage auf einen Blick">{modell.kacheln.map((c) => <li key={c.id}>
      {c.ziel ? <button type="button" className={`p22-kachel z-${c.zustand || "nix"}`} onClick={() => k.waehlen(c.ziel)}><KachelInhalt c={c} liest={liest} /></button> : <div className={`p22-kachel z-${c.zustand || "nix"}`}><KachelInhalt c={c} liest={liest} /></div>}</li>)}</ul>;   // au téléphone : après la chaîne (la Lage commence par la Kette der Stunde)
  return <section ref={ref} className={`p22${schmal ? " schmal" : ""}`} data-plan1222-szene={zoom.stufe} aria-label="Der Betrieb als Regelkreis" onKeyDown={aufZurueck}>
    <div className="p22-leiste">
      <nav aria-label="Ebene"><ol className="p22-pfad">{pfad.map((p, i) => { const letzter = i === pfad.length - 1; return <li key={p.stufe}>
        {letzter ? <span ref={kopfRef} tabIndex={-1} aria-current="page">{i ? <small>{STUFE_WORT[p.stufe]}</small> : null}{nameVon(p)}</span> : <button type="button" onClick={() => setPfad(pfad.slice(0, i + 1))}>{nameVon(p)}</button>}</li>; })}</ol></nav>
      <div className="p22-um" role="group" aria-label="Sicht">{[["netz", "Netz"], ["abhaengigkeiten", "Abhängigkeiten"]].map(([id, t]) => <button key={id} type="button" aria-pressed={sicht === id} className={sicht === id ? "an" : ""} onClick={() => setSicht(id)}>{t}</button>)}</div>
    </div>
    {gross && !schmal ? kacheln : null}
    <Platz name="kopf" k={K} />
    {zoom.stufe === "unternehmen" ? <><Karte k={K} modell={modell} zusatz={zusatz} stand={stand} kacheln={schmal ? kacheln : null} />
      {sicht === "abhaengigkeiten" ? <Platz name="abhaengigkeiten" k={K} sonst={<Verbindungen k={K} modell={modell} />} /> : null}<ProjektStreifen k={K} stand={stand} /><Platz name="unter_kette" k={K} /></> : null}
    {zoom.stufe === "projekt" ? <><Karte k={K} modell={modell} zusatz={zusatz} stand={stand} kacheln={schmal ? kacheln : null} /><Platz name="projekt" k={K} sonst={<ProjektEbene k={K} modell={modell} />} /></> : null}
    {zoom.stufe === "profil" ? <Platz name="profil" k={K} sonst={<ProfilEbene k={K} stand={stand} />} /> : null}
    {zoom.stufe === "schicht" ? <Platz name="schicht" k={K} sonst={<SchichtEbene k={K} stand={stand} />} /> : null}
    <Platz name="unten" k={K} />
    {fichePlatz && wahl ? createPortal(<div className="p22 p22-fiche"><Fiche k={K} modell={modell} schliessen={() => { setWahl(null); try { window.PL.blatt.schliessen(); } catch { /* ville pas prête */ } }}><Platz name="fiche" k={K} /></Fiche></div>, fichePlatz) : null}
  </section>;
}
const KachelInhalt = ({ c, liest }) => <><span><Lampe z={c.zustand} />{c.titel}</span><b className={/nicht gelesen/.test(c.wert) ? "nix" : ""}>{liest ? "wird gelesen" : c.wert}</b><small>{liest ? "Einen Moment …" : c.text}</small></>;
/** Un profil n'a pas d'encadré à lui sur la carte : ses lignes partent de son maillon, de sa condition ou de son élément. */
function ortVon(id, modell) { if (!/^prof\./.test(id || "")) return id; const p = id.slice(5); return (modell.glieder.find((g) => g.profile.includes(p)) || modell.bedingungen.find((b) => b.profile.includes(p)) || modell.kreis.find((e) => e.profile.includes(p)) || { id }).id; }
