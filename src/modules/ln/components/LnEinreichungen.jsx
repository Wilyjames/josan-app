// ============================================================
//  R35 · 28.10.2026 — N1 (Staging, Écran-Tester) : QUEL LN « Vorschlag
//  akzeptieren » accepte-t-il ? La box liste ses remises, la plus récente
//  d'abord : source, déposant, date, et le fichier à ouvrir. La première est
//  celle que le Vorschlag accepte, et la ligne le dit.
// ============================================================
import { tt } from "../../../i18n.js";
import { tsLabel } from "../../../lib/format.js";
import { lnEinreichungen, quelleText } from "../lnTafelStand.js"; import { mitQuelleIkon } from "./LnIkon.jsx";   // R3.5.1 L-B2 : la provenance, une fonction (Postfach = tafel)

export default function LnEinreichungen({ box, lnState, onOeffnen }) {
  const liste = lnEinreichungen(box, lnState);
  if (!liste.length) return null;
  return (
    <div className="fns" data-anker="lnb-box-einreichungen" data-id={box && box.key}>
      {liste.map((e, i) => {
        return (
          <div key={e.fileId || e.key} data-anker="lnb-box-einreichung" data-quelle={e.quelle}>
            {i === 0 ? <b>{tt("Neueste Einreichung")}: </b> : `${tt("Frühere Einreichung")}: `}
            {mitQuelleIkon(tt(quelleText(e.quelle)))}   {/* M13 (04.12) format LN : l'emoji de la source devient l'icône du module */}
            {e.wer ? ` · ${e.wer}` : ""}{e.ts ? ` · ${tsLabel(e.ts)}` : ""}
            {e.fileId && typeof onOeffnen === "function" && (
              <> · <button type="button" className="linkbtn" data-anker="lnb-box-einreichung-oeffnen"
                title={tt("PDF öffnen")} onClick={() => onOeffnen(e.fileId, e.fname || tt("Leistungsnachweis"))}>
                📄 {e.fname || tt("PDF öffnen")}</button></>
            )}
            {i === 0 && <> · <i>{tt("Diesen LN akzeptiert „Vorschlag akzeptieren“")}</i></>}
          </div>
        );
      })}
    </div>
  );
}
