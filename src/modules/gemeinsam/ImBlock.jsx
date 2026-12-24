// A1 · 24.12.2026 — une pièce d'une page qui entre dans le bloc unique du bas (EinBlock.jsx, seite:ein_block_1224). Fichier à part : il ne tire rien de Josan ni des listes.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { tt } from "../../i18n.js";
import { falteAnmelden } from "../../lib/hotfixEntlasten1215.js";
import { infoUntenAn } from "../../lib/infoUnten1223.jsx";
import { useBlockAktiv, useBlockTeil } from "./einBlock.js";

/** Ici se pose ce qui s'ajoute à une page (lib/neuUnten1221.jsx) : une ligne du Zwilling posée là va dans le bloc ; au milieu d'un écran de travail, elle reste où elle est. */
/** Le seul portail du fichier. */
const hin = (ziel, was) => (ziel ? createPortal(was, ziel) : null);
const SEITE = '.content,.zvh-platz,.co-finanzen,.rf-dispo-postfach,[data-anker="statistik.wirtschaft"],.ub,.kf-lt,.stamm-schirm,.content [data-anker="plan"],.content [data-anker="material"]';

/** Une pièce : dans le bloc s'il est là, sinon `sonst`, à sa place d'hier. */
export function ImBlock({ id, meta, ueberall = false, sonst = null, children }) {
  const aktiv = useBlockAktiv(), ref = useRef(null), [passt, setPasst] = useState(ueberall);
  useLayoutEffect(() => {
    const eltern = aktiv && !ueberall && ref.current ? ref.current.parentElement : null;
    if (eltern) setPasst(eltern.matches(SEITE));
  }, [aktiv, ueberall]);
  const el = useBlockTeil(id, passt ? meta : null);
  if (!aktiv) return sonst;
  return <>{ueberall ? null : <span ref={ref} hidden />}{hin(el, children) || sonst}</>;
}

/** Sous la carte de la page qui compte les mêmes cas : fermée, sauf s'il y a là un geste à offrir. */
export const UnterKarte = ({ offen = false, children }) => <details className="gu" open={offen}><summary className="gu-kopf"><b>{tt("Einzeln, mit Rechnung")}</b></summary><div className="gu-innen">{children}</div></details>;
export const Woher = ({ text }) => (text ? <details className="eb-woher"><summary>{tt("Woher kommt das?")}</summary>{tt(text)}</details> : null);

/** Une carte que css:info_unten_1223 avait seulement descendue sous le travail, restée ouverte (ordre COORD4, 24.12., 03:45) : une ligne fermée dans le bloc, son titre et son nombre.
 *  `wartet` ({ zahl, zuerst, warnt: { text, rot } }) : elle avertit ; alors une ligne courte le dit au-dessus du bloc fermé, elle est ouverte sous « Was wartet » et compte dans le nombre de la page.
 *  Une alarme, un mode en cours, une saisie n'y viennent pas : l'appelant les laisse à leur place. `rang` : son ordre, quel que soit le moment où elle arrive. Sans le bloc, ou sans css:info_unten_1223 : `sonst` (ses enfants, tels quels). */
export function InsBlock({ id, titel, zahl = null, rang = 99, wartet = null, children = null, sonst = children }) {
  const an = useBlockAktiv() && infoUntenAn() && children != null && children !== false, el = useBlockTeil(`mehr.${id}`, an ? (wartet ? { art: "karte", ...wartet } : { art: "mehr", rang, titel: typeof titel === "string" ? titel : "" }) : null);
  if (an && wartet) return hin(el, <section className="eb-karte eb-flach"><h4>{titel}</h4>{children}</section>);
  return an ? hin(el, <Zeile titel={titel} zahl={zahl}>{children}</Zeile>) : sonst;
}
/** Fermée ; un geste qui va à quelque chose qu'elle contient l'ouvre d'abord. */
function Zeile({ titel, zahl, children }) {
  const ref = useRef(null);
  useEffect(() => falteAnmelden({
    enthaelt: (a) => !!ref.current && !!ref.current.querySelector(`[data-anker="${CSS.escape(a)}"],#${CSS.escape(a)}`),
    oeffnen: () => { if (ref.current) ref.current.open = true; },
  }), []);
  return <details ref={ref} className="gu eb-mehr"><summary className="gu-kopf"><b>{titel}</b>{zahl != null && zahl !== "" ? <span>{zahl}</span> : null}</summary><div className="gu-innen">{children}</div></details>;
}
