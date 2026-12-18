// ============================================================
//  FENÊTRE P · H6 AUDIT PLANSPIEL (CV:781, 358-364) — clé planspiel:liste_1218 (AUS = l'onglet Planspiel d'hier, à l'octet).
//  · ListeTor : la bascule « Karte | Liste » au-dessus de la ville et le bandeau de l'état de travail (Echt / Simulation).
//    AUS : rend ses enfants tels quels (aucun élément de plus). AN : la ville reste montée (cachée en « Liste »), rien n'est relu.
//  · ListeInhalt.jsx (chargé à la demande) : les mêmes éléments que la ville (Baustellen de la KW montrée, Abläufe du catalogue, Signale), triables,
//    filtrables ; une ligne ouvre le même intérieur que la ville (PL_SEITE.innen(id), sinon la fiche PL_SEITE.oeffne(id)).
//  · ArbeitsBand : dit quand on regarde une simulation et non le réel (même phrase que le bandeau de Mein Zwilling).
//    Elle suit le curseur KW de la ville (PL.bauWoche) : passée = lu, courante, future = plan ; changer de KW ne relit rien.
//  Lecteur : lesen/liste.js (pur), chargé avec la liste ; ce fichier n'emporte que liste/tor.js, stadt.js, stil.js. Nuit de l'Entwurf (jetons --ps-* posés par PlanspielTor sous .ps1215-tor), rem, aucun <select>.
//  Fiche : docs/schalter/planspiel-liste-1218.md.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { schalterAn } from "../../../lib/schalterKarte.js";
import { stilSetzen } from "./stil.js";
import { ausDerStadt, inDerStadtOeffnen, kwInDerStadt } from "./stadt.js";
import { arbeitsStand, listeAn } from "./tor.js";

/** L'élément de la ville (mode couche) : montré ou caché, jamais démonté. */
function stadtZeigen(el, sichtbar) { if (el && el.style) el.style.display = sichtbar ? "" : "none"; }

// la liste (et ses catalogues) : un seul import() par session, au premier clic sur « Liste »
let INHALT = null;
const inhaltLaden = () => (INHALT = INHALT || import("./ListeInhalt.jsx").catch((e) => { INHALT = null; throw e; }));
export function ArbeitsBand({ modus, stand }) {
  const a = arbeitsStand({ modus, stand });
  return (
    <p className="ps-liste-band" role="status" data-art={a.art} data-anker="planspiel-liste.band">
      <b><span aria-hidden="true">{a.zeichen}</span>{tt(a.wort)}</b><span>{tt(a.satz)}</span>
    </p>
  );
}

/** La bascule « Karte | Liste » et le bandeau, autour de la ville (enfants) ou en couche au-dessus d'elle (`stadt` = l'élément
 *  de la ville, monté par liste/schicht.js). AUS : les enfants, tels quels.
 *  `an`, `holen`, `oeffnen`, `takt` : les portes des bancs. */
export function ListeTor({ profil, children, stadt = null, an = schalterAn, holen = ausDerStadt, oeffnen = inDerStadtOeffnen, kwSetzen = kwInDerStadt, inhalt = null, takt = 1500 }) {
  const ein = listeAn(an);
  const [blick, setBlick] = useState("karte");
  const [lage, setLage] = useState(() => (ein ? holen() : null));
  const [Inhalt, setInhalt] = useState(() => inhalt);
  useEffect(() => { if (ein) stilSetzen(); }, [ein]);
  // mode « couche » (monté par l'hôte dans le conteneur de la ville, sans l'envelopper) : la ville reste montée, cachée en « Liste »
  useEffect(() => {
    if (!ein || !stadt) return undefined;
    stadtZeigen(stadt, blick !== "liste");
    return () => stadtZeigen(stadt, true);
  }, [ein, stadt, blick]);
  // le bandeau suit la ville (un Spiel lancé dans la carte) ; la liste suit son curseur KW — rien n'est relu, seulement regardé
  useEffect(() => {
    if (!ein || !takt) return undefined;
    const t = setInterval(() => {
      let n = null; try { n = holen(); } catch { n = null; }
      if (!n) return;
      setLage((v) => {
        if (!v) return n;
        const kwNeu = (n.quellen && n.quellen.kw) !== (v.quellen && v.quellen.kw);
        if (kwNeu) return n;
        return v.modus === n.modus && v.stand === n.stand ? v : { ...v, modus: n.modus, stand: n.stand };
      });
    }, takt);
    return () => clearInterval(t);
  }, [ein, holen, takt]);
  if (!ein) return <>{children}</>;
  const zeige = (b) => {
    if (b === "liste") {
      try { setLage(holen()); } catch { /* ville pas prête */ }
      if (!Inhalt) inhaltLaden().then((M) => setInhalt(() => M.default), () => {});
    } else setTimeout(() => { try { window.dispatchEvent(new Event("resize")); } catch { /* sans fenêtre */ } }, 0);   // la ville se remesure
    setBlick(b);
  };
  const kwWaehlen = kwSetzen ? (montag) => { try { kwSetzen(montag); setLage(holen()); } catch { /* ville pas prête */ } } : null;
  return (
    <div className="ps-liste-tor" data-blick={blick}>
      <ArbeitsBand modus={lage && lage.modus} stand={lage && lage.stand} />
      <div className="ps-liste-wahl" role="group" aria-label={tt("Ansicht der Stadt")}>
        <button type="button" aria-pressed={blick === "karte"} data-geste="planspiel-liste-karte" onClick={() => zeige("karte")}>{tt("Karte")}</button>
        <button type="button" aria-pressed={blick === "liste"} data-geste="planspiel-liste-liste" onClick={() => zeige("liste")}>{tt("Liste")}</button>
      </div>
      {stadt ? null : <div hidden={blick === "liste"}>{children}</div>}
      {blick === "liste" ? (Inhalt
        ? <Inhalt profil={profil} quellen={lage ? lage.quellen : null} heute={lage ? lage.heute : null} kwWaehlen={kwWaehlen} oeffnen={(id) => { zeige("karte"); setTimeout(() => oeffnen(id), 0); }} />
        : <p className="ps-liste-laedt" role="status">{tt("Die Liste wird geladen …")}</p>) : null}
    </div>
  );
}

export default ListeTor;
