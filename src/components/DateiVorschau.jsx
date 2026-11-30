// Wortlaut n°204 : les deux défauts trouvés par la console sont corrigés. Le
// second était ici — l'aperçu demandait au réseau une pièce qu'il avait déjà
// en main (« Fetch API cannot load data:application/pdf… »).
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { tt } from "../i18n.js";
import { downloadDataUrl } from "../lib/files.js";
import { dateiAusgeben, mobilGeraet } from "../lib/dateiAusgabe.js";   // MOBIL-B (30.11.2026) : la porte de sortie commune
import { dataUrlZuBlob } from "../lib/data-url.js";
import PdfSeiten from "./PdfSeiten.jsx";
// 02.11.2026 · HOTFIX : le PDF est peint par pdf.js (`PdfSeiten`), plus par
// le lecteur du navigateur dans un cadre — refusé en production par
// `object-src 'none'`, absent de Chrome Android et de l'APK. Le cadre ne
// reste qu'en secours. Le pourquoi au long : l'en-tête de PdfSeiten.jsx.

function dateiTyp(file) {
  const typ = String((file && file.type) || "").toLowerCase();
  const data = String((file && file.data) || "");
  if (typ) return typ;
  const treffer = /^data:([^;,]+)/i.exec(data);
  return treffer ? treffer[1].toLowerCase() : "application/octet-stream";
}

/** Aperçu intégré pour éviter les onglets vides et les pop-ups bloqués. */
export default function DateiVorschau({ file, name, onClose }) {
  // 24.09.2026 — L'URL SE CALCULE, ELLE NE SE POSE PLUS DANS UN ÉTAT.
  //  Le décodage d'une data-URL est SYNCHRONE depuis le n°441 : plus rien
  //  n'attend le réseau. Garder un `useState` posé depuis un effet faisait
  //  donc deux rendus au lieu d'un, dont le premier montrait « PDF wird
  //  geladen … » pour une pièce déjà entièrement là, et la règle
  //  `set-state-in-effect` le disait. La valeur est dérivée du `file` : elle
  //  se calcule au rendu, et l'effet ne garde que ce qui lui revient
  //  vraiment, la RESTITUTION de l'URL. Le message d'attente reste pour le
  //  seul cas qui l'appelle encore : une data-URL illisible, qui rend "".
  const [miniFuer, setMiniFuer] = useState(null); const miniBild = !!file && !!file.data && miniFuer === file.data; const setMiniBild = (ja) => setMiniFuer(ja ? file.data : null);   // mod-components 9 : le verdict « image 1 × 1 » vaut pour CE fichier — un autre fichier ouvert dans la même fenêtre repart de zéro
  const typ = dateiTyp(file);
  const titel = (file && file.name) || name || tt("Dokument");
  const istBild = typ.startsWith("image/");
  const istPdf = typ.includes("pdf");
  const objektUrl = useMemo(() => {
    if (!(file && file.data && istPdf)) return "";
    // Aucun `fetch` : les octets sont déjà là (voir l'en-tête de ce fichier).
    const blob = dataUrlZuBlob(file.data, "application/pdf");   // LOT L 11.11.2026 : Vorschau und « neuer Tab » öffnen ein PDF — nie das, was die data-URL als Typ angibt (text/html unter falschem Namen)
    return blob ? URL.createObjectURL(blob) : "";
  }, [file, istPdf]);

  //  La contrepartie du calcul ci-dessus : chaque URL fabriquée est rendue au
  //  navigateur quand elle change, et à la fermeture. Le drapeau « aktiv » qui
  //  vivait ici ne servait plus depuis que le décodage est synchrone : il
  //  n'était jamais relu, et un garde qu'on ne lit pas ne garde rien.
  useEffect(() => {
    if (!objektUrl) return undefined;
    return () => URL.revokeObjectURL(objektUrl);
  }, [objektUrl]);

  const neuerTab = () => {
    if (!objektUrl) return;
    // MOBIL-B (30.11.2026) : au téléphone, une URL de Blob dans un onglet de la PWA iOS
    // s'ouvre blanche (l'onglet n'a pas le Blob) — la fenêtre de partage à la place
    // (« In Dateien sichern », Bücher, Drucken). Au bureau, l'onglet d'hier.
    if (mobilGeraet()) { dateiAusgeben({ dataUrl: file.data, type: "application/pdf", name: titel }).catch(() => {}); return; }
    const w = window.open(objektUrl, "_blank");
    if (!w) downloadDataUrl(titel, file.data);
  };

  // 03.11.2026 — « Teilen » (WhatsApp, E-Mail …) là où l'appareil sait
  // partager un FICHIER ; sinon le bouton ne s'offre pas.
  const teilenDatei = useMemo(() => {
    try {
      const blob = file && file.data ? dataUrlZuBlob(file.data) : null;
      if (!blob || typeof File === "undefined") return null;
      const f = new File([blob], titel, { type: blob.type || typ });
      return typeof navigator !== "undefined" && navigator.canShare && navigator.canShare({ files: [f] }) ? f : null;
    } catch { return null; }
  }, [file, titel, typ]);
  const teilen = async () => {
    try { await navigator.share({ files: [teilenDatei], title: titel }); }
    catch (e) { if (!e || e.name !== "AbortError") downloadDataUrl(titel, file.data); }
  };
  // Un appareil sans lecteur PDF intégré (Android, l'APK) montre un cadre
  // vide : là, le secours est un panneau qui dit quoi faire, pas un cadre.
  const ohnePdfLeser = typeof navigator !== "undefined" && navigator.pdfViewerEnabled === false;

  useEffect(() => {
    const taste = (e) => { if (e.key === "Escape" && !e.defaultPrevented) onClose && onClose(); };   // REV-COMPONENTS 4 : Échap déjà pris par une question au-dessus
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
          {teilenDatei && (
            <button className="btn-ghost sm dv-knopf" data-anker="datei-vorschau-teilen" onClick={teilen} title={tt("Teilen")}>
              <span aria-hidden="true">⤴</span><span className="dv-txt">{tt("Teilen")}</span>
            </button>
          )}
          {istPdf && objektUrl && (
            <button className="btn-ghost sm dv-knopf" data-anker="datei-vorschau-neuer-tab" onClick={neuerTab} title={tt("In neuem Tab öffnen")}>
              <span aria-hidden="true">↗</span><span className="dv-txt">{tt("In neuem Tab öffnen")}</span>
            </button>
          )}
          <button className="btn-ghost sm dv-knopf" data-anker="datei-vorschau-laden" onClick={() => downloadDataUrl(titel, file.data)} title={tt("Herunterladen")}>
            <span aria-hidden="true">⬇</span><span className="dv-txt">{tt("Herunterladen")}</span>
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
          {istPdf && objektUrl && (
            <PdfSeiten data={file.data} titel={titel} className="datei-vorschau-seiten"
              ersatz={ohnePdfLeser
                ? <div className="empty" data-anker="datei-vorschau-ersatz">
                    <span className="empty-ic" aria-hidden="true">📄</span>
                    <div>{tt("Die Vorschau lässt sich auf diesem Gerät nicht anzeigen.")}</div>
                    <div className="rowbtns" style={{ justifyContent: "center" }}>
                      <button className="btn-dark" onClick={() => downloadDataUrl(titel, file.data)}>⬇ {tt("Herunterladen")}</button>
                      <button className="btn-ghost" onClick={neuerTab}>↗ {tt("In neuem Tab öffnen")}</button>
                    </div>
                  </div>
                : <iframe src={objektUrl} title={titel} />} />
          )}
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
