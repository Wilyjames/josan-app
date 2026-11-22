// AUDIT2-1113 A2-ma-07 — « Foto des Ablageorts ansehen (zuerst öffnen) » : la feuille MONTRE la photo de l'Übergabe.
// Avant : le bouton ouvrait l'ancien écran en haut (sans photo) et débloquait quand même « Alles annehmen » (verrou n°310 ⑨ vide).
// La réponse se débloque quand l'image est chargée — ou quand la photo est introuvable (même règle que MaterialMaBereich
// UebergabeFoto : sinon la confirmation resterait grisée pour toujours ; l'écran le dit).
import { useEffect, useState } from "react";
import { tt } from "../../i18n.js";
import { dateiFuerAnsicht } from "../../lib/dateiGemerkt.js";   // 18.11 lenteur : pièce AFFICHÉE au montage (perf:datei_ansicht_merken, AUS = getFile tel quel)

export default function MaterialBlattFoto({ fotoId, name, onGesehen, onClose, laden = dateiFuerAnsicht }) {   // n°453 : la lecture passe par getFile au travers de dateiFuerAnsicht (perf:datei_ansicht_merken ; AUS = getFile tel quel)
  const [datei, setDatei] = useState(() => (fotoId ? undefined : null));   // undefined = chargement · null = introuvable
  const [fehler, setFehler] = useState(false);
  useEffect(() => {
    let aktiv = true;
    if (!fotoId) return undefined;
    Promise.resolve().then(() => laden(fotoId)).then((f) => { if (aktiv) setDatei(f && f.data ? f : null); }, () => { if (aktiv) setDatei(null); });
    return () => { aktiv = false; };
  }, [fotoId, laden]);
  useEffect(() => { if (datei === null || fehler) onGesehen && onGesehen(); }, [datei, fehler, onGesehen]);
  return (
    <div className="mx-sh-b" data-foto="ablageort">
      <div className="mx-sh-h"><b>{tt("Foto des Ablageorts")}</b>
        <button className="mx-x" onClick={onClose} aria-label={tt("Schließen")}>×</button></div>
      {datei === undefined ? <div className="mx-none">{tt("Foto wird geladen …")}</div>
        : datei === null || fehler ? <div className="mx-sd-warn sm"><span>{tt("Foto nicht verfügbar — bitte Material vor Ort besonders sorgfältig prüfen.")}</span></div>
        : <img src={datei.data} alt={name || tt("Foto des Ablageorts")} style={{ maxWidth: "100%", borderRadius: 8 }}
          onLoad={() => onGesehen && onGesehen()} onError={() => setFehler(true)} />}
    </div>
  );
}
