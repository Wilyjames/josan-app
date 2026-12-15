// ============================================================
//  ULTRA (14.12.2026) · clé zwilling:uploads_verbunden_1214 — « Foto ansehen » au registre des écarts.
//  La photo d'une Meldung du Mitarbeiter (MaAbweichungMelden, identifiant « nkf-… » dans herkunftRef ou dans la ref d'une
//  Ergänzung) s'ouvre avec le lecteur de la maison : useDateiAnsicht (un refus du magasin se DIT) → DateiVorschau.
//  Clé AUS, ou une référence qui n'est pas une photo (Kontrollbogen, Audit …) : rien n'est rendu — l'écran d'aujourd'hui.
// ============================================================
import { useDateiAnsicht } from "../../../components/dateiAnsicht.js";
import DateiVorschau from "../../../components/DateiVorschau.jsx";
import { tt } from "../../../i18n.js";
import { uploadsVerbundenAn, istNkFoto } from "../../zwillingZustand/uploadsVerbunden1214.js";

export default function NkFoto1214({ fileId = null, toast = null }) {
  const ansicht = useDateiAnsicht({ toast });
  if (!istNkFoto(fileId) || !uploadsVerbundenAn()) return null;
  const laedt = ansicht.laedt === String(fileId);
  return (
    <>
      <button type="button" className="linkbtn" data-anker="nk.meldung.foto" disabled={laedt}
        onClick={() => ansicht.oeffnen(fileId, tt("Foto"))}>{tt(laedt ? "Wird geladen …" : "Foto ansehen")}</button>
      {ansicht.datei && <DateiVorschau file={ansicht.datei} name={ansicht.datei.name || tt("Foto")} onClose={ansicht.schliessen} />}
    </>
  );
}
