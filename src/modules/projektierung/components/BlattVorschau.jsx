// ============================================================
//  PROJEKTIERUNG · LA FEUILLE, VUE À L'ÉCRAN
//
//  Ordre du propriétaire, 17.11.2026 : « on met un PDF, on télécharge le
//  résultat, on voit le dessin. » Le dessin n'est pas refait pour l'écran :
//  c'est la feuille elle-même (blatt.js, celle qui part en PDF), rendue en
//  image par pdf.js. Ce qu'on voit est donc ce qu'on télécharge.
//
//  La fabrication est différée (elle charge pdf-lib et pdf.js) et reprise à
//  chaque changement du calcul. Sans navigateur (banc), rien n'est rendu :
//  l'écran dit que la feuille se prépare.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { pdfjsLaden } from "../../../lib/pdfjsLaden.js";
import { blattBytes } from "../ergebnis.js";
import { lageplanSeite } from "../lageplanBild.js";
import { mitPdfWorker } from "../pdfWorker.js";
import { blattAngaben } from "./DossierAblauf.jsx";

const BREITE = 1800;
const HOECHSTENS = 6;

export function BlattVorschau({ dossier, plan, firma, datei, haus, onOeffnen }) {
  const [stand, setStand] = useState({ bilder: null, fehler: false });
  const zahl = plan && Array.isArray(plan.blaetter) ? plan.blaetter.length : 0;
  useEffect(() => {
    if (!dossier || !plan || !zahl) return undefined;
    let aktuell = true;
    const uhr = setTimeout(async () => {
      try {
        const [pdfLib, pdfjs] = await Promise.all([import("pdf-lib"), pdfjsLaden()]);
        const { bytes } = await blattBytes(pdfLib, { dossier, plan, datei, angaben: blattAngaben(dossier, firma, haus) });
        const bilder = [];
        for (let nr = 1; nr <= Math.min(zahl, HOECHSTENS); nr += 1) {
          const seite = await mitPdfWorker(pdfjs, (worker) => lageplanSeite(pdfjs, bytes, nr, BREITE, { worker }));
          if (!seite || !seite.bild) break;
          bilder.push(seite);
          if (!aktuell) return;
        }
        if (aktuell) setStand({ bilder, fehler: !bilder.length });
      } catch { if (aktuell) setStand({ bilder: null, fehler: true }); }
    }, 250);
    return () => { aktuell = false; clearTimeout(uhr); };
  }, [dossier, plan, firma, datei, zahl, haus]);

  if (!zahl) return null;
  return (
    <div className="pj-vorschau" data-anker="projektierung-blatt-vorschau" data-stand={stand.bilder ? "bereit" : stand.fehler ? "fehler" : "wird"}>
      {!stand.bilder && !stand.fehler && <div className="pj-vorschau-warten">{tt("Die Zeichnung wird erstellt …")}</div>}
      {stand.fehler && <div className="pj-vorschau-warten">{tt("Die Zeichnung konnte hier nicht angezeigt werden. Das PDF enthält sie.")}</div>}
      {stand.bilder && stand.bilder.map((s, i) => (
        <button key={i} type="button" className="pj-vorschau-blatt" title={tt("Blatt als PDF öffnen")} onClick={onOeffnen} disabled={!onOeffnen}>
          <img src={s.bild} alt={`${tt("Projektierungsblatt")} ${i + 1}`} width={s.breite} height={s.hoehe} draggable={false} />
        </button>))}
      {stand.bilder && onOeffnen && <div className="pj-vorschau-unter no-print">{tt("Zum Vergrößern antippen: Das Blatt öffnet sich als PDF.")}</div>}
      {stand.bilder && zahl > stand.bilder.length && <div className="pj-vorschau-warten">{zahl - stand.bilder.length} {tt("weitere Blätter stehen im PDF.")}</div>}
    </div>
  );
}

export default BlattVorschau;
