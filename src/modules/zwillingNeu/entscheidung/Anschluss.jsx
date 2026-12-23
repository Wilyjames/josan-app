// ============================================================
//  ZWILLING NACH PLANSPIEL 1223 · Z3 — L'ÉCRAN BRANCHÉ : quelle.js lit, modell.js range, et « Diesen Weg nehmen » ouvre la feuille « Übernehmen »
//  de l'app (planspielFassung/geste), celle-là même que la page du Planspiel appelle. Rien n'est écrit avant le Ja d'une personne dans cette feuille ;
//  elle relit le plan, applique les droits, garde « Rückgängig ». La décision arrive ensuite dans la ville et ici par le direct.
//  Un profil ne prend que ce qui est chez lui ; la Geschäftsführung et l'Administrator peuvent prendre partout.
// ============================================================
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { schalterAn } from "../../../lib/schalterKarte.js";
import { berlinMinuten } from "../../v2/kern/zeit.js";
import { berlin, montagVon } from "../../planspielFassung/direkt/kontext.js";
import { wochenTag } from "../../planspielFassung/direkt/faelle/regeln.js";
import { dranFuerFall } from "../../planspielFassung/direkt/dran.js";
import { wahlLesen } from "../../planspielFassung/geste/vertrag.js";
import { fassungGesteAn } from "../../planspielFassung/geste/schalter.js";
import { handAn } from "../../planspiel1215/host/plan1222/hand/fenster.js";
import Entscheidungen from "./Entscheidungen.jsx";
import { entscheidungen, entschieden, nachricht } from "./modell.js";
import { quelleNeu } from "./quelle.js";
import { zeitText, profilJetzt, zielOeffnen } from "./anschluss.js";

const GesteBlatt = lazy(() => import("../../planspielFassung/geste/GesteEmpfang.jsx").then((m) => ({ default: m.GesteBlatt })));
const LEITUNG = ["chefin", "master"];
const ECHT = { quelle: quelleNeu, jetzt: () => Date.now(), handDa: () => fassungGesteAn() || handAn(schalterAn), oeffnen: zielOeffnen, Blatt: GesteBlatt };

export default function EntscheidungenNeu({ profil: gegeben = null, porten = ECHT, weiteres = null }) {
  const p = useMemo(() => ({ ...ECHT, ...porten }), [porten]), [profil] = useState(() => gegeben || profilJetzt()), Q = useRef(null);
  const [bild, setBild] = useState(null), [jetzt, setJetzt] = useState(() => p.jetzt()), [wahl, setWahl] = useState(null), [satz, setSatz] = useState(""), getan = useRef(false), [mehr, setMehr] = useState(false);
  useEffect(() => { if (!profil) return undefined; const q = p.quelle({ profil, zeige: setBild }); Q.current = q; const t = setInterval(() => setJetzt(p.jetzt()), 60000); return () => { clearInterval(t); q.stop(); }; }, [p, profil]);
  const B = bild || {}, wt = wochenTag(montagVon(berlin(B.gelesen && B.gelesen.FAELLE ? B.gelesen.FAELLE : jetzt).tag));   // les places « schicht:b-t » sont celles de la semaine lue
  const stand = useMemo(() => {
    if (!profil || B.FAELLE === null) return null; if (!B.FAELLE) return undefined;
    const dran = new Map(B.DRAN ? B.FAELLE.faelle.map((f) => { const d = dranFuerFall(f, B.DRAN); return [f.id, d && d.profil]; }) : []);
    return entscheidungen({ FAELLE: B.FAELLE, jetzt, profil, dran, minuteVon: berlinMinuten });
  }, [B.FAELLE, B.DRAN, jetzt, profil]);
  const gemacht = useMemo(() => (!profil || B.ENTSCHIEDEN === null ? null : B.ENTSCHIEDEN ? entschieden(B.ENTSCHIEDEN, { zeit: zeitText }) : undefined), [B.ENTSCHIEDEN, profil]);
  const nehmen = (e, w) => {
    if (!p.handDa() || !(e.meine || LEITUNG.includes(profil))) return null;
    const bauen = () => { const m = nachricht(e, w, { wochenTag: wt, stand: B.gelesen.FAELLE ? new Date(B.gelesen.FAELLE).toISOString() : "", ruf: `z${jetzt.toString(36)}${w.nr}` }); return m ? wahlLesen(m) : null; };
    const r = bauen(); if (!r || !r.ok) return null;
    return () => { getan.current = false; setSatz(""); setWahl(r.wahl); };
  };
  const zu = () => { setWahl(null); if (getan.current && Q.current) Q.current.neu(); };   // la sonnette le dirait aussi ; ici la personne attend le résultat
  return (
    <>
      {satz ? <p role="status" className="zne-ruhe" data-anker="zne.meldung">{satz}</p> : null}
      <Entscheidungen stand={stand} gemacht={gemacht} nehmen={nehmen} um={B.alt && B.alt.FAELLE && B.gelesen.FAELLE ? zeitText(B.gelesen.FAELLE) : ""} onZiel={(z) => { if (!p.oeffnen(z, wt)) setSatz(tt("Dieser Schirm ist für dein Profil nicht offen.")); }} />
      {weiteres ? <details className="zne-mehr" onToggle={(ev) => { if (ev.currentTarget.open) setMehr(true); }}><summary>{tt("Eigene Entscheidungen anlegen und verfolgen")}</summary>{mehr ? weiteres() : null}</details> : null}
      {wahl ? <Suspense fallback={null}><p.Blatt wahl={wahl} onZu={zu} onStand={(st, text) => { getan.current = true; setSatz(text || ""); }} /></Suspense> : null}
    </>
  );
}
