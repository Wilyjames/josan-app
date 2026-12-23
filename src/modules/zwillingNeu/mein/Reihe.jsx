// ZWILLING NEU · Z1 — les petites pièces de cet écran : une ligne, une phrase, « on lit », et la réponse à un geste.
// La réponse s'écrit À CÔTÉ du bouton touché (COORD4, 23.12), jamais en haut de l'écran : `meldung.wo` = { liste, id, index, reihe? } ; si la ligne
// touchée a disparu (c'est fait), la réponse prend sa place.
import { useLayoutEffect, useRef } from "react";
import { tt } from "../../../i18n.js";
export const Laedt = () => <p className="zn-hinweis" role="status">{tt("Wird gelesen …")}</p>;
export const Hinweis = ({ children, ...p }) => <p className="zn-hinweis" {...p}>{children}</p>;
export const Reihe = ({ was, unter = "", knopf = null, ...p }) => <li className="zn-reihe" {...p}><div><strong>{was}</strong>{unter ? <small>{unter}</small> : null}</div>{knopf}</li>;

export function Antwort({ meldung: m, als: Tag = "p" }) {
  const el = useRef(null);
  useLayoutEffect(() => { if (el.current && el.current.scrollIntoView) el.current.scrollIntoView({ block: "nearest" }); }, [m]);
  return <Tag ref={el} className="zn-hinweis zn-antwort" data-antwort={m.fehler ? "fehler" : "ok"} role={m.fehler ? "alert" : "status"}>{tt(m.text)}</Tag>;
}
/** L'endroit d'un bouton : sa liste, sa ligne, sa place. */
// eslint-disable-next-line react-refresh/only-export-components
export const wo = (liste, id, index, reihe = null) => ({ liste, id, index, ...(reihe ? { reihe } : {}) });
// eslint-disable-next-line react-refresh/only-export-components
export const hier = (m, liste) => !!(m && m.wo && m.wo.liste === liste);
/** Les lignes d'une liste, la réponse juste sous la ligne touchée ; ligne partie : à sa place. `selbst` : la ligne encore là l'écrit elle-même. */
// eslint-disable-next-line react-refresh/only-export-components
export function mitAntwort(liste, dinge, zeile, m, { selbst = false } = {}) {
  const raus = dinge.map(zeile); if (!hier(m, liste)) return raus;
  const i = dinge.findIndex((d) => (d.id ?? d.regel) === m.wo.id); if (i >= 0 && selbst) return raus;
  raus.splice(i >= 0 ? i + 1 : Math.min(m.wo.index, raus.length), 0, <Antwort key="antwort" meldung={m} als="li" />); return raus;
}
