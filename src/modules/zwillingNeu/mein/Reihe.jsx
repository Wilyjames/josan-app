// ZWILLING NEU · Z1 — les trois petites pièces de cet écran : une ligne, une phrase, « on lit ».
import { tt } from "../../../i18n.js";
export const Laedt = () => <p className="zn-hinweis" role="status">{tt("Wird gelesen …")}</p>;
export const Hinweis = ({ children, ...p }) => <p className="zn-hinweis" {...p}>{children}</p>;
export const Reihe = ({ was, unter = "", knopf = null, ...p }) => <li className="zn-reihe" {...p}><div><strong>{was}</strong>{unter ? <small>{unter}</small> : null}</div>{knopf}</li>;
