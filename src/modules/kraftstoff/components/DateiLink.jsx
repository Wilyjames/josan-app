// ============================================================
//  DateiLink — pièce jointe d'une Anfrage / d'un Tankbeleg :
//  chargée à la demande (jamais au rendu de la liste), et montrée
//  dans l'aperçu de la maison, quel que soit son type (23.10.2026).
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { getFile } from "../../../lib/files.js";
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
      //  23.10.2026 · Wortlaut de le propriétaire — PLUS DE REPLI MUET. Un type que
      //  l apercu ne connait pas partait en telechargement silencieux : le
      //  clic ne montrait rien, et personne ne savait pourquoi. `DateiVorschau`
      //  sait deja NOMMER ce cas (« Fuer diesen Dateityp ist keine Vorschau
      //  verfuegbar ») et offrir le telechargement DANS son panneau. Toute
      //  piece lue y va donc, quel que soit son type : un geste de moins.
      setBild(f);
    } catch (e) {
      // BUGS-947 S145-1 — IL Y AVAIT UN `finally`, PAS DE `catch`. Le magasin
      // qui refuse (hors ligne, droit retire) rejetait dans le vide : aucun
      // mot a l ecran, et — bien pire — la decision restait GELEE derriere
      // « Beleg zuerst oeffnen », exactement le blocage que la note de
      // l audit 23.07 juste au-dessus existe pour empecher. Un refus de
      // lecture vaut donc ce que vaut un fichier introuvable : on debloque
      // la decision, et on dit pourquoi.
      console.warn("[kraftstoff] Datei nicht lesbar: " + dateiId, e);
      onOpened && onOpened(null);
      setBild({ fehlt: true, name: name || "Datei" });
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
