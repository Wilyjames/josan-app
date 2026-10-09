// ============================================================
//  MaterialScan — résout un QR/Code vers un article, multi-plateforme.
//    · iPhone ET Android : l'appareil photo NATIF scanne le QR (il encode une
//      URL ?mat=<id>) → ouvre l'app sur l'article. Rappel affiché ici.
//    · Bonus Android/Chrome : scanner intégré via l'API BarcodeDetector.
//    · Partout : saisie MANUELLE du code court (M-XXXXXX) — fallback iPhone.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
import { scanArtikel } from "../logic.js";

export default function MaterialScan({ inventar = [], onErkannt, onClose, toast }) {
  const [code, setCode] = useState("");
  const [kamera, setKamera] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const hatDetector = typeof window !== "undefined" && "BarcodeDetector" in window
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
    const hit = scanArtikel(text, inventar);
    if (!hit) { toast && toast(tt("Kein Artikel zu diesem Code gefunden"), "err"); return false; }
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
    const detector = new window.BarcodeDetector({ formats: ["qr_code"] });
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        streamRef.current = stream;
        if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play(); }
        const tick = async () => {
          if (stop) return;
          try {
            const codes = await detector.detect(videoRef.current);
            if (codes && codes.length && treffer(codes[0].rawValue)) return;
          } catch { /* frame illisible */ }
          timer = setTimeout(tick, 350);
        };
        tick();
      // 09.10.2026 : un REFUS d'accès n'est pas une caméra absente, et la
      // personne ne peut le lever que si l'écran le lui dit.
      } catch (e) {
        const verweigert = e && (e.name === "NotAllowedError" || e.name === "SecurityError");
        setKamera(false);
        toast && toast(!verweigert ? tt("Kamera nicht verfügbar — bitte Code manuell eingeben")
          : tt("Kamera-Zugriff nicht erlaubt — bitte in den Einstellungen des Telefons (App → Berechtigungen → Kamera) erlauben, oder den Code manuell eingeben"), "warn");
      }
    })();
    return () => { stop = true; if (timer) clearTimeout(timer); stopKamera(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kamera]);

  useEffect(() => () => stopKamera(), []);

  const manuell = () => { if (treffer(code)) setCode(""); };

  return (
    <div className="modal-bg" onClick={() => { stopKamera(); onClose(); }}>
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
                ? <button className="btn-prim" onClick={() => setKamera(true)}>📸 {tt("Kamera-Scanner öffnen")}</button>
                : <div style={{ position: "relative" }}>
                    <video ref={videoRef} playsInline muted style={{ width: "100%", borderRadius: 10, background: "#000" }} />
                    <button className="btn-ghost sm" style={{ marginTop: 6 }} onClick={() => { stopKamera(); setKamera(false); }}>{tt("Kamera stoppen")}</button>
                  </div>}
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
