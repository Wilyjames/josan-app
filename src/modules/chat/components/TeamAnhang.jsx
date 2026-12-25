// 25.12.2026 · HOTFIX — la pièce d'un message de groupe : une photo se voit dans la bulle, un document se touche. Règle : ../teamAnhang1225.js.
import { useEffect, useRef, useState } from "react";
import DateiVorschau from "../../../components/DateiVorschau.jsx";
import { tt } from "../../../i18n.js";
import { anhangLesen, istBild } from "../teamAnhang1225.js";
import "./teamAnhang.css";

/** Ohne Anhang : nichts, nie ein Absturz der Nachricht. */
export default function TeamAnhang(p) { return p.a ? <Anhang {...p} /> : null; }

function Anhang({ ort, id, a, toast = null }) {
  const [datei, setDatei] = useState(null), [offen, setOffen] = useState(false), [laedt, setLaedt] = useState(false), [weg, setWeg] = useState(false);
  const ref = useRef(null), da = useRef(true), bild = istBild(a.mime);
  useEffect(() => { da.current = true; return () => { da.current = false; }; }, []);
  const holen = async () => {
    if (datei) return datei;
    setLaedt(true); setWeg(false);
    try { const f = await anhangLesen(ort, id); if (da.current) setDatei(f); return f; }
    catch (e) { console.warn("[team] Anhang", e); if (da.current) setWeg(true); return null; }
    finally { if (da.current) setLaedt(false); }
  };
  useEffect(() => {   // la photo ne se lit que lorsqu'elle entre à l'écran
    if (!bild || datei || !ref.current) return undefined;
    if (typeof IntersectionObserver !== "function") { holen(); return undefined; }
    const o = new IntersectionObserver((l) => { if (l.some((x) => x.isIntersecting)) { o.disconnect(); holen(); } }, { rootMargin: "300px" });
    o.observe(ref.current); return () => o.disconnect();
  }, [bild, id, ort]);   // eslint-disable-line react-hooks/exhaustive-deps -- holen suit ort et id
  const tippen = async (e) => { e.stopPropagation(); const f = await holen(); if (f) setOffen(true); else if (toast) toast(tt("Der Anhang ist gerade nicht lesbar."), "err"); };
  const endung = String(a.name || "").split(".").pop().toUpperCase().slice(0, 4);
  return (
    <>
      <button type="button" ref={ref} className={bild ? "tanh tanh-bild" : "tanh tanh-dok"} data-anker="team.gruppe.anhang" disabled={laedt && !bild}
        aria-label={tt("Anhang öffnen") + ": " + a.name} onClick={tippen}>
        {bild ? (datei ? <img src={datei.data} alt={a.name} /> : <span className="tanh-leer">{tt(weg ? "Foto antippen zum Laden" : "Foto wird geladen …")}</span>)
          : <><span className="tanh-art">{endung}</span><b>{a.name}</b></>}
      </button>
      {offen && datei && <DateiVorschau file={datei} name={datei.name} onClose={() => setOffen(false)} />}
    </>
  );
}
