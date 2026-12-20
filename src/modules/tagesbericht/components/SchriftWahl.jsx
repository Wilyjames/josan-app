// ============================================================
//  TAGESBERICHT · SchriftWahl — « Schrift » et « Größe » du lecteur (lot « Schrift », 26.11.2026).
//  Sous la clé tagesbericht:design SEULEMENT (les appelants ne la montent pas sans elle).
//  Un petit contrôle discret : deux choix de la maison (JosanWahl, jamais de liste native — Wortlaut 459).
//  Le choix s'écrit dans ce navigateur (schrift.js) et s'applique aussitôt à la saisie et à la lecture des
//  Berichte : chaque conteneur .tb-modul[data-design] le relit (useSchrift).
// ============================================================
import { useCallback, useEffect, useId, useState } from "react";
import { tt } from "../../../i18n.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";   // Wortlaut 459 : jamais de liste native
import { SCHRIFTEN, GROESSEN, SCHRIFT_STANDARD, GROESSE_STANDARD, schriftAbonnieren, schriftAttribute, schriftSchnappschuss, schriftSchreiben } from "../schrift.js";

/** Le réglage, vivant : chaque écran qui le lit suit le choix fait ailleurs (même onglet, ou un autre).
 *  `an` : la clé tagesbericht:design est-elle allumée pour cet écran ? Faux (clé AUS) : le navigateur n'est JAMAIS lu,
 *  ni abonné (réserve R1 du k97p) — le défaut, sans attributs à poser de toute façon.
 *  useState + useEffect (et non useSyncExternalStore) : les bancs à mini-hooks de la maison ne connaissent que ceux-là.
 *  → { art, groesse, attribute (pour le conteneur), setzen({ art?, groesse? }) } */
const STANDARD = SCHRIFT_STANDARD + "|" + GROESSE_STANDARD;
export function useSchrift(an = true) {
  const [roh, setRoh] = useState(() => (an ? schriftSchnappschuss() : STANDARD));
  useEffect(() => {
    if (!an) return undefined;
    const neu = () => setRoh(schriftSchnappschuss());
    neu();
    return schriftAbonnieren(neu);
  }, [an]);
  const [art, groesse] = String(an ? roh : STANDARD).split("|");
  const setzen = useCallback((teil) => schriftSchreiben(teil), []);
  return { art, groesse, attribute: schriftAttribute({ art, groesse }), setzen };
}

/** `kompakt` (M9 schrift2, demande de la GF) : la même paire, petite, à droite de la barre d'outils de CHAQUE Kasten.
 *  Un seul réglage de la personne : le changer ici l'applique aussitôt à tous les Kästen et à la lecture (useSchrift
 *  abonné) — un title et une description discrète le disent. Sans `kompakt` : le contrôle d'hier, aux mêmes octets. */
export default function SchriftWahl({ kompakt = false }) {
  const basis = useId();
  const { art, groesse, setzen } = useSchrift();
  const wert = (e) => String((e && e.target && e.target.value) || "");
  const fuerAlle = tt("Gilt für alle Aufgaben und das Lesen");
  return (
    <div className={kompakt ? "tb-schriftwahl tb-schriftwahl--kompakt" : "tb-schriftwahl"} role="group" aria-label={tt("Schrift und Größe")}
      {...(kompakt ? { title: fuerAlle, "aria-describedby": basis + "-alle", "data-ort": "kasten" } : {})} data-anker="tagesbericht.schrift"
      data-schrift={art} data-groesse={groesse}>
      {kompakt ? <span className="tb-schriftwahl-alle" id={basis + "-alle"}>{fuerAlle}</span> : null}
      <span className="tb-schriftwahl-label" id={basis + "-schrift"}>{tt("Schrift")}</span>
      <JosanWahl value={art} id={basis + "-schrift-wahl"} aria-labelledby={basis + "-schrift" + " " + basis + "-schrift-wahl"} data-wahl="schrift"
        onChange={(e) => setzen({ art: wert(e) })}>
        {SCHRIFTEN.map((s) => <option key={s.key} value={s.key}>{tt(s.name)}</option>)}
      </JosanWahl>
      <span className="tb-schriftwahl-label" id={basis + "-groesse"}>{tt("Größe")}</span>
      <JosanWahl value={groesse} id={basis + "-groesse-wahl"} aria-labelledby={basis + "-groesse" + " " + basis + "-groesse-wahl"} data-wahl="groesse"
        onChange={(e) => setzen({ groesse: wert(e) })}>
        {GROESSEN.map((g) => <option key={g.key} value={g.key}>{tt(g.name)}</option>)}
      </JosanWahl>
    </div>
  );
}
