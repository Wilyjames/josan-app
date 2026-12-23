// ============================================================
//  SignaturPad — signature au doigt/stylet sur le téléphone
//  (Wortlaut 23.07 : « le protocole doit se signer sur le téléphone »).
//  Canvas responsive, pointer events (touch + souris), export PNG dataURL
//  via onChange(dataUrl|null). Aucune dépendance.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../i18n.js";
import { padMessen } from "./signaturPadMessen.js";

/** B-04 v3 : une copie fidèle de l'image de fond (ou `null` si le DOM manque). */
function kopie(c) {
  if (typeof document === "undefined" || !(c.width > 0) || !(c.height > 0)) return null;
  const k = document.createElement("canvas");
  k.width = c.width; k.height = c.height;
  const g = k.getContext && k.getContext("2d");
  if (!g || typeof g.drawImage !== "function") return null;
  g.drawImage(c, 0, 0);
  return k;
}

export default function SignaturPad({ onChange, height = 150, t = tt, worte = ["Hier mit dem Finger unterschreiben", "unterschrieben"] /* A4 23.12 : la même surface sert aussi à dessiner un dégât */ }) {
  const canvasRef = useRef(null);
  const zeichnet = useRef(false); const zeiger = useRef(null); const fremd = (e) => zeiger.current != null && !!e && e.pointerId != null && e.pointerId !== zeiger.current;   // mod-components 1 : EIN Strich, EIN Zeiger — ein zweiter Finger oder der Handballen zeichnet nicht mit und beendet den Strich nicht
  // leerRef = vérité pour la LOGIQUE (un trait ultra-rapide peut finir avant
  // le re-render React — l'état seul perdrait la signature) ; l'état ne sert
  // qu'au libellé « unterschrieben ».
  const leerRef = useRef(true);
  const [leer, setLeer] = useState(true);
  // B-04 v3 : copie de l'image au dernier doigt levé. Avec elle, un pad signé
  // se remesure sans déformer le trait (Blatt quer, rotation) — voir
  // `signaturPadMessen.js`. Effacée par « Löschen ».
  const quelleRef = useRef(null);

  // BUGS-947 · S009-5 — LA TAILLE DE FOND NE SE POSAIT QU'UNE FOIS.
  // Un canvas a DEUX tailles : celle qu'il occupe à l'écran et celle de son
  // image de fond, dans laquelle le trait est réellement tracé. `offsetWidth`
  // vaut 0 quand le pad est monté CACHÉ (volet replié, `display:none`, ou
  // avant que la feuille de style ne soit posée) : l'image de fond naissait
  // alors large de 0 et les traits étaient invisibles — la signature partait
  // vide. Et quand l'appareil TOURNE, la largeur à l'écran change sans que
  // l'image suive : le trait est étiré, donc faux, sur une pièce qui vaut
  // signature. La mesure se refait donc à trois moments — ici, au premier
  // doigt posé, et au redimensionnement — mais JAMAIS sous un trait déjà
  // tracé : écrire `c.width` efface le canvas, et la signature de quelqu'un
  // passe avant sa géométrie (la règle est dans `signaturPadMessen.js`).
  const dpr = () => (typeof window !== "undefined" && window.devicePixelRatio) || 1;
  useEffect(() => {
    padMessen(canvasRef.current, height, leerRef.current, dpr(), quelleRef.current);
  }, [height]);

  // Le pad peut naître caché, puis s'ouvrir sans que React ne rende : on
  // écoute donc la fenêtre, et on remesure tant que rien n'est tracé — ou,
  // B-04 v3, sous un trait déjà copié, mais jamais pendant qu'un doigt trace.
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.addEventListener !== "function") return undefined;
    const neu = () => { if (!zeichnet.current) padMessen(canvasRef.current, height, leerRef.current, dpr(), quelleRef.current); };
    window.addEventListener("resize", neu);
    window.addEventListener("orientationchange", neu);
    // B-04 v3 : « Blatt anzeigen » change la largeur du pad SANS que la
    // fenêtre change — seul un ResizeObserver sur le canvas le voit.
    const ro = typeof ResizeObserver === "function" && canvasRef.current ? new ResizeObserver(neu) : null;
    if (ro) ro.observe(canvasRef.current);
    return () => {
      window.removeEventListener("resize", neu);
      window.removeEventListener("orientationchange", neu);
      if (ro) ro.disconnect();
    };
  }, [height]);

  const pos = (e) => {
    const r = canvasRef.current.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const start = (e) => {
    e.preventDefault(); if (zeichnet.current && fremd(e)) return;
    zeichnet.current = true; zeiger.current = e.pointerId ?? null;
    // LE DOIGT EST POSÉ : le pad est donc forcément visible, et `offsetWidth`
    // dit enfin la vérité. C'est le dernier instant où l'on peut corriger une
    // image de fond née à 0 sans effacer quoi que ce soit.
    // `frisch`, pas `gemessen` : c'est le CONTEXTE que `padMessen` rend, et le
    // meme objet de retour porte aussi un booleen nomme `gemessen`. Un premier
    // jet de cette ligne liait le contexte sous ce nom-la, et le prochain
    // lecteur aurait pu ecrire `if (gemessen)` en croyant lire le drapeau.
    const { ctx: frisch } = padMessen(canvasRef.current, height, leerRef.current, dpr(), quelleRef.current);
    const ctx = frisch || canvasRef.current.getContext("2d");
    const p = pos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y);
    canvasRef.current.setPointerCapture && canvasRef.current.setPointerCapture(e.pointerId);
  };
  const move = (e) => {
    if (!zeichnet.current || fremd(e)) return;
    e.preventDefault();
    const ctx = canvasRef.current.getContext("2d");
    const p = pos(e); ctx.lineTo(p.x, p.y); ctx.stroke();
    if (leerRef.current) leerRef.current = false;   // K1-BAU-SIGNATUR : « unterschrieben » erst, wenn ein Bild da ist (`ende`)
  };
  // K1-BAU-SIGNATUR (31.10.2026, Diagnose #43 6549525164) — DER ABGEBROCHENE STRICH.
  // Auf dem Telefon bricht der Browser einen Strich ab (zweiter Finger,
  // Handballen, Systemgeste, Drehen) : `pointercancel` bzw. der Verlust der
  // Zeiger-Bindung, kein `pointerup`. Ohne Handler blieb der Strich sichtbar,
  // die Fußzeile sagte « unterschrieben », ein Bild entstand nicht. Jetzt
  // schließt auch der Abbruch den Strich zu einem Bild ab ; « unterschrieben »
  // steht erst, wenn das Bild gemeldet ist.
  const ende = (e) => {
    if (!zeichnet.current || fremd(e)) return;
    zeichnet.current = false; zeiger.current = null;
    if (!leerRef.current && canvasRef.current) quelleRef.current = kopie(canvasRef.current);
    if (!leerRef.current && onChange && canvasRef.current) onChange(canvasRef.current.toDataURL("image/png"));
    if (!leerRef.current) setLeer(false);
  };
  const loeschen = () => {
    const c = canvasRef.current; const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, c.width, c.height);
    zeichnet.current = false; zeiger.current = null; leerRef.current = true; quelleRef.current = null; setLeer(true); onChange && onChange(null);
  };

  return (
    <div className="signatur-wrap">
      {/* HOTFIX 4 : la hauteur voulue passe en variable ; la feuille de style
          la borne sur un écran bas, et `padMessen` lit la hauteur réelle. */}
      <canvas ref={canvasRef} className="signatur-pad" style={{ "--sig-h": `${height}px`, touchAction: "none" }}
        onPointerDown={start} onPointerMove={move} onPointerUp={ende} onPointerLeave={ende}
        onPointerCancel={ende} onLostPointerCapture={ende} />
      <div className="signatur-fuss">
        <span className="fns">{leer ? "✍ " + t(worte[0]) : "✓ " + t(worte[1])}</span>
        <button type="button" className="linkbtn" onClick={loeschen}>{t("Löschen")}</button>
      </div>
    </div>
  );
}
