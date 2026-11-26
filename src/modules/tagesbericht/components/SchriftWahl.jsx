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
import { SCHRIFTEN, GROESSEN, schriftAbonnieren, schriftAttribute, schriftSchnappschuss, schriftSchreiben } from "../schrift.js";

/** Le réglage, vivant : chaque écran qui le lit suit le choix fait ailleurs (même onglet, ou un autre).
 *  useState + useEffect (et non useSyncExternalStore) : les bancs à mini-hooks de la maison ne connaissent que ceux-là.
 *  → { art, groesse, attribute (pour le conteneur), setzen({ art?, groesse? }) } */
export function useSchrift() {
  const [roh, setRoh] = useState(schriftSchnappschuss);
  useEffect(() => { const neu = () => setRoh(schriftSchnappschuss()); neu(); return schriftAbonnieren(neu); }, []);
  const [art, groesse] = String(roh).split("|");
  const setzen = useCallback((teil) => schriftSchreiben(teil), []);
  return { art, groesse, attribute: schriftAttribute({ art, groesse }), setzen };
}

export default function SchriftWahl() {
  const basis = useId();
  const { art, groesse, setzen } = useSchrift();
  const wert = (e) => String((e && e.target && e.target.value) || "");
  return (
    <div className="tb-schriftwahl" role="group" aria-label={tt("Schrift und Größe")} data-anker="tagesbericht.schrift"
      data-schrift={art} data-groesse={groesse}>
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
