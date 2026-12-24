// A1 · 24.12.2026 — une pièce d'une page qui entre dans le bloc unique du bas (EinBlock.jsx, seite:ein_block_1224). Fichier à part : il ne tire rien de Josan ni des listes.
import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { tt } from "../../i18n.js";
import { useBlockAktiv, useBlockTeil } from "./einBlock.js";

/** Ici se pose ce qui s'ajoute à une page (lib/neuUnten1221.jsx) : une ligne du Zwilling posée là va dans le bloc ; au milieu d'un écran de travail, elle reste où elle est. */
const SEITE = '.content,.ub,.kf-lt,.stamm-schirm,.content [data-anker="plan"],.content [data-anker="material"]';

/** Une pièce : dans le bloc s'il est là, sinon `sonst`, à sa place d'hier. */
export function ImBlock({ id, meta, ueberall = false, sonst = null, children }) {
  const aktiv = useBlockAktiv(), ref = useRef(null), [passt, setPasst] = useState(ueberall);
  useLayoutEffect(() => {
    const eltern = aktiv && !ueberall && ref.current ? ref.current.parentElement : null;
  
    if (eltern) setPasst(eltern.matches(SEITE));
  }, [aktiv, ueberall]);
  const el = useBlockTeil(id, passt ? meta : null);
  if (!aktiv) return sonst;
  return <>{ueberall ? null : <span ref={ref} hidden />}{el ? createPortal(children, el) : sonst}</>;
}

/** Sous la carte de la page qui compte les mêmes cas : fermée, sauf s'il y a là un geste à offrir. */
export const UnterKarte = ({ offen = false, children }) => <details className="gu" open={offen}><summary className="gu-kopf"><b>{tt("Einzeln, mit Rechnung")}</b></summary><div className="gu-innen">{children}</div></details>;
export const Woher = ({ text }) => (text ? <details className="eb-woher"><summary>{tt("Woher kommt das?")}</summary>{tt(text)}</details> : null);
