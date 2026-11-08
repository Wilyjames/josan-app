// ============================================================
//  MaterialScan — résout un QR/Code vers un article, multi-plateforme.
//    · iPhone ET Android : l'appareil photo NATIF scanne le QR (il encode une
//      URL ?mat=<id>) → ouvre l'app sur l'article. Rappel affiché ici.
//    · Scanner intégré PARTOUT : BarcodeDetector, sinon jsQR (iPhone) — qrLeser.js, 11-M5.
//    · Partout : saisie MANUELLE du code court (M-XXXXXX) — fallback iPhone.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
import { scanArtikel, MAT_QR_ERSETZT } from "../logic.js";
import { KAMERA_TEXT, kameraGrund, kameraCode } from "../kamera.js";
import { plattformVon } from "../../assistent/stimme.js"; import { qrLeserErstellen } from "../qrLeser.js"; // 11-M5 : BarcodeDetector ou jsQR
import { bsQrTokenAusText, BS_QR_AUS, BS_QR_SCHALTER } from "../baustellenQrLogik.js"; import { schalterAn } from "../../../data/backendFlag.js";   // Meldung 11 : Ausgabe-QR je Baustelle

import { MqIc } from "../../maDesign3/MqIc.jsx";

export default function MaterialScan({ inventar = [], onErkannt, onClose, toast, onBaustelle = null, mq = false }) {
  const [code, setCode] = useState("");
  const [kamera, setKamera] = useState(false);
  // Clause 537 : la phrase d'un échec de la caméra et son code brut. Elle
  // reste dans la fenêtre (un toast s'efface en 7 s, le chemin a six étapes).
  const [kameraFehler, setKameraFehler] = useState(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null); const fondGeste = useRef(false);   // ABW-FUHRPARK-02, meme famille : les DEUX bouts du geste, l.103
  const hatDetector = typeof window !== "undefined" // 11-M5 : un lecteur existe partout (jsQR en repli), seule la caméra compte
    && typeof navigator !== "undefined" && navigator.mediaDevices;

  const stopKamera = () => {
    const s = streamRef.current;
    if (s) { s.getTracks().forEach((t) => t.stop()); streamRef.current = null; }
  };

  // Bloc 19 : anti-double-scan — le MÊME code dans les 5 secondes est un
  // rebond de la caméra, pas un deuxième matériel.
  const letzterScan = useRef({ code: "", ts: 0 });
  const treffer = (text) => {
    const jetzt = Date.now();
    if (clean(text) && letzterScan.current.code === clean(text)
      && jetzt - letzterScan.current.ts < 5000) {
      toast && toast(tt("Doppelter Scan ignoriert — dieser Code wurde eben schon erkannt"), "warn");
      return false;
    }
    // Meldung 11 : un QR d'Ausgabe de Baustelle ouvre la liste de cette Baustelle.
    const bsToken = bsQrTokenAusText(text);
    if (bsToken) {
      if (!schalterAn(BS_QR_SCHALTER)) { toast && toast(tt(BS_QR_AUS), "warn"); return false; }   // K1-MATERIAL-FIX-2 : Schalter AUS
      if (!onBaustelle) { toast && toast(tt("Baustellen-QR-Code — die Ausgabe je Baustelle bucht man unter „Mein Material“"), "warn"); return false; }
      letzterScan.current = { code: clean(text), ts: jetzt }; stopKamera(); setKamera(false); onBaustelle(bsToken); return true;
    }
    const hit = scanArtikel(text, inventar);
    if (!hit) { toast && toast(tt("Kein Artikel zu diesem Code gefunden"), "err"); return false; }
    // K4-QR-NEU : un QR renouvelé — l'ancien est nommé, jamais ouvert.
    if (hit.ersetzt && hit.ersetzt.length) { toast && toast(tt(MAT_QR_ERSETZT) + ": " + hit.ersetzt.join(" / "), "err"); return false; }
    // n°287 : deux articles peuvent porter le même code court. On ne tranche
    // pas à la place de l'homme — on NOMME ceux qui se disputent le code.
    if (hit.mehrdeutig && hit.mehrdeutig.length) {
      toast && toast(tt("Dieser Code gehört zu mehreren Artikeln — bitte in der Artikelliste öffnen")
        + ": " + hit.mehrdeutig.join(" / "), "err");
      return false;
    }
    letzterScan.current = { code: clean(text), ts: jetzt };
    stopKamera(); setKamera(false); onErkannt(hit.artikelId, hit.einheitNr); return true;
  };

  useEffect(() => {
    if (!kamera || !hatDetector) return;
    let stop = false, timer = null;
    let detector = null; // 11-M5 : natif ou jsQR, choisi une fois la caméra ouverte (qrLeser.js)
    (async () => {
      // Clause 537 : seule une erreur de l'ACCÈS est un refus de la caméra ;
      // un `play()` refusé de l'aperçu ne l'est pas.
      let zugriff = true;
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        zugriff = false;
        // BUGS-947 · S172-1 — LA CAMERA RESTE ALLUMEE SI LE NETTOYAGE A DEJA
        // COURU. L'autorisation est asynchrone : l'ecran peut etre demonte (ou
        // la camera refermee) PENDANT l'attente. Au retour, le flux etait
        // range dans `streamRef` sans que personne ne regarde `stop` — et le
        // nettoyage, lui, avait deja fini son travail sur un `streamRef` vide.
        // Plus rien n'eteignait les pistes : la LED du telephone restait
        // allumee, et le micro-casque de la camera avec elle.
        if (stop) { stream.getTracks().forEach((t) => t.stop()); return; }
        streamRef.current = stream;
        detector = await qrLeserErstellen(window); if (stop) return; if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play(); }
        const tick = async () => {
          if (stop) return;
          try {
            const wert = await detector.lesen(videoRef.current);
            if (wert && treffer(wert)) return;
          } catch { /* frame illisible */ }
          timer = setTimeout(tick, 350);
        };
        tick();
      // 09.10.2026 : un REFUS d'accès n'est pas une caméra absente, et la
      // personne ne peut le lever que si l'écran le lui dit. 10.10.2026,
      // clause 537 : et l'écran lui dit OÙ, selon son appareil.
      } catch (e) {
        setKamera(false);
        const grund = zugriff ? kameraGrund(e, plattformVon()) : null;
        const text = !grund ? tt("Kamera nicht verfügbar — bitte Code manuell eingeben") : tt(KAMERA_TEXT[grund]);
        setKameraFehler({ text, code: kameraCode(e) });
      }
    })();
    return () => { stop = true; if (timer) clearTimeout(timer); stopKamera(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kamera]);

  useEffect(() => () => stopKamera(), []);

  const manuell = () => { if (treffer(code)) setCode(""); };

  // LAUF 4 · MA-DESIGN-3 — la feuille « QR-Code scannen » de la maquette MA
  // (mtScanSheet), pour le seul Mitarbeiter (`mq`). Mêmes gestes : la caméra,
  // le code manuel, le refus caméra qui dit où. Les écrans Dispo gardent la boîte.
  if (mq) {
    const zu = () => { stopKamera(); onClose(); };
    return (<>
      <div className="scrim on" onMouseDown={(e) => { fondGeste.current = e.target === e.currentTarget; }} onMouseUp={(e) => { fondGeste.current = fondGeste.current && e.target === e.currentTarget; }} onClick={(e) => { if (fondGeste.current && e.target === e.currentTarget) zu(); }} />
      <div className="sheet on" role="dialog" aria-modal="true">
        <div className="sh-h"><span className="tic" style={{ "--c": "var(--gold-d)", "--c-s": "var(--gold-p)" }}><MqIc n="cam" /></span><span><b>{tt("QR-Code scannen")}</b><small>{tt("Am Material oder an der Baustelle")}</small></span><button className="x" aria-label={tt("Schließen")} onClick={zu}><MqIc n="x" /></button></div>
        <div className="sh-b">
          <div className="mt-vf">{kamera ? <video ref={videoRef} playsInline muted /> : null}<span></span><span></span><span></span><span></span><p>{kameraFehler ? kameraFehler.text : tt("QR-Code in den Rahmen halten")}</p></div>
          {kameraFehler && kameraFehler.code ? <p className="nk-h" role="alert" data-anker="material.kamera-fehler"><span data-anker="material.kamera-code">({kameraFehler.code})</span></p> : null}
          {hatDetector && (!kamera
            ? <button className="btn line full" onClick={() => { setKameraFehler(null); setKamera(true); }}><MqIc n="cam" />{tt("Kamera-Scanner öffnen")}</button>
            : <button className="btn line full" onClick={() => { stopKamera(); setKamera(false); }}>{tt("Kamera stoppen")}</button>)}
          <label className="fld">{tt("Oder Code manuell eingeben (steht unter dem QR, z. B. M-AB12CD)")}<span className="mt-man"><input className="inp2" value={code} autoFocus placeholder="M-…" autoCapitalize="characters"
            onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") manuell(); }} /><button className="btn pri" disabled={!code.trim()} onClick={manuell}>{tt("Öffnen")}</button></span></label>
          <p className="nk-h">{tt("Am einfachsten: mit der normalen Kamera-App (iPhone & Android) den QR scannen — sie öffnet die App direkt beim Artikel.")}</p>
        </div>
      </div>
    </>);
  }

  return (
    <div className="modal-bg" onMouseDown={(e) => { fondGeste.current = e.target === e.currentTarget; }} onMouseUp={(e) => { fondGeste.current = fondGeste.current && e.target === e.currentTarget; }} onClick={(e) => { if (fondGeste.current && e.target === e.currentTarget) { stopKamera(); onClose(); } }}>
      <div className="modal schmal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-h"><b>📷 {tt("Material scannen")}</b>
          <button className="m-x" aria-label="Schließen" onClick={() => { stopKamera(); onClose(); }}>{tt("×")}</button></div>
        <div className="modal-b">
          <div className="hint">
            {tt("Am einfachsten: mit der normalen Kamera-App (iPhone & Android) den QR scannen — sie öffnet die App direkt beim Artikel.")}
          </div>

          {hatDetector && (
            <div style={{ marginTop: 10 }}>
              {!kamera
                ? <button className="btn-prim" onClick={() => { setKameraFehler(null); setKamera(true); }}>📸 {tt("Kamera-Scanner öffnen")}</button>
                : <div style={{ position: "relative" }}>
                    <video ref={videoRef} playsInline muted style={{ width: "100%", borderRadius: 10, background: "#000" }} />
                    <button className="btn-ghost sm" style={{ marginTop: 6 }} onClick={() => { stopKamera(); setKamera(false); }}>{tt("Kamera stoppen")}</button>
                  </div>}
              {kameraFehler ? (
                <p className="hint" role="alert" data-anker="material.kamera-fehler" style={{ marginTop: 8 }}>
                  {kameraFehler.text}
                  {kameraFehler.code ? <span data-anker="material.kamera-code"> ({kameraFehler.code})</span> : null}
                </p>
              ) : null}
            </div>
          )}

          <div className="fp-form" style={{ marginTop: 12 }}>
            <label className="lbl">{tt("Oder Code manuell eingeben (steht unter dem QR, z. B. M-AB12CD)")}
              <input className="inp" value={code} autoFocus
                placeholder="M-XXXXXX" onChange={(e) => setCode(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") manuell(); }} /></label>
            <div className="kf-lt-akt" style={{ gridColumn: "1 / -1" }}>
              <button className="btn-prim" disabled={!code.trim()} onClick={manuell}>{tt("Öffnen")}</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
