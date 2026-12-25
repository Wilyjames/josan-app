// CSS-BUERO · 23.12.2026 — ordre du Chef, 23:05 : « Quand tu allumes les clés, ça met des infos qui m'encombrent la page. Soit tu mets ça ganz unten. »
// Une carte posée par une clé se dessine ici : tout en bas de la page, après tout le reste, fermée sur une ligne ; un clic l'ouvre.
//   <GanzUnten anker="df.lage-zuerst" satz="3 von 8 Einsätzen …">…la carte…</GanzUnten>
// `hier` : la carte appartient à un bloc ouvert (un Kasten) et reste là où elle est écrite, en dernier dans ce bloc.
// La place est le dernier enfant de la page (.content au bureau, .macontent chez le Mitarbeiter) : l'écran au-dessus ne sait rien d'elle et ne bouge pas.
// `zahl` (combien de lignes attendent), `faelle` (combien de cas derrière elles), `zuerst` (le plus urgent), `deckt` ({ règle: combien } : les cas de la liste commune que la carte dit elle-même) : pour la ligne du bloc unique (EinBlock.jsx).
// `menue` ([{ n, dazu: [mots] }], un par façon de compter de la pastille) : combien de ces cas la pastille du menu compte, et ce que sont les autres ; la ligne le dit quand les deux nombres diffèrent.
// `erstOffen` : le contenu ne se dessine (et ne lit) qu'à la première ouverture ; ensuite il reste.
// `auf` : la carte s'ouvre d'elle-même quand quelqu'un l'a demandée ailleurs (une feuille, un message), et vient sous les yeux si elle n'y est pas. Sans page autour (un banc), elle reste sur place.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { tt } from "../../i18n.js";
import { useBlockAktiv, useBlockTeil } from "./einBlock.js";   // seite:ein_block_1224 : la carte entre dans le bloc unique (AUS : rien)
import "./ganzUnten.css";

const SEITE = ".content,.macontent";
let platz = null, nutzer = 0;

/** La place commune à toutes les cartes de la page. Son `order` (ganzUnten.css) la garde dernière quand l'écran ajoute des blocs après coup.
 *  Pas de surveillance du DOM ici : « Quellen » (quellenUnten1221.jsx) se remet déjà lui-même à la fin, deux surveillances se pousseraient sans fin. */
function platzHolen(seite) {
  if (!platz) { platz = document.createElement("div"); platz.className = "gu-platz"; platz.setAttribute("data-anker", "seite.ganz-unten"); }
  if (platz.parentNode !== seite) seite.appendChild(platz);
  return platz;
}
function platzLassen() { if (nutzer === 0 && platz) { platz.remove(); platz = null; } }

export default function GanzUnten({ anker, titel = "Was jetzt zählt", satz = "", auf = false, hier = false, zahl = undefined, faelle = undefined, zuerst = "", deckt = undefined, menue = undefined, erstOffen = false, children }) {
  const imBlock = useBlockAktiv() && !hier;
  const [ort, setOrt] = useState(() => (hier || typeof document === "undefined" || !document.querySelector(SEITE) ? "hier" : null)), [offen, setOffen] = useState(false), [war, setWar] = useState(false);
  useLayoutEffect(() => {
    const seite = hier || imBlock ? null : document.querySelector(SEITE); if (!seite) return undefined;
    nutzer += 1;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- la page n'existe qu'une fois montée ; une seule fois, avant la peinture
    setOrt(platzHolen(seite));
    return () => { nutzer -= 1; queueMicrotask(platzLassen); };
  }, [hier, imBlock]);
  const teil = useBlockTeil(anker, imBlock ? { art: typeof zahl === "number" ? "karte" : "stand", titel, satz, zahl, faelle, zuerst, deckt, menue, auf } : null);
  const el = useRef(null);
  useEffect(() => {
    const e = auf && (ort || imBlock) ? el.current : null; if (!e || !e.scrollIntoView) return;
    const r = e.getBoundingClientRect(); if (r.top > window.innerHeight * 0.7 || r.bottom < 80) e.scrollIntoView({ block: "center" });
  }, [auf, ort, imBlock]);
  const karte = imBlock ? <section ref={el} className="eb-karte" data-anker={anker}>{titel === "Was jetzt zählt" ? null : <h4>{tt(titel)}</h4>}{typeof zahl === "number" ? null : <p className="eb-satz">{tt(satz)}</p>}{children}</section> : (
    <details ref={el} className="gu" data-anker={anker} open={auf || offen} onToggle={(e) => { if (e.target === e.currentTarget && !auf) { setOffen(e.currentTarget.open); if (e.currentTarget.open) setWar(true); } }}>
      <summary className="gu-kopf"><b>{tt(titel)}</b>{satz ? <span>{tt(satz)}</span> : null}</summary>
      <div className="gu-innen">{erstOffen && !war && !auf ? null : children}</div>
    </details>);
  const ziel = imBlock ? teil : ort;
  return ziel === "hier" ? karte : ziel ? createPortal(karte, ziel) : null;
}
