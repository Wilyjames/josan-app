// ============================================================
//  PLANSPIEL 1222 · bild/ — LES MORCEAUX DU REGISTRE DANS LES PANNEAUX D'AUJOURD'HUI. Aucune page à part :
//   · fiche                     dans la fiche à droite, au-dessus de son contenu (qui reste), en tête de « Was ist das? » ;
//   · kopf, unter_kette, projekt, profil, schicht, abhaengigkeiten, unten   sous la ville, en bas de page.
//  Un choix allume la ville : maillons, conditions et profils liés (T1). Une lecture nouvelle redonne tout (T4).
// ============================================================
import { Component, Suspense, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { modelleSammeln, teileFuer } from "../register.js";
import { beiLesung } from "./lesung.js";
import { lichtVon, stadtOrt } from "./licht.js";

class Wand extends Component {
  constructor(p) { super(p); this.state = { tot: false }; }
  static getDerivedStateFromError() { return { tot: true }; }
  componentDidCatch(e) { console.error(e); }
  render() { return this.state.tot ? <p className="p22-leer">Dieser Teil lädt gerade nicht.</p> : this.props.children; }
}
function Platz({ name, k, teile }) {
  return teileFuer(name, teile).map(({ id, Teil }) => <Wand key={id}><Suspense fallback={null}><div className={`p22-teil t-${id}`} data-teil={id}><Teil k={k} /></div></Suspense></Wand>);
}
const STUFE_WORT = { projekt: "Projekt", profil: "Profil", schicht: "Schicht" };
const seite = () => window.PL_SEITE || null, karte = () => (window.PL && window.PL.karte) || null;

export default function Plaetze({ app, standVon, ficheDiv, teile }) {
  const [rev, setRev] = useState(0), [wahl, setWahl] = useState(null), [zoom, setZoom] = useState({ stufe: "unternehmen", id: null }), [sicht, setSicht] = useState("netz"), [schmal, setSchmal] = useState(() => window.innerWidth < 760);
  useEffect(() => beiLesung(() => setRev((x) => x + 1)), []);
  useEffect(() => { const f = () => setSchmal(window.innerWidth < 760); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, []);
  useEffect(() => { let lebt = true; if (window.PL && window.PL.auf) window.PL.auf("blatt", (id) => { if (lebt) setWahl(id || null); }); return () => { lebt = false; }; }, []);
  const stand = useMemo(() => standVon(app), [app, rev, standVon]);   // eslint-disable-line react-hooks/exhaustive-deps -- rev : une nouvelle lecture
  const k = useMemo(() => {
    const oeffnen = (id, reiter) => { const S = seite(); if (S) S.oeffne(stadtOrt(id), reiter); };
    return { app, profil: app.profil, stand, gelesen: !!stand, liest: !stand && !app.lesen, zoom, wahl, sicht, schmal, oeffnen, sichtSetzen: setSicht, neu: () => setRev((x) => x + 1),
      zoomen: (stufe, id = null) => setZoom({ stufe, id }), waehlen: (id) => { if (id) oeffnen(id); else try { window.PL.blatt.schliessen(); } catch { /* ville pas prête */ } },
      innen: (id) => { const S = seite(); return !!(S && S.innen(id)); }, frage: (n) => { const S = seite(); if (S) S.frage(n, true); } };
  }, [app, stand, zoom, wahl, sicht, schmal]);
  // T1 : la Schicht (ou le projet, le profil) choisie allume ensemble tout ce qui lui est lié ; revenir en arrière rend la ville entière
  useEffect(() => {
    const K = karte(); if (!K) return undefined;
    const L = lichtVon(stand, zoom, modelleSammeln(k, teile).linien, wahl); if (!L) return undefined;
    K.fokus(L.ids); K.bezuege(L.linien);
    return () => { K.fokus(null); K.bezuege([]); };
  }, [k, stand, zoom, wahl, teile]);
  const stufe = zoom.stufe === "unternehmen" ? "unter_kette" : zoom.stufe;
  return <>
    <Platz name="kopf" k={k} teile={teile} />
    {zoom.stufe !== "unternehmen" ? <p className="p22-pfad"><button type="button" onClick={() => k.zoomen("unternehmen")}>‹ Ganzer Betrieb</button><span>{STUFE_WORT[zoom.stufe]}</span></p> : null}
    <Platz name={stufe} k={k} teile={teile} />
    {teileFuer("abhaengigkeiten", teile).length ? <p className="p22-pfad"><button type="button" aria-expanded={sicht === "abhaengigkeiten"} onClick={() => setSicht(sicht === "netz" ? "abhaengigkeiten" : "netz")}>Abhängigkeiten {sicht === "netz" ? "zeigen" : "schließen"}</button></p> : null}
    {sicht === "abhaengigkeiten" ? <Platz name="abhaengigkeiten" k={k} teile={teile} /> : null}
    <Platz name="unten" k={k} teile={teile} />
    {ficheDiv && wahl ? createPortal(<Platz name="fiche" k={k} teile={teile} />, ficheDiv) : null}
  </>;
}
