// ============================================================
//  M3 (08.12.2026) HOTFIX — le rognage d'une pièce de Tankbeleg (clé kraftstoff:beleg_zuschneiden_1208 ; le parent ne
//  monte rien sous AUS). Photo ou PDF (chaque page) : cadre à quatre poignées (cibles de 44 px), rotation de 90°,
//  « Automatisch » (bord du ticket détecté), « Ganze Seite » ; « Als PDF speichern » dépose UN PDF sous
//  une id neuve `<id>-zuschnitt` — l'original reste tel quel. Téléphone d'abord (390–440 px), clair et sombre : la
//  boîte de dialogue de la maison (.modal) et ses boutons, aucune règle CSS neuve.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { tt } from "../../../i18n.js";
import { getFileStand } from "../../../lib/files.js";
import DateiLink from "./DateiLink.jsx";
import { quelleSeiten, seiteDrehen, seiteAutoRahmen, seiteSchneiden, pdfAusSeiten, zuschnittSpeichern, rahmenZiehen,
  rahmenDrehen, drehungWeiter, zuschnittId, zuschnittBekannt, zuschnittFehlend, GANZ, ZUSCHNITT_UNLESBAR } from "../belegZuschnitt.js";

const GRIFF = 44;   // la cible tactile d'une poignée
const ECKEN = [["nw", 0, 0], ["ne", 1, 0], ["sw", 0, 1], ["se", 1, 1]];
const prozent = (v) => (v * 100).toFixed(3) + "%";

function Rahmen({ seite, rahmen, onRahmen, gesperrt }) {
  const flaeche = useRef(null);
  const zug = useRef(null);
  // la poignée tirée se lit sur l'élément (data-griff ; le cadre lui-même : « mitte ») — aucun ref lu au rendu
  const start = (e) => {
    if (gesperrt || !flaeche.current) return;
    e.preventDefault(); e.stopPropagation();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* sans capture : le glissé reste sur l'élément */ }
    const box = flaeche.current.getBoundingClientRect();
    zug.current = { griff: e.currentTarget.dataset.griff || "mitte", x: e.clientX, y: e.clientY, r: rahmen, bw: box.width || 1, bh: box.height || 1 };
  };
  const ziehen = (e) => {
    const z = zug.current;
    if (!z) return;
    e.preventDefault();
    onRahmen(rahmenZiehen(z.r, z.griff, (e.clientX - z.x) / z.bw, (e.clientY - z.y) / z.bh));
  };
  const ende = () => { zug.current = null; };
  return (
    <div style={{ padding: GRIFF / 2, textAlign: "center", lineHeight: 0 }}>
      <div ref={flaeche} data-anker="kraftstoff.zuschnitt-flaeche" style={{ position: "relative", display: "inline-block", maxWidth: "100%" }}>
        <img src={seite.src} alt={tt("Beleg")} draggable={false}
          style={{ display: "block", maxWidth: "100%", maxHeight: "min(48vh, 640px)", width: "auto", height: "auto", userSelect: "none" }} />
        <div aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
          <div style={{ position: "absolute", left: prozent(rahmen.x), top: prozent(rahmen.y), width: prozent(rahmen.w), height: prozent(rahmen.h),
            boxShadow: "0 0 0 100vmax rgba(10,14,20,.55)" }} />
        </div>
        <div data-anker="kraftstoff.zuschnitt-rahmen" onPointerDown={start} onPointerMove={ziehen} onPointerUp={ende} onPointerCancel={ende}
          style={{ position: "absolute", left: prozent(rahmen.x), top: prozent(rahmen.y), width: prozent(rahmen.w), height: prozent(rahmen.h),
            outline: "2px solid var(--akzent, #c29a4b)", outlineOffset: -1, touchAction: "none", cursor: gesperrt ? "default" : "move" }}>
          {ECKEN.map(([g, fx, fy]) => (
            <span key={g} role="presentation" data-griff={g} onPointerDown={start} onPointerMove={ziehen} onPointerUp={ende} onPointerCancel={ende}
              style={{ position: "absolute", left: `calc(${fx * 100}% - ${GRIFF / 2}px)`, top: `calc(${fy * 100}% - ${GRIFF / 2}px)`,
                width: GRIFF, height: GRIFF, display: "flex", alignItems: "center", justifyContent: "center", touchAction: "none",
                cursor: (g === "nw" || g === "se") ? "nwse-resize" : "nesw-resize" }}>
              <span style={{ width: 20, height: 20, borderRadius: "50%", background: "var(--akzent, #c29a4b)",
                border: "3px solid #fff", boxShadow: "0 1px 4px rgba(0,0,0,.5)", boxSizing: "border-box" }} />
            </span>))}
        </div>
      </div>
    </div>);
}

/** La boîte de dialogue : `dateiId` = l'ORIGINAL. `onFertig(zid)` reçoit l'id du PDF rogné. */
export function BelegZuschnittDialog({ dateiId, name = "", schritt = "", wer = null, onFertig, onAbbrechen, toast = null, startSeiten = null }) {
  const [datei, setDatei] = useState(null);
  const [seiten, setSeiten] = useState(startSeiten);   // [{ quelle, drehung, ansicht, rahmen }]
  const [nr, setNr] = useState(0);
  const [fehler, setFehler] = useState("");
  const [busy, setBusy] = useState(!startSeiten);
  useEffect(() => {
    if (startSeiten) return undefined;
    let lebt = true;
    (async () => {
      try {
        const { datei: f } = (await getFileStand(dateiId)) || {};
        if (!f || !f.data) throw new Error(tt("Datei gerade nicht lesbar (noch nicht hochgeladen oder keine Verbindung) — bitte später erneut öffnen."));
        const roh = await quelleSeiten(f);
        const fertig = [];
        for (const q of roh) fertig.push({ quelle: q, drehung: 0, ansicht: q, rahmen: await seiteAutoRahmen(q) });
        if (lebt) { setDatei(f); setSeiten(fertig); }
      } catch (e) {
        if (lebt) setFehler(String((e && e.message) || tt(ZUSCHNITT_UNLESBAR)));
      } finally { if (lebt) setBusy(false); }
    })();
    return () => { lebt = false; };
  }, [dateiId, startSeiten]);

  const s = seiten && seiten[nr];
  const setze = (neu) => setSeiten((alt) => alt.map((x, i) => (i === nr ? { ...x, ...neu } : x)));
  const drehen = async () => {
    if (!s) return;
    setBusy(true);
    try {
      const g = drehungWeiter(s.drehung);
      setze({ drehung: g, ansicht: await seiteDrehen(s.quelle, g), rahmen: rahmenDrehen(s.rahmen) });
    } catch (e) { setFehler(String((e && e.message) || "")); } finally { setBusy(false); }
  };
  const auto = async () => { if (!s) return; setBusy(true); try { setze({ rahmen: await seiteAutoRahmen(s.ansicht) }); } finally { setBusy(false); } };
  const speichern = async () => {
    if (!seiten || !seiten.length) return;
    setBusy(true); setFehler("");
    try {
      const geschnitten = [];
      for (const x of seiten) geschnitten.push(await seiteSchneiden(x.ansicht, x.rahmen));
      const pdf = await pdfAusSeiten(geschnitten);
      const zid = await zuschnittSpeichern(dateiId, { name: (datei && datei.name) || name, pdf, seiten: geschnitten.length, wer });
      if (toast) toast("✓ " + tt("Beleg zugeschnitten und als PDF gespeichert"));
      if (onFertig) onFertig(zid);
    } catch (e) {
      setFehler(tt("Nicht möglich") + " — " + String((e && e.message) || ""));
    } finally { setBusy(false); }
  };

  const el = (
    <div className="modal-bg" role="dialog" aria-modal="true" aria-labelledby="kzs-titel" data-anker="kraftstoff.zuschnitt-dialog"
      onKeyDown={(e) => { if (e.key === "Escape" && !busy && onAbbrechen) onAbbrechen(); }}>
      <div className="modal" style={{ maxWidth: 760 }}>
        <div className="modal-h"><h3 id="kzs-titel" style={{ margin: 0 }}>✂ {tt("Beleg zuschneiden")}{schritt ? " · " + schritt : ""}</h3></div>
        <div className="modal-b" style={{ paddingLeft: 12, paddingRight: 12 }}>
          <p className="hint" style={{ marginTop: 0 }}>{tt("Ecken auf den Rand des Belegs ziehen. Gespeichert wird ein PDF; das Original bleibt erhalten. An Lexoffice geht nur das zugeschnittene PDF.")}</p>
          {fehler && <p className="kf-chip rot" role="alert" data-anker="kraftstoff.zuschnitt-fehler" style={{ whiteSpace: "normal" }}>⚠ {fehler}</p>}
          {!s && !fehler && <p className="hint">{tt("Beleg wird geladen …")}</p>}
          {s && <Rahmen seite={s.ansicht} rahmen={s.rahmen} gesperrt={busy} onRahmen={(r) => setze({ rahmen: r })} />}
          {s && <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
            <button type="button" className="btn-ghost" data-anker="kraftstoff.zuschnitt-drehen" disabled={busy} onClick={drehen}>⟳ 90°</button>
            <button type="button" className="btn-ghost" data-anker="kraftstoff.zuschnitt-auto" disabled={busy} onClick={auto}>{tt("Automatisch")}</button>
            <button type="button" className="btn-ghost" data-anker="kraftstoff.zuschnitt-ganz" disabled={busy} onClick={() => setze({ rahmen: { ...GANZ } })}>{tt("Ganze Seite")}</button>
          </div>}
          {seiten && seiten.length > 1 && <div style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "center", marginTop: 8 }} data-anker="kraftstoff.zuschnitt-seiten">
            <button type="button" className="btn-ghost" aria-label={tt("Vorherige Seite")} disabled={busy || nr === 0} onClick={() => setNr(nr - 1)}>‹</button>
            <span className="fns">{tt("Seite")} {nr + 1} / {seiten.length}</span>
            <button type="button" className="btn-ghost" aria-label={tt("Nächste Seite")} disabled={busy || nr >= seiten.length - 1} onClick={() => setNr(nr + 1)}>›</button>
          </div>}
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", flexWrap: "wrap", marginTop: 12 }}>
            <button type="button" className="btn-ghost" disabled={busy && !!s} onClick={onAbbrechen}>{tt("Abbrechen")}</button>
            <button type="button" className="btn-prim" style={{ marginTop: 0 }} data-anker="kraftstoff.zuschnitt-speichern" disabled={busy || !s} onClick={speichern}>
              {busy && s ? tt("Wird gespeichert …") : "✂ " + tt("Als PDF speichern")}</button>
          </div>
        </div>
      </div>
    </div>);
  // au corps du document : monté sous une ligne « Lexoffice: » (.hint) ou une carte, il n'en hérite ni la police ni le
  // contexte d'empilement ; sans DOM (rendu serveur des bancs), en place
  return typeof document !== "undefined" && document.body ? createPortal(el, document.body) : el;
}

/** Au Tankbeleg (Leitstand · Belege), à côté de chaque pièce : « ✂ Zuschneiden », ou, une fois rognée, le PDF rogné
 *  (ouvrable) et « ✂ neu ». Le parent ne le monte que sous la clé. */
export function ZuschnittKnopf({ dateiId, nummer = 1, darf = true, wer = null, toast = null }) {
  const [offen, setOffen] = useState(false);
  const [fertig, setFertig] = useState(() => zuschnittBekannt(dateiId));
  useEffect(() => {
    if (fertig || !dateiId) return undefined;
    let lebt = true;
    zuschnittFehlend([dateiId]).then((f) => { if (lebt && !f.length) setFertig(true); }).catch(() => {});
    return () => { lebt = false; };
  }, [dateiId, fertig]);
  if (!dateiId) return null;
  return (<span className="no-print" data-anker="kraftstoff.zuschnitt" data-wert={fertig ? "fertig" : "offen"} style={KNOPF_ZEILE}>
    {fertig && <DateiLink dateiId={zuschnittId(dateiId)} name={`${tt("Beleg")} ${nummer} · ${tt("zugeschnitten (PDF)")}`} />}
    {darf && <button type="button" className="linkbtn" data-anker="kraftstoff.zuschnitt-oeffnen" onClick={() => setOffen(true)}
      style={KNOPF}>✂ {tt(fertig ? "Neu zuschneiden" : "Zuschneiden")}</button>}
    {!fertig && <span className="kf-chip orange" data-anker="kraftstoff.zuschnitt-fehlt">{tt("Noch nicht zugeschnitten")}</span>}
    {offen && <BelegZuschnittDialog dateiId={dateiId} name={`${tt("Beleg")} ${nummer}`} wer={wer} toast={toast}
      onFertig={() => { setFertig(true); setOffen(false); }} onAbbrechen={() => setOffen(false)} />}
  </span>);
}

//  la rangée du Tankbeleg : un groupe qui passe à la ligne d'un bloc ; le bouton garde une cible de 44 px de haut
const KNOPF_ZEILE = Object.freeze({ display: "inline-flex", flexWrap: "wrap", alignItems: "center", gap: "0 10px", marginLeft: 6, maxWidth: "100%", verticalAlign: "middle" });
const KNOPF = Object.freeze({ minHeight: 44, display: "inline-flex", alignItems: "center" });

export default BelegZuschnittDialog;
