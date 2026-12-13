// ============================================================
//  09.11.2026 · KOMM-12 — LA FENÊTRE DE RECADRAGE (photo de groupe Team, « Ganzes Team »).
//  Glisser pour cadrer, curseur / molette / pincement pour zoomer, flèches et +/− au clavier ;
//  aperçu rond (comme l'avatar) ; « Übernehmen » rend un JPEG 256 px sur FOND BLANC
//  (bildZuschnitt.js — plus d'image noircie). Styles en ligne : la fenêtre vit dans
//  document.body (hors #komm-maquette) et une feuille à part serait un fichier de plus
//  dans assets/ (MAX_ASSETS, public/sw.js).
// ============================================================
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { begrenzen, ZOOM_MAX, zuschneiden } from "./bildZuschnitt.js";

// 09.11 · Proprietaire : « le cropped est trop petit, il doit être plus large » — le carré suit l'écran (260 → jusqu'à 440 px)
const groesse = () => (typeof window === "undefined" ? 320 : Math.round(Math.max(240, Math.min(440, window.innerWidth - 68, window.innerHeight - 300))));
const S = {
  bg: { position: "fixed", inset: 0, zIndex: 10050, display: "grid", justifyItems: "center", padding: 16, overflowX: "hidden", overflowY: "auto", overscrollBehavior: "contain",   // audit 11.11 : couché, le voile défile (« Übernehmen » était sous l'écran)
    background: "color-mix(in srgb, var(--tm-nacht, #1b2537) 55%, transparent)", backdropFilter: "blur(6px)" },
  box: { width: "min(100%, 500px)", margin: "auto 0", borderRadius: 22, padding: "18px 18px 16px", display: "flex", flexDirection: "column", gap: 14, alignItems: "center",
    background: "var(--flaeche, #fff)", color: "var(--tm-nacht, #1b2537)",
    boxShadow: "0 30px 60px -30px rgba(0,0,0,.45), inset 0 0 0 1px color-mix(in srgb, var(--tm-nacht, #1b2537) 6%, transparent)",
    backgroundImage: "linear-gradient(140deg, color-mix(in srgb, var(--tm-name-5, #7a4fb5) 5%, transparent), color-mix(in srgb, var(--tm-name-3, #2f6db3) 4%, transparent) 55%, color-mix(in srgb, var(--akzent, #c9a44c) 3%, transparent))" },
  t: { fontWeight: 700, fontSize: "var(--fs-lg)", alignSelf: "flex-start" },
  h: { fontSize: "var(--fs-sm)", opacity: .65, alignSelf: "flex-start", marginTop: -8 },
  feld: { position: "relative", borderRadius: 18, overflow: "hidden", touchAction: "none", cursor: "grab",
    background: "#fff", boxShadow: "inset 0 0 0 1px color-mix(in srgb, var(--tm-nacht, #1b2537) 10%, transparent)" },
  maske: { position: "absolute", inset: 0, pointerEvents: "none", borderRadius: 18,
    boxShadow: "inset 0 0 0 2px rgba(255,255,255,.0)" },
  ring: { position: "absolute", left: 0, top: 0, width: "100%", height: "100%", borderRadius: "50%", pointerEvents: "none", boxShadow: "inset 0 0 0 2px rgba(255,255,255,.9)" },
  zoom: { display: "flex", alignItems: "center", gap: 10, width: "100%" },
  knopf: { minWidth: 44, minHeight: 44, borderRadius: 999, border: 0, cursor: "pointer", fontWeight: 650, padding: "0 16px" },
};

export default function BildZuschnitt({ datei, onFertig, onAbbrechen, tt = (s) => s }) {
  const [V, setV] = useState(groesse);
  useEffect(() => { const f = () => setV(groesse()); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, []);
  const [img, setImg] = useState(null);
  const [stand, setStand] = useState({ zoom: 1, dx: 0, dy: 0 });
  const zug = useRef(null); const gesendet = useRef(false);
  const feld = useRef(null); const rufe = useRef({ onAbbrechen, tt }); useEffect(() => { rufe.current = { onAbbrechen, tt }; });   // audit 11.11 : le dernier rappel, sans relire la photo

  useEffect(() => {
    if (!datei) return undefined;
    let aus = false; const url = URL.createObjectURL(datei); const i = new Image();
    i.onload = () => { if (!aus) setImg(i); };
    i.onerror = () => { const r = rufe.current; if (!aus && r.onAbbrechen) r.onAbbrechen(r.tt("Das Foto konnte nicht gelesen werden.")); };
    i.src = url;
    return () => { aus = true; URL.revokeObjectURL(url); };
  }, [datei]);   // audit 11.11 : plus [onAbbrechen, tt] — neufs à chaque rendu du parent, ils faisaient relire la photo

  const iw = img ? img.naturalWidth : 1, ih = img ? img.naturalHeight : 1;
  const b = begrenzen({ iw, ih, V, ...stand });
  const setzen = (n) => setStand((a) => { const x = begrenzen({ iw, ih, V, ...a, ...n }); return { zoom: x.zoom, dx: x.dx, dy: x.dy }; });

  // la molette zoome sans faire défiler la page (écouteur non passif)
  useEffect(() => {
    const el = feld.current; if (!el) return undefined;
    const rad = (e) => { e.preventDefault(); setzen({ zoom: b.zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08) }); };
    el.addEventListener("wheel", rad, { passive: false });
    return () => el.removeEventListener("wheel", rad);
  });

  const zeigerRef = useRef(new Map()); const zeiger = zeigerRef.current;   // gardé d'un rendu à l'autre (pincement à deux doigts)
  const runter = (e) => { e.currentTarget.setPointerCapture(e.pointerId); zeiger.set(e.pointerId, { x: e.clientX, y: e.clientY }); zug.current = { x: e.clientX, y: e.clientY, dx: b.dx, dy: b.dy, z: b.zoom, abst: null }; };
  const ziehen = (e) => {
    const z = zug.current; if (!z) return;
    zeiger.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (zeiger.size >= 2) {   // pincement
      const [p, q] = [...zeiger.values()]; const d = Math.hypot(p.x - q.x, p.y - q.y);
      if (z.abst == null) z.abst = d; else setzen({ zoom: z.z * (d / z.abst) });
      return;
    }
    setzen({ dx: z.dx + (e.clientX - z.x), dy: z.dy + (e.clientY - z.y) });
  };
  const hoch = (e) => { zeiger.delete(e.pointerId); const rest = [...zeiger.values()][0]; zug.current = rest ? { x: rest.x, y: rest.y, dx: b.dx, dy: b.dy, z: b.zoom, abst: null } : null; };   // revue 11.11 : après le pincement, le doigt resté posé cadre encore
  const taste = (e) => {
    const k = { ArrowLeft: [10, 0], ArrowRight: [-10, 0], ArrowUp: [0, 10], ArrowDown: [0, -10] }[e.key];
    if (k) { e.preventDefault(); setzen({ dx: b.dx + k[0], dy: b.dy + k[1] }); }
    else if (e.key === "+" || e.key === "=") setzen({ zoom: b.zoom * 1.1 });
    else if (e.key === "-") setzen({ zoom: b.zoom / 1.1 });
    else if (e.key === "Escape") onAbbrechen && onAbbrechen();
  };
  const fertig = () => { if (!img || gesendet.current) return; const d = zuschneiden(img, { V, ...stand }); gesendet.current = true; onFertig(d); };   // audit 11.11 : double tap = un seul envoi

  const w = iw * b.s, h = ih * b.s;
  // la fenêtre vit dans document.body : hors de la palette Team, l'encre se choisit ici selon le thème
  const dunkel = typeof document !== "undefined" && document.documentElement.getAttribute("data-theme") === "dark";
  const tinte = dunkel ? "#eef1f6" : "#1b2537";
  if (typeof document === "undefined") return null;
  return createPortal(
    <div style={S.bg} onClick={(e) => e.target === e.currentTarget && onAbbrechen && onAbbrechen()} data-anker="bild.zuschnitt">
      <div role="dialog" aria-modal="true" aria-label={tt("Bild zuschneiden")} style={{ ...S.box, color: tinte, background: dunkel ? "#1f2733" : "#fff", backgroundImage: S.box.backgroundImage }}>
        <b style={S.t}>{tt("Bild zuschneiden")}</b>
        <span style={S.h}>{tt("Ziehen zum Verschieben · Regler oder Mausrad zum Zoomen")}</span>
        <div ref={feld} style={{ ...S.feld, width: V, height: V }} tabIndex={0} role="application" aria-label={tt("Bildausschnitt — Pfeiltasten verschieben, Plus und Minus zoomen")}
          onPointerDown={runter} onPointerMove={ziehen} onPointerUp={hoch} onPointerCancel={hoch} onKeyDown={taste} data-anker="bild.zuschnitt.feld">
          {img && <img src={img.src} alt="" draggable={false}
            style={{ position: "absolute", left: (V - w) / 2 + b.dx, top: (V - h) / 2 + b.dy, width: w, height: h, maxWidth: "none", userSelect: "none", pointerEvents: "none" }} />}
          <span style={{ ...S.maske, background: "radial-gradient(circle at 50% 50%, transparent " + (V / 2 - 1) + "px, color-mix(in srgb, var(--tm-nacht, #1b2537) 42%, transparent) " + (V / 2) + "px)" }} /><span style={S.ring} />
        </div>
        <label style={S.zoom}>
          <span aria-hidden="true" style={{ fontSize: "var(--fs-md)" }}>−</span>
          <input type="range" min={1} max={ZOOM_MAX} step={0.01} value={b.zoom} onChange={(e) => setzen({ zoom: Number(e.target.value) })}
            aria-label={tt("Zoom")} style={{ flex: 1, accentColor: "var(--akzent, #c9a44c)" }} data-anker="bild.zuschnitt.zoom" />
          <span aria-hidden="true" style={{ fontSize: "var(--fs-lg)" }}>+</span>
        </label>
        <div style={{ display: "flex", gap: 10, alignSelf: "stretch", justifyContent: "flex-end" }}>
          <button type="button" style={{ ...S.knopf, background: dunkel ? "rgba(255,255,255,.1)" : "rgba(27,37,55,.07)", color: tinte }}
            onClick={() => onAbbrechen && onAbbrechen()} data-anker="bild.zuschnitt.abbrechen">{tt("Abbrechen")}</button>
          <button type="button" disabled={!img} title={!img ? tt("Das Foto wird noch geladen …") : ""} style={{ ...S.knopf, color: "#fff",
            background: "linear-gradient(150deg, color-mix(in srgb, var(--akzent, #c9a44c) 86%, #fff), var(--akzent, #c9a44c))" }}
            onClick={fertig} data-anker="bild.zuschnitt.ok">{tt("Übernehmen")}</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
