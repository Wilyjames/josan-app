// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — LA BARRE : la marque « W Wily », un bouton par onglet de REITER (reiter.js), dans
//  l'ordre ; Verlauf, Favoriten et l'interrupteur de l'IA, discrets, au bout.
//   · un clic = `setReiter(id)` pour tous : le cadre fait de « Digitaler Zwilling » (id `stadt`) une porte (stadtTuer.js) ;
//   · un nombre seulement quand il est lu (null : rien, jamais 0) ; sur « Heute » sa place est gardée, rien ne bouge quand il arrive ;
//   · toujours une seule rangée : elle se resserre d'abord (stil/leiste.css), puis défile de côté ; l'onglet ouvert reste en vue (la
//     page, elle, ne bouge pas).
// ============================================================
import { useEffect, useRef } from "react";
import KiSchalter from "../smart/components/KiSchalter.jsx";
import Marke from "./teile/Marke.jsx";
import Zeichen from "./teile/Zeichen.jsx";
import { REITER, START, ANKER } from "./reiter.js";

const BILD = { verlauf: "verlauf", favoriten: "stern" };

export default function Leiste({ reiter, setReiter, tt, zahlen = {}, drole = null, marke = undefined }) {
  const rolle = useRef(null);
  useEffect(() => {
    const r = rolle.current, an = r && r.querySelector('[aria-pressed="true"]');
    if (!an || r.scrollWidth <= r.clientWidth || typeof r.scrollTo !== "function") return;
    const mitte = an.offsetLeft - (r.clientWidth - an.offsetWidth) / 2, ende = r.scrollWidth - r.clientWidth;
    r.scrollTo({ left: mitte < 48 ? 0 : mitte > ende - 48 ? ende : mitte, behavior: "auto" });   // tout près d'un bout : jusqu'au bout, rien n'est entamé
  }, [reiter]);
  useEffect(() => {   // reste-t-il quelque chose d'un côté ? alors ce bord s'efface pour le dire (stil/leiste.css) ; sinon rien n'est voilé
    const r = rolle.current; if (!r || typeof ResizeObserver !== "function") return undefined;
    const sieh = () => { r.toggleAttribute("data-davor", r.scrollLeft > 1); r.toggleAttribute("data-mehr", r.scrollWidth - r.clientWidth - r.scrollLeft > 1); }, o = new ResizeObserver(sieh);
    for (const e of [r, ...r.children]) o.observe(e);
    r.addEventListener("scroll", sieh, { passive: true });
    return () => { o.disconnect(); r.removeEventListener("scroll", sieh); };
  }, []);
  const knopf = (r) => {
    const n = r.zahl && Number.isFinite(zahlen[r.id]) ? zahlen[r.id] : null, bild = BILD[r.id], an = reiter === r.id;
    return (
      <button key={r.id} type="button" className={"wpl-reit" + (r.rechts ? " wpl-reit-still" : "")} data-anker={ANKER(r.id)} aria-pressed={an}
        title={r.rechts ? tt(r.label) : undefined} onClick={() => setReiter(r.id)}>
        {bild ? <Zeichen name={bild} /> : null}<span>{tt(r.label)}</span>{n !== null ? <b>{n > 99 ? "99+" : n}</b> : r.id === "heute" && zahlen.heute === null ? <b data-platz="" aria-hidden="true" /> : null}
      </button>
    );
  };
  return (
    <div className="wpl-leiste" ref={rolle}>
      <button type="button" className="wpl-marke" aria-label={`${tt("Wily")}: ${tt("Start")}`} onClick={() => setReiter(START)}><Marke /><span>{tt("Wily")}</span></button>
      <nav ref={marke} className="wpl-reihe" data-anker="assistent.reiter" aria-label={tt("Wily")}>
        {REITER.filter((r) => !r.rechts).map(knopf)}
        <span className="wpl-schieb" aria-hidden="true" />
        {REITER.filter((r) => r.rechts).map(knopf)}
      </nav>
      <div className="wpl-ki"><KiSchalter drole={drole} /></div>
    </div>
  );
}
