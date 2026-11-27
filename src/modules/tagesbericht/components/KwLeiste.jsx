// ============================================================
//  TAGESBERICHT · LA BANDE DE LA SEMAINE (lot A5, Stufe A).
//  Sept jours, lundi–dimanche : statut, heures, ● ○ ▶ ; en tête la
//  progression (x / n Tage, n = jours ouvrés sans férié) et les heures de
//  la semaine. Clic, Entrée ou Espace → l'onglet Tag de ce jour.
//  Clavier : ← → (jour ± 1), Pos1/Ende (lundi/dimanche).
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { kwLabel } from "../logic.js";
import { wocheVon } from "../kalenderZustand.js";   // Design lot 8 : partagé avec MiniWoche
import { KwFortschritt, TagKnopf } from "./MonatKalender.jsx";
// M3 · légende (27.11.2026, clé design seule) : la KW a ses marqueurs, donc sa légende (la même partout)
import { MarkenLegende } from "./TagMarke.jsx";
import { tagesberichtDesignAn } from "../schalter.js";
const designAnSicher = () => { try { return tagesberichtDesignAn() === true; } catch { return false; } };

/**
 * @param {{ bericht:object|null, datum:string, heute:string, fokusDatum?:string,
 *           onTagOeffnen:(datum:string)=>void }} props
 */
export default function KwLeiste({ bericht, datum, heute, fokusDatum, onTagOeffnen }) {
  const woche = wocheVon(datum);
  const tage = woche.map((d) => d.datum);
  const start = [fokusDatum, heute].find((d) => d && tage.includes(d)) || tage[0];
  const [fokus, setFokus] = useState(start);
  const aktiv = tage.includes(fokus) ? fokus : start;
  const wurzel = useRef(null);
  const perTaste = useRef(false);
  const kw = kwLabel(woche[0].datum);   // « KW 48 · 23.11.2026 – 29.11.2026 »

  useEffect(() => {
    if (!perTaste.current) return;
    perTaste.current = false;
    const knopf = wurzel.current?.querySelector?.(`[data-datum="${aktiv}"]`);
    if (knopf && typeof knopf.focus === "function") knopf.focus();
  }, [aktiv]);

  function taste(e, tag) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onTagOeffnen?.(tag); return; }
    const i = tage.indexOf(tag);
    const ziel = e.key === "ArrowLeft" ? tage[i - 1] : e.key === "ArrowRight" ? tage[i + 1]
      : e.key === "Home" ? tage[0] : e.key === "End" ? tage[6] : undefined;
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight" && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    if (!ziel) return;
    perTaste.current = true;
    setFokus(ziel);
  }

  return (
    <section className="tb-kw" ref={wurzel} aria-label={kw}>
      <KwFortschritt bericht={bericht} woche={woche} heute={heute} />
      <div role="toolbar" aria-label={tt("Tage der Woche")} aria-orientation="horizontal">
        {woche.map((info) => (
          <TagKnopf key={info.datum} variante="kw" bericht={bericht} info={info} heute={heute} aktiv={info.datum === aktiv}
            onOeffnen={onTagOeffnen} onTaste={taste}
            onFokus={(d) => { if (d !== aktiv) setFokus(d); }} />
        ))}
      </div>
      {designAnSicher() ? <MarkenLegende /> : null}
    </section>
  );
}
