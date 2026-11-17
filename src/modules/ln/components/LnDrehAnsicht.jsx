// ============================================================
//  HF22 · 17.11.2026 (propriétaire, via M6) — L'OUTIL « LEISTUNGSNACHWEIS
//  DREHEN ». « les PDF des Leistungsnachweise viennent souvent penchés — on
//  doit avoir un outil pour tourner le Leistungsnachweis ».
//
//  `LnDateiVorschau` remplace `DateiVorschau` là où un Leistungsnachweis
//  s'ouvre pour être contrôlé. Clé `ln:drehen` éteinte, profil sans le droit,
//  pièce qui n'appartient à aucun Nachweis : c'est `DateiVorschau`, mot pour
//  mot. Sinon la même fenêtre, avec par page « ↺ 90° », « ↻ 90° », « 180° »,
//  l'aperçu tout de suite, puis « Drehung speichern » (la porte
//  modules/ln/lnDrehen.js : une Fassung neuve, l'ancienne reste rangée).
//  `LnDrehKnopf` : le même outil derrière un bouton, pour un aperçu posé à côté.
// ============================================================
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { tt } from "../../../i18n.js";
import DateiVorschau from "../../../components/DateiVorschau.jsx";
import { downloadDataUrl } from "../../../lib/files.js";
import { pdfAnsehen } from "../../../lib/dokument/geraet.js";
import { queryClient } from "../../../data/queryClient.js";
import { gradNorm, schritteListe, istPdfDatei, istBildDatei, pdfDrehen, bildDrehen } from "../../../lib/dateiDrehen.js";
import { lnDrehenAn, lnDrehenDarf, lnDrehZielLesen, lnDrehen } from "../lnDrehen.js";
import { LN_DREH_STIL } from "../lnDrehenStil.js";

const GESTEN = [{ grad: 270, text: "↺ 90°", titel: "Nach links drehen" }, { grad: 90, text: "↻ 90°", titel: "Nach rechts drehen" }, { grad: 180, text: "180°", titel: "Auf den Kopf drehen" }];

/** La fenêtre de l'outil. `basis` = la pièce telle qu'elle est rangée. */
export function LnDrehAnsicht({ file, fileId, name, baustelle = "", onClose, onGedreht, setLnState, toast, malen = pdfAnsehen }) {
  const [basis, setBasis] = useState({ fileId, data: file.data });
  const [schritte, setSchritte] = useState({});
  const [entwurf, setEntwurf] = useState(file.data);
  const [seiten, setSeiten] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState("");
  const titel = (file && file.name) || name || tt("Leistungsnachweis");
  const istPdf = istPdfDatei(file);
  const istBild = !istPdf && istBildDatei(file);
  const offen = schritteListe(schritte).length > 0;

  useEffect(() => {
    if (!istPdf) return undefined;
    let aktiv = true;
    malen({ data: entwurf, name: titel, type: "application/pdf" }, { breite: 1000 })
      .then((r) => { if (aktiv) setSeiten(r.seiten); })
      .catch(() => { if (aktiv) { setSeiten([]); setFehler(tt("Vorschau nicht möglich — bitte herunterladen.")); } });
    return () => { aktiv = false; };
  }, [entwurf, istPdf, titel, malen]);

  useEffect(() => {
    const taste = (e) => { if (e.key === "Escape" && !e.defaultPrevented) onClose && onClose(); };
    window.addEventListener("keydown", taste);
    return () => window.removeEventListener("keydown", taste);
  }, [onClose]);

  const anwenden = async (neu) => {
    setFehler(""); setLaeuft(true);
    try {
      setEntwurf(istPdf ? await pdfDrehen(basis.data, neu) : await bildDrehen(basis.data, neu[1] || 0));
      setSchritte(neu);
    } catch (e) { setFehler(klartextBreit(tt((e && e.message) || "Drehen nicht möglich"))); }
    finally { setLaeuft(false); }
  };
  const drehe = (nummern, grad) => {
    const neu = { ...schritte };
    for (const nr of nummern) neu[nr] = gradNorm((neu[nr] || 0) + grad);
    return anwenden(neu);
  };
  const speichern = async () => {
    setFehler(""); setLaeuft(true);
    try {
      const r = await lnDrehen({ fileId: basis.fileId, schritte, baustelle });
      setBasis({ fileId: r.dateiId, data: r.datei.data }); setEntwurf(r.datei.data); setSchritte({});
      // L'écran relit le Nachweis : l'état React de l'app (`setLnState`, comme les portes voisines) et les lectures par requête.
      if (setLnState) setLnState(r.ln);
      try { queryClient.invalidateQueries({ queryKey: ["ln"] }); } catch { /* l'écran se relira au prochain passage */ }
      if (toast) toast(tt("Drehung gespeichert — die vorherige Fassung bleibt erhalten."));
      if (onGedreht) onGedreht({ ...r.datei, name: titel, fileId: r.dateiId });
    } catch (e) { setFehler(klartextBreit(tt((e && e.message) || "Speichern nicht möglich"))); }
    finally { setLaeuft(false); }
  };

  const nummern = istPdf ? (seiten || []).map((s) => s.nr) : [1];
  const knoepfe = (ziel, anker) => GESTEN.map((g) => (
    <button key={g.grad} type="button" className="btn-ghost sm" data-anker={`${anker}-${g.grad}`} disabled={laeuft}
      title={tt(g.titel)} aria-label={tt(g.titel)} onClick={() => drehe(ziel, g.grad)}>{g.text}</button>));

  const voile = (
    <div className="datei-vorschau-bg" role="dialog" aria-modal="true" aria-label={titel} data-anker="ln-drehen"
      onClick={(e) => e.target === e.currentTarget && onClose && onClose()}>
      <style>{LN_DREH_STIL}</style>
      <div className="datei-vorschau">
        <div className="datei-vorschau-h">
          <b title={titel}>{titel}</b>
          <span className="grow" />
          <button className="btn-ghost sm dv-knopf" data-anker="ln-drehen-laden" onClick={() => downloadDataUrl(titel, entwurf)} title={tt("Herunterladen")}>
            <span aria-hidden="true">⬇</span><span className="dv-txt">{tt("Herunterladen")}</span>
          </button>
          <button className="m-x" aria-label={tt("Schließen")} onClick={onClose}>{tt("×")}</button>
        </div>
        <div className="ln-dreh-leiste" data-anker="ln-drehen-leiste">
          {nummern.length > 1
            ? <><span className="ln-dreh-hinweis">{tt("Alle Seiten")}</span>{knoepfe(nummern, "ln-drehen-alle")}</>
            : <span className="ln-dreh-hinweis">{tt("Liegt der Leistungsnachweis schief? Drehen, dann speichern.")}</span>}
          <span className="grow" />
          {offen && <span className="ln-dreh-offen" data-anker="ln-drehen-offen">{tt("nicht gespeichert")}</span>}
          {offen && <button type="button" className="btn-ghost sm" data-anker="ln-drehen-zurueck" disabled={laeuft} onClick={() => anwenden({})}>{tt("Zurücksetzen")}</button>}
          <button type="button" className="btn-dark sm" data-anker="ln-drehen-speichern" disabled={!offen || laeuft} title={!offen ? tt("Noch nichts gedreht") : laeuft ? tt("Bitte warten …") : ""} onClick={speichern}>
            {laeuft ? tt("Bitte warten …") : tt("Drehung speichern")}</button>
          {fehler && <span className="ln-dreh-fehler" role="alert" data-anker="ln-drehen-fehler">{fehler}</span>}
        </div>
        <div className="ln-dreh-inhalt">
          {istPdf && !seiten && <div className="datei-mini-hinweis"><span>⏳</span><b>{tt("PDF wird geladen …")}</b></div>}
          {istPdf && (seiten || []).map((s) => (
            <figure key={s.nr} className="ln-dreh-seite" data-anker="ln-drehen-seite" data-seite={s.nr}>
              <div className="ln-dreh-knoepfe"><b>{tt("Seite")} {s.nr}</b>{knoepfe([s.nr], `ln-drehen-s${s.nr}`)}</div>
              <img src={s.bild} alt={`${titel} · ${tt("Seite")} ${s.nr}`} />
            </figure>))}
          {istBild && (
            <figure className="ln-dreh-seite" data-anker="ln-drehen-seite" data-seite="1">
              <div className="ln-dreh-knoepfe">{knoepfe([1], "ln-drehen-s1")}</div>
              <img src={entwurf} alt={titel} />
            </figure>)}
        </div>
      </div>
    </div>
  );
  return typeof document !== "undefined" && document.body ? createPortal(voile, document.body) : voile;
}

/** L'aperçu d'un Leistungsnachweis : `DateiVorschau`, ou l'outil quand la clé
 *  est allumée, que le profil a le droit et que la pièce est celle d'un Nachweis. */
export default function LnDateiVorschau({ file, name, onClose, fileId = null, baustelle = "", onGedreht, setLnState, toast }) {
  const id = String(fileId || (file && file.fileId) || "");
  const moeglich = !!(file && file.data) && !!id && lnDrehenAn() && lnDrehenDarf() && (istPdfDatei(file) || istBildDatei(file));
  const [ziel, setZiel] = useState(null);   // { fuer, da }
  useEffect(() => {
    if (!moeglich) return undefined;
    let aktiv = true;
    lnDrehZielLesen(id).then((z) => { if (aktiv) setZiel({ fuer: id, da: !!z }); }).catch(() => { if (aktiv) setZiel({ fuer: id, da: false }); });
    return () => { aktiv = false; };
  }, [moeglich, id]);
  if (!moeglich) return <DateiVorschau file={file} name={name} onClose={onClose} />;
  const urteil = ziel && ziel.fuer === id ? ziel : null;
  if (!urteil) return null;   // le temps de lire à quel Nachweis la pièce appartient (le cache, un instant)
  if (!urteil.da) return <DateiVorschau file={file} name={name} onClose={onClose} />;
  return <LnDrehAnsicht key={id} file={file} fileId={id} name={name} baustelle={baustelle} onClose={onClose} onGedreht={onGedreht} setLnState={setLnState} toast={toast} />;
}

/** Le même outil derrière un bouton (aperçu posé à côté d'une liste). Sans
 *  la clé ou sans le droit : rien. */
export function LnDrehKnopf({ file, fileId = null, baustelle = "", onGedreht, setLnState, toast, className = "btn-ghost" }) {
  const [offen, setOffen] = useState(false);
  const id = String(fileId || (file && file.fileId) || "");
  if (!(file && file.data) || !id || !lnDrehenAn() || !lnDrehenDarf()) return null;
  return (<>
    <button type="button" className={className} data-anker="ln-drehen-oeffnen" onClick={() => setOffen(true)}>↻ {tt("Drehen")}</button>
    {offen && <LnDateiVorschau file={file} fileId={id} name={file.name} baustelle={baustelle} toast={toast} setLnState={setLnState}
      onClose={() => setOffen(false)} onGedreht={onGedreht} />}
  </>);
}
