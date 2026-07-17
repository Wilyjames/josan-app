// ============================================================
//  DateiLink — pièce jointe d'une Anfrage / d'un Tankbeleg :
//  chargée à la demande (jamais au rendu de la liste), aperçu
//  inline pour les images, téléchargement sinon.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { getFile, downloadDataUrl } from "../../../lib/files.js";

export default function DateiLink({ dateiId, name }) {
  const [bild, setBild] = useState(null); // { name, data } quand l'aperçu est ouvert
  const [laedt, setLaedt] = useState(false);
  if (!dateiId) return null;

  const oeffnen = async () => {
    if (bild) { setBild(null); return; }
    setLaedt(true);
    try {
      const f = await getFile(dateiId);
      if (!f) return;
      if (String(f.type || "").startsWith("image/")) setBild(f);
      else downloadDataUrl(f.name || name || "datei", f.data);
    } finally { setLaedt(false); }
  };

  return (
    <span className="kf-datei">
      <button className="linkbtn" onClick={oeffnen}>
        📎 {name || tt("Dokument")} {laedt ? "…" : bild ? "▴" : "▾"}
      </button>
      {bild && <img className="kf-datei-bild" src={bild.data} alt={bild.name || ""} />}
    </span>
  );
}
