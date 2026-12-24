// ============================================================
//  EIN GEDÄCHTNIS · LA PORTE (ZWILLING-SMART-4, T6, 24.12.2026) — une ligne calme, la même aux trois endroits (Wily, Lage de Smart,
//  maison de la mémoire dans la ville) : « 12 Sachen gelernt ». Un toucher ouvre la page « Das habe ich gelernt » sur place,
//  un second la referme. Rien en haut, ni menu ni navigation. Clé zwilling:ein_gedaechtnis_1224 éteinte : null, rien n'est lu.
//  La ligne et la page lisent LE même lecteur : le nombre de la ligne est celui de la page.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../i18n.js";
import { einGedaechtnisAn } from "../../lib/gedaechtnisEins1224/eins.js";
import { gedaechtnisLeser } from "../../lib/gedaechtnisEins1224/lesen.js";
import { Gelernt } from "./Gelernt1224.jsx";

const TUER_CSS = ".gl-tuer{display:flex;flex-direction:column;gap:.5rem;min-width:0}"
  + ".gl-tuer>button{display:flex;align-items:center;justify-content:space-between;gap:.75rem;width:100%;min-height:2.75rem;padding:.5rem .875rem;border:1px solid var(--linie-weich);border-radius:.75rem;background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-sm);text-align:left;cursor:pointer}"
  + ".gl-tuer>button:focus-visible{outline:2px solid var(--akzent-tx);outline-offset:2px}.gl-tuer>button span:last-child{flex:none;color:var(--tx-muted);font-size:var(--fs-xs)}";

export function GelerntTuer({ profil, drole, leser = null, an = einGedaechtnisAn, wo = "" }) {
  const aktiv = an() && !!profil, L = leser || gedaechtnisLeser();
  const [g, setG] = useState(undefined), [auf, setAuf] = useState(false);
  useEffect(() => { if (!aktiv) return undefined; let lebt = true; L.holen({ profil, drole }).then((x) => { if (lebt) setG(x); }, () => { if (lebt) setG(null); }); return () => { lebt = false; }; }, [aktiv, L, profil, drole, auf]);
  if (!aktiv || g === undefined) return null;
  return (
    <div className="gl-tuer" data-gelernt-tuer={wo || ""}>
      <style>{TUER_CSS}</style>
      <button type="button" aria-expanded={auf} onClick={() => setAuf((x) => !x)}>
        <span data-tuer-satz="">{tt(g ? g.satz : "Das Gedächtnis ist gerade nicht gelesen.")}</span><span>{tt(auf ? "Schließen" : "Ansehen")}</span>
      </button>
      {auf ? <Gelernt profil={profil} drole={drole} leser={L} an={an} /> : null}
    </div>
  );
}
export default GelerntTuer;
