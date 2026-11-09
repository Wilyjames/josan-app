// 09.11.2026 · APRÈS-A (repris de KOMM-11, BLOQUANT) — la pièce jointe reçue s'ouvre.
// KommTeam peignait la carte .doc (nom, extension, ⇩) SANS geste. L'ancien Dispo-Team l'ouvrait (DispoTeamPanel.jsx:253,
// ChatAnhang → DateiVorschau). Même lecteur de la maison : useDateiAnsicht (getFile, un refus du magasin se DIT) →
// DateiVorschau. Même carte .doc, devenue un bouton.
import { useDateiAnsicht } from "../../../components/dateiAnsicht.js";
import DateiVorschau from "../../../components/DateiVorschau.jsx";
import { tt } from "../../../i18n.js";
import "./kommAnhang.css";

export default function KommAnhang({ dateiId, name, ext, toast = null, children = null }) {
  const ansicht = useDateiAnsicht({ toast });
  const laedt = !!dateiId && ansicht.laedt === String(dateiId);
  return (
    <>
      <button type="button" className="doc km-doc" data-anker="team.anhang.oeffnen" disabled={!dateiId || laedt}
        aria-label={tt("Anhang öffnen") + ": " + (name || "")} title={tt(laedt ? "Wird geladen …" : "Anhang öffnen")}
        onClick={() => ansicht.oeffnen(dateiId, name)}>
        <span className="fi">{ext}</span><span><b>{name}</b><small>{ext}</small></span><span className="dl">{children}</span>
      </button>
      {ansicht.datei && <DateiVorschau file={ansicht.datei} name={ansicht.datei.name || name} onClose={ansicht.schliessen} />}
    </>
  );
}
