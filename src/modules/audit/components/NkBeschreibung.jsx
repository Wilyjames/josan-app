// La description d'un Mangel dans le registre : la phrase, d'où elle vient, et ses photos (Z3, 24.12.2026). Les Kennungen ne se lisent pas à l'écran.
import { tt } from "../../../i18n.js";
import { nkBeschreibungLesen } from "../../../lib/audit/nkBeschreibung1224.js";
import { FotoVorschau } from "../../projekte/components/KontrolleErfassung.jsx";

const BILDER = { display: "flex", flexWrap: "wrap", gap: "var(--sp-2)", margin: "var(--sp-2) 0" };
export default function NkBeschreibung({ text = "", titel = "", lesbar = (x) => x }) {
  const b = nkBeschreibungLesen(text, titel);
  return <>
    {b.text ? <p className="nk-d-grund">{lesbar(b.text)}</p> : null}
    {b.abschnitt ? <p className="nk-d-grund">{tt("Aus dem Kontrollbogen, Abschnitt")} {b.abschnitt}</p> : null}
    {b.fotos.length ? <div style={BILDER} data-anker="nk.bogen-fotos">{b.fotos.map((id) => <FotoVorschau key={id} id={id} />)}</div> : null}
  </>;
}
