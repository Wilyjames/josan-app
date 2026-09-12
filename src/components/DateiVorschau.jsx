// Wortlaut n°204 : les deux défauts trouvés par la console sont corrigés. Le
// second était ici — l'aperçu demandait au réseau une pièce qu'il avait déjà
// en main (« Fetch API cannot load data:application/pdf… »).
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { tt } from "../i18n.js";
import { downloadDataUrl } from "../lib/files.js";

function dateiTyp(file) {
  const typ = String((file && file.type) || "").toLowerCase();
  const data = String((file && file.data) || "");
  if (typ) return typ;
  const treffer = /^data:([^;,]+)/i.exec(data);
  return treffer ? treffer[1].toLowerCase() : "application/octet-stream";
}

// ============================================================
//  12.09.2026 — « corrige » (Wilfrid) : L'APERÇU DEMANDAIT AU RÉSEAU CE QU'IL
//  AVAIT DÉJÀ EN MAIN.
//
//  MESURÉ EN PRODUCTION (build CGclL3Mh, recette rz-fixed-im-rahmen) :
//    « Fetch API cannot load data:application/pdf;… » @ DateiVorschau
//  `fetch(file.data)` sur une data-URL est une requête RÉSEAU aux yeux du
//  navigateur, et notre `connect-src` (public/_headers) ne permet pas `data:`.
//  Quand elle est refusée, le composant posait `url: ""` et l'écran restait sur
//  « PDF wird geladen … » : la pièce arrivée dans la cloche ne s'ouvrait pas.
//  Le geste réussissait ailleurs — une page servie par le Service Worker depuis
//  son cache ne porte pas l'en-tête — donc le même clic marchait ou non selon
//  d'où venait la page. C'est le pire des défauts : intermittent et invisible.
//
//  LE REMÈDE SUPPRIME LA QUESTION AU LIEU D'OUVRIR UNE PERMISSION. Une data-URL
//  porte ses octets : on les DÉCODE, ici, sans réseau. Rien à demander au CSP,
//  rien qui dépende du cache, et le même chemin pour tout le monde.
// ============================================================
/** Les octets d'une data-URL, décodés sur place. `null` si ce n'en est pas une
 *  ou si elle est illisible — l'appelant retombe alors sur son message d'attente
 *  plutôt que de monter un aperçu vide. */
export function dataUrlZuBlob(dataUrl) {
  const s = String(dataUrl || "");
  const komma = s.indexOf(",");
  if (!/^data:/i.test(s) || komma < 0) return null;
  const kopf = s.slice(5, komma);
  const typ = (kopf.split(";")[0] || "application/octet-stream").trim() || "application/octet-stream";
  const roh = s.slice(komma + 1);
  try {
    if (/;base64/i.test(kopf)) {
      const bin = atob(roh);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
      return new Blob([bytes], { type: typ });
    }
    // data-URL non encodée (rare, mais légale) : le texte est pourcent-encodé.
    return new Blob([decodeURIComponent(roh)], { type: typ });
  } catch { return null; }
}

/** Aperçu intégré pour éviter les onglets vides et les pop-ups bloqués. */
export default function DateiVorschau({ file, name, onClose }) {
  const [objekt, setObjekt] = useState({ fuer: null, url: "" });
  const objektUrl = objekt.fuer === file ? objekt.url : ""; // URL du PDF COURANT uniquement
  const [miniBild, setMiniBild] = useState(false);
  const typ = dateiTyp(file);
  const titel = (file && file.name) || name || tt("Dokument");
  const istBild = typ.startsWith("image/");
  const istPdf = typ.includes("pdf");

  useEffect(() => {
    let aktiv = true;
    let url = "";
    if (file && file.data && istPdf) {
      // Aucun `fetch` : les octets sont déjà là (voir l'en-tête de ce fichier).
      const blob = dataUrlZuBlob(file.data);
      if (blob) {
        url = URL.createObjectURL(blob);
        setObjekt({ fuer: file, url });
      } else {
        setObjekt({ fuer: file, url: "" });
      }
    }
    return () => {
      aktiv = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [file, istPdf]);

  useEffect(() => {
    const taste = (e) => { if (e.key === "Escape") onClose && onClose(); };
    window.addEventListener("keydown", taste);
    return () => window.removeEventListener("keydown", taste);
  }, [onClose]);

  if (!file || !file.data) return null;
  // ============================================================
  //  12.09.2026 — LE VOILE SORT DE LA VUE (famille du n°301).
  //
  //  MESURE À L'ÉCRAN (staging, fenêtre 1280×900, aperçu ouvert depuis la
  //  cloche) : `.datei-vorschau` faisait 1008×820 avec `top = -376`, son
  //  en-tête et le bouton « Herunterladen » entièrement au-dessus du bord.
  //  Le destinataire voyait un fond assombri et ne pouvait ni lire le nom,
  //  ni télécharger, ni fermer par la croix.
  //
  //  CAUSE : la cloche rend son panneau sous `HEADER.mainbar`, qui porte un
  //  `backdrop-filter`. Un `backdrop-filter` fait de l'élément un BLOC
  //  CONTENEUR pour ses descendants `position:fixed` : notre voile n'était
  //  plus ancré à l'écran mais à la barre (68 px de haut), et centrer 820
  //  dans 68 donne exactement -376. C'est le mécanisme du n°301, par une
  //  autre propriété et un autre ancêtre.
  //
  //  REMÈDE : le voile se pose sur `document.body`, hors de tout ancêtre
  //  filtré. Il répare TOUTES les cloches à pièce jointe et tous les
  //  appelants de ce composant, pas le seul chemin mesuré. Le banc n°301
  //  l'avait prévu : « si un jour un portail apparaît, ce banc doit être
  //  relu » — il l'est, et il exige désormais que ce portail existe.
  // ============================================================
  const voile = (
    <div className="datei-vorschau-bg" role="dialog" aria-modal="true" aria-label={titel}
      onClick={(e) => e.target === e.currentTarget && onClose && onClose()}>
      <div className="datei-vorschau">
        <div className="datei-vorschau-h">
          <b title={titel}>{titel}</b>
          <span className="grow" />
          <button className="btn-ghost sm" onClick={() => downloadDataUrl(titel, file.data)}>
            ⬇ {tt("Herunterladen")}
          </button>
          <button className="m-x" aria-label={tt("Schließen")} onClick={onClose}>{tt("×")}</button>
        </div>
        <div className="datei-vorschau-inhalt">
          {istBild && !miniBild && <img src={file.data} alt={titel}
            onLoad={(e) => setMiniBild(e.currentTarget.naturalWidth <= 2 && e.currentTarget.naturalHeight <= 2)} />}
          {istBild && miniBild && (
            <div className="datei-mini-hinweis">
              <span>📷</span><b>{titel}</b>
              <p>{tt("Diese alte Demo-Datei enthält nur ein 1 × 1 Pixel großes Platzhalterbild.")}</p>
              <small>{tt("Die Datei wurde geöffnet, enthält aber keine sichtbaren Bilddetails.")}</small>
            </div>
          )}
          {istPdf && !objektUrl && <div className="datei-mini-hinweis"><span>⏳</span><b>{tt("PDF wird geladen …")}</b></div>}
          {istPdf && objektUrl && <iframe src={objektUrl} title={titel} />}
          {!istBild && !istPdf && (
            <div className="empty">
              <span className="empty-ic" aria-hidden="true">📄</span><div>{tt("Für diesen Dateityp ist keine Vorschau verfügbar.")}</div>
              <button className="btn-dark" onClick={() => downloadDataUrl(titel, file.data)}>
                ⬇ {tt("Datei herunterladen")}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
  return typeof document !== "undefined" && document.body ? createPortal(voile, document.body) : voile;
}
