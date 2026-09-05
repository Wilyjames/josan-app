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
      // Audit 23.07 : fichier introuvable → on DÉBLOQUE quand même la décision
      // (onOpened), sinon l'Anfrage restait indécidable à vie (Annehmen/
      // Ablehnen gelés derrière « Beleg zuerst öffnen »). Même patron que
      // PruefFoto côté matériel.
      if (!f) { onOpened && onOpened(null); setBild({ fehlt: true, name: name || "Datei" }); return; }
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
      {/* 05.09.2026, vague PREMIUM — le rouge du fichier disparu etait ecrit
           dans le JSX ; il vient maintenant de la palette, avec sa version
           sombre (un rouge de plein jour sur du charbon ne se lit pas). */}
      {bild && bild.fehlt && <em className="fns kf-datei-fehlt"> ⚠ {tt("Datei nicht mehr vorhanden — Entscheidung trotzdem möglich.")}</em>}
      {bild && !bild.fehlt && <DateiVorschau file={bild} name={name} onClose={() => setBild(null)} />}
    </span>
  );
}
