// ============================================================
//  DateiLink — pièce jointe d'une Anfrage / d'un Tankbeleg :
//  chargée à la demande (jamais au rendu de la liste), aperçu
//  inline pour les images, téléchargement sinon.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { getFile, downloadDataUrl } from "../../../lib/files.js";
import DateiVorschau from "../../../components/DateiVorschau.jsx";

export default function DateiLink({ dateiId, name, onOpened }) {
  const [bild, setBild] = useState(null); // fichier affiché dans l'aperçu
  const [laedt, setLaedt] = useState(false);
  if (!dateiId) return null;

  const oeffnen = async () => {
    if (bild) { setBild(null); return; }
    setLaedt(true);
    try {
      const f = await getFile(dateiId);
      if (!f) return;
      onOpened && onOpened(f);
      if (String(f.type || "").startsWith("image/") || String(f.type || "").includes("pdf")) setBild(f);
      else downloadDataUrl(f.name || name || "datei", f.data);
    } finally { setLaedt(false); }
  };

  return (
    <span className="kf-datei">
      <button className="linkbtn" onClick={oeffnen}>
        📎 {name || tt("Dokument")} {laedt ? "…" : bild ? "▴" : "▾"}
      </button>
      {bild && <DateiVorschau file={bild} name={name} onClose={() => setBild(null)} />}
    </span>
  );
}
