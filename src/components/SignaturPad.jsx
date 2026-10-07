// ============================================================
//  SignaturPad — signature au doigt/stylet sur le téléphone
//  (Wortlaut 23.07 : « le protocole doit se signer sur le téléphone »).
//  Canvas responsive, pointer events (touch + souris), export PNG dataURL
//  via onChange(dataUrl|null). Aucune dépendance.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../i18n.js";

export default function SignaturPad({ onChange, height = 150, t = tt }) {
  const canvasRef = useRef(null);
  const zeichnet = useRef(false);
  // leerRef = vérité pour la LOGIQUE (un trait ultra-rapide peut finir avant
  // le re-render React — l'état seul perdrait la signature) ; l'état ne sert
  // qu'au libellé « unterschrieben ».
  const leerRef = useRef(true);
  const [leer, setLeer] = useState(true);

  useEffect(() => {
    const c = canvasRef.current; if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    const w = c.offsetWidth;
    c.width = w * dpr; c.height = height * dpr;
    const ctx = c.getContext("2d");
    ctx.scale(dpr, dpr);
    ctx.lineWidth = 2.2; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.strokeStyle = "#17212F";
  }, [height]);

  const pos = (e) => {
    const r = canvasRef.current.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const start = (e) => {
    e.preventDefault();
    zeichnet.current = true;
    const ctx = canvasRef.current.getContext("2d");
    const p = pos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y);
    canvasRef.current.setPointerCapture && canvasRef.current.setPointerCapture(e.pointerId);
  };
  const move = (e) => {
    if (!zeichnet.current) return;
    e.preventDefault();
    const ctx = canvasRef.current.getContext("2d");
    const p = pos(e); ctx.lineTo(p.x, p.y); ctx.stroke();
    if (leerRef.current) { leerRef.current = false; setLeer(false); }
  };
  const ende = () => {
    if (!zeichnet.current) return;
    zeichnet.current = false;
    if (!leerRef.current && onChange && canvasRef.current) onChange(canvasRef.current.toDataURL("image/png"));
  };
  const loeschen = () => {
    const c = canvasRef.current; const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, c.width, c.height);
    leerRef.current = true; setLeer(true); onChange && onChange(null);
  };

  return (
    <div className="signatur-wrap">
      <canvas ref={canvasRef} className="signatur-pad" style={{ height, touchAction: "none" }}
        onPointerDown={start} onPointerMove={move} onPointerUp={ende} onPointerLeave={ende} />
      <div className="signatur-fuss">
        <span className="fns">{leer ? "✍ " + t("Hier mit dem Finger unterschreiben") : "✓ " + t("unterschrieben")}</span>
        <button type="button" className="linkbtn" onClick={loeschen}>{t("Löschen")}</button>
      </div>
    </div>
  );
}
