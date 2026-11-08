// ============================================================
//  02.11.2026 · HOTFIX — UN PDF SE MONTRE PAR PDF.JS, JAMAIS PAR LE
//  LECTEUR DU NAVIGATEUR.
//
//  « les leistungsnachweis ou tout les documents qui sont envoyés a travers
//  l application ne s'ouvrent pas » (Inhaber, 02.11.2026).
//
//  CAUSE. Trois visionneuses confiaient le PDF au lecteur du navigateur :
//   · `<object type="application/pdf">` (Datencenter, LN-Postfach) — la
//     politique de production (`public/_headers`) porte `object-src 'none'` :
//     le navigateur REFUSE l'élément, toujours, sur tous les appareils ;
//   · `<iframe src=blob:…>` (DateiVorschau, toutes les autres) — le document
//     blob hérite de cette même politique, et Chrome y bloque son greffon PDF ;
//     Chrome Android et l'APK (TWA) n'ont, de toute façon, aucun lecteur PDF
//     dans un cadre : cadre blanc.
//  En développement, sans la politique, tout s'ouvrait : le défaut ne se
//  voyait qu'en ligne.
//
//  REMÈDE. Les pages sont peintes par pdf.js DANS l'app (`pdfAnsehen`, le
//  moteur de la Vorbereitung et du lecteur de signature), montrées en images
//  (`img-src data:` est permis). Ni greffon, ni politique à élargir. Si pdf.js
//  ne lit pas la pièce, `ersatz` (le geste de l'appelant) prend la place.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../i18n.js";
import { pdfAnsehen } from "../lib/dokument/geraet.js";

export default function PdfSeiten({ data, titel = "", breite = 1400, ersatz = null, className = "pdf-seiten" }) {
  const [stand, setStand] = useState(null);   // { fuer, seiten } | { fuer, fehler }
  useEffect(() => {
    if (!data) return undefined;
    let aktiv = true;
    pdfAnsehen({ data, name: titel, type: "application/pdf" }, { breite })
      .then((r) => { if (aktiv) setStand({ fuer: data, seiten: r.seiten }); })
      .catch((e) => {
        console.warn("[pdf-seiten] pdf.js konnte die Datei nicht malen", e);
        if (aktiv) setStand({ fuer: data, fehler: true });
      });
    return () => { aktiv = false; };
  }, [data, titel, breite]);

  const da = stand && stand.fuer === data ? stand : null;
  if (!data) return null;
  if (!da) return <div className="datei-mini-hinweis" data-anker="pdf-seiten-laedt"><span>⏳</span><b>{tt("PDF wird geladen …")}</b></div>;
  if (da.fehler) return ersatz || <div className="datei-mini-hinweis" data-anker="pdf-seiten-fehler"><span>📄</span><b>{tt("Vorschau nicht möglich — bitte herunterladen.")}</b></div>;
  return (
    <div className={className} data-anker="pdf-seiten">
      {da.seiten.map((s) => (
        <img key={s.nr} src={s.bild} alt={`${titel} · ${tt("Seite")} ${s.nr}`} />
      ))}
    </div>
  );
}
