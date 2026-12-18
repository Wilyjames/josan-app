// V2-MZ · LOT C · B — le bouton « Im Modul öffnen: <Modul> » du cas ouvert (logique : modulWeg.js). AUS : null.
import { tt } from "../../../../i18n.js";
import { warumAn } from "../warum/schalter.js";
import { modulZiel, modulTitel, modulWeg } from "./modulWeg.js";

const fensterStd = () => (typeof window !== "undefined" ? window : null);

/** Le bouton, dans le cas ouvert. AUS, verbe sans module, lecture seule : null. */
export default function ModulKnopf({ a, nurLesen = false, fenster = fensterStd() }) {
  if (!warumAn() || nurLesen) return null;
  const z = modulZiel(a);
  if (!z) return null;
  const titel = modulTitel(a, z);
  return (
    <button type="button" className="v2e-knopf" data-klein="" data-geste="v2-mz-modul" data-modul={z.view} title={titel}
      onClick={() => { modulWeg(a, fenster); }}>{`${tt("Im Modul öffnen")}: ${tt(z.name)}`}</button>
  );
}
