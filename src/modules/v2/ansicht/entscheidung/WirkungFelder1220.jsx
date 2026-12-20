// ============================================================
//  V2 · ENTSCHEIDUNG ANLEGEN · WirkungFelder1220.jsx (C3, 20.12.2026) — saisie et lecture des impacts et réserves d'une option.
//  Monté seulement par EntscheidungAnlegen.jsx quand concept:v2_dossier_wirkung_felder_1220 est « an » (sinon jamais rendu).
//  Aucune liste déroulante ; classes `.v2a-form` existantes ; aucune écriture ici : la saisie passe par le bouton « Dossier
//  speichern » existant.
// ============================================================
import { tt } from "../../../../i18n.js";
import { FELDER, MAX_FELD, wirkungLesen, kostenText } from "./wirkungFelder1220.js";

/** Les trois champs d'une option du formulaire. `option(i, { lokal })` : la mise à jour de l'écran. */
export function WirkungEingabe({ o, i, option }) {
  return (
    <>
      {FELDER.map((f) => (
        <label key={f.key}>{`${tt(f.label)} · ${tt("Option")} ${i + 1}`}
          <input type="text" value={o[f.key] || ""} maxLength={MAX_FELD} data-feld={`${f.key}-${i}`} onChange={(e) => option(i, { [f.key]: e.target.value })} />
        </label>
      ))}
    </>
  );
}

/** La lecture d'un dossier stocké : par option, les trois champs (absent : « nicht gelesen ») et le coût. */
export function WirkungAnzeige({ d }) {
  const optionen = Array.isArray(d && d.optionen) ? d.optionen.filter((o) => o && o.name) : [];
  if (!optionen.length) return null;
  return (
    <div data-v2a="wirkung">
      {optionen.map((o, k) => (
        <div key={k} data-wirkung-option={k}>
          <p className="zp-zeile-meta"><b>{o.name}</b></p>
          {wirkungLesen(o).map((z) => <p key={z.label} className="zp-zeile-meta">{`${tt(z.label)}: ${z.text == null ? tt("nicht gelesen") : z.text}`}</p>)}
          <p className="zp-zeile-meta">{tt(kostenText(o))}</p>
        </div>
      ))}
    </div>
  );
}
