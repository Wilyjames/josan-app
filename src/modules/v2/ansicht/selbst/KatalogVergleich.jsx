// ============================================================
//  V2 · SELBST · KatalogVergleich.jsx (compte 3, 20.12.2026) — concept 2.5 (l.175) : le catalogue et les réglages
//  d'autonomie comparés par IDENTIFIANTS avant tout taux de couverture. Monté SOUS la Selbstständigkeit par
//  `vergleichDazu` (V2Selbst.jsx) quand concept:v2_ecran_selbst_1217 ET concept:v2_kataloge_vergleich_1220 sont « an ».
//  Lectures : les deux RPC de lecture EXISTANTES (zwilling_katalog_lesen, zwilling_autonomie_lesen) ; le client serveur est injecté par V2Selbst.jsx.
//  Aucune écriture, aucun identifiant à l'écran. Lecture ratée → « nicht gelesen », jamais 0. Aucune classe nouvelle.
// ============================================================
import { useEffect, useMemo, useState } from "react"; import { useTabellenRunde } from "../../../../lib/useTabellenRunde.js";
import { tt } from "../../../../i18n.js";
import { V2Stil } from "../Teile.jsx";
import { vergleichLesen } from "./katalogVergleich.js";
import { katalogeVergleichAn } from "./katalogVergleichSchalter.js";

/** Les deux lectures EXISTANTES du serveur (zwilling_katalog_lesen, zwilling_autonomie_lesen), lecture seule. Le client serveur (`rpc`)
 *  est INJECTÉ par l'hôte (V2Selbst.jsx, qui charge déjà le serveur) : ce fichier n'importe ni le serveur ni la page de réglage. */
export function echtePorten(rpc) {
  if (typeof rpc !== "function") return { katalog: null, autonomie: null };   // sans client serveur injecté : rien n'est lu (« nicht gelesen »)
  return {
    katalog: () => rpc("zwilling_katalog_lesen", {}),
    autonomie: () => rpc("zwilling_autonomie_lesen", {}),
  };
}

/** L'affichage seul (pur) : `v` = vergleichLesen(...). */
export function VergleichAnsicht({ v }) {
  if (!v) return null;
  return (
    <section className="v2e" aria-label={tt("Katalog und Einstellungen im Vergleich")} data-anker="v2.selbst.katalog-vergleich">
      <V2Stil />
      <div className="v2e-karte">
        <p className="v2e-ueber">{tt("Erst die Kennungen, dann jede Quote")}</p>
        <h2>{tt("Katalog und Autonomie-Einstellungen im Vergleich")}</h2>
        <p className="v2e-leise">{tt("Verglichen werden die Zeilen selbst, nicht ihre Anzahl. Lohn-Zeilen werden nicht gelesen und nicht mitgezählt.")}</p>
        {v.stand !== "gelesen" ? <p className="v2e-leise" data-v2k-nicht-gelesen="">{tt(v.text)}</p> : (
          <>
            <ul data-v2k-liste="" aria-label={tt("Zeilen je Quelle")}>
              {v.zeilen.map((z) => <li key={z.key} data-v2k-zeile={z.key}><span className="v2e-leise">{tt(z.titel)}</span> <b>{tt(z.text)}</b></li>)}
            </ul>
            <p data-v2k-quote="">{tt(v.quote.text)}</p>
            {v.hinweise.map((h) => <p key={h} className="v2e-leise" data-v2k-hinweis="">{tt(h)}</p>)}
          </>
        )}
      </div>
    </section>
  );
}

function Inhalt({ porten, rpc }) {
  const [P] = useState(() => porten || echtePorten(rpc));
  const [roh, setRoh] = useState(null); const tabRunde = useTabellenRunde(/^zwilling_(katalog|autonomie)$/);
  useEffect(() => {
    let lebt = true;
    const lies = (f) => { try { return Promise.resolve(typeof f === "function" ? f() : null).then((r) => r, () => ({ fehler: true })); } catch { return Promise.resolve({ fehler: true }); } };
    Promise.all([lies(P.katalog), lies(P.autonomie)]).then(([k, a]) => { if (lebt) setRoh({ k, a }); });
    return () => { lebt = false; };
  }, [P, tabRunde]);
  const v = useMemo(() => (roh ? vergleichLesen(roh.k, roh.a) : null), [roh]);
  return <VergleichAnsicht v={v} />;
}

/** `porten` : bancs ({ katalog, autonomie } : fonctions de lecture) ; sinon les portes réelles. Clé AUS : null. */
export function KatalogVergleich({ porten = null, rpc = null } = {}) {
  if (!katalogeVergleichAn()) return null;
  return <Inhalt porten={porten} rpc={rpc} />;
}

/** Le relais de V2Selbst : clé AUS (ou écran sans rendu) → `el` lui-même, le même objet ; AN → la comparaison sous l'écran. */
export function vergleichDazu(el, p = null, rpc = null) {
  if (!katalogeVergleichAn() || el == null) return el;
  const pp = p && p.porten;
  return <>{el}<KatalogVergleich rpc={rpc} porten={pp && (pp.katalog || pp.autonomie) ? { katalog: pp.katalog, autonomie: pp.autonomie } : null} /></>;
}
export default KatalogVergleich;
