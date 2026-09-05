import { useEffect, useState } from "react";
import { tt } from "../i18n.js";
import { downloadDataUrl } from "../lib/files.js";

function dateiTyp(file) {
  const typ = String((file && file.type) || "").toLowerCase();
  const data = String((file && file.data) || "");
  if (typ) return typ;
  const treffer = /^data:([^;,]+)/i.exec(data);
  return treffer ? treffer[1].toLowerCase() : "application/octet-stream";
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
      fetch(file.data).then((r) => r.blob()).then((blob) => {
        if (!aktiv) return;
        url = URL.createObjectURL(blob);
        setObjekt({ fuer: file, url });
      }).catch(() => { if (aktiv) setObjekt({ fuer: file, url: "" }); });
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
  return (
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
}
