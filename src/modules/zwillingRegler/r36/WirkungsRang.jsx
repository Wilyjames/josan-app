// ============================================================
//  Z1 · RACCORDEMENT 3 — « Wirkung » dans le Planungs-Assistent (clé zwilling:raccord_36_1213 ; AUS : l'onglet n'existe
//  pas, rien n'est lu). Les candidats du Planungsassistent, rangés par leur effet sur le logement, le trajet, le
//  matériel et l'enveloppe LV, chacun avec sa raison en allemand. Rien n'est recalculé de la porte : « Einplanen » sort
//  vers l'appelant (même geste, même porte que l'onglet « Kandidaten »).
//  Le monde mesuré vient du stand déposé par la bande Zwilling ; sans lui, chaque axe du lieu dit « nicht gemessen ».
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { useZwillingStand } from "../etape5/zwillingStand.js";
import { wirkungsRangliste, STAND } from "./klassement.js";
import { Z36_CSS } from "./stil.js";
import { premiumUeberallAn } from "../premium/schalter.js"; import WirkungPremium from "../premium/WirkungPremium.jsx";   // Z1 D1 (13.12)

export function Achsen({ achsen }) {
  return (
    <ul className="z36-achsen" aria-label={tt("Wirkung")}>
      {(achsen || []).map((a) => (
        <li key={a.key} className="z36-a" data-stand={a.stand} data-achse={a.key}
          title={a.ort ? tt("Gilt für alle an diesem Ort gleich") : undefined}>
          <i aria-hidden="true" />{tt(a.text)}
        </li>
      ))}
    </ul>
  );
}

/**
 * @param {{ kandidaten: string[], ctx?: object, adresse?: string, baustelle?: string, welt?: object,
 *           onEinplanen?: Function, pruefe?: Function, nurLesen?: boolean }} p
 * `welt` : bancs et scènes ; sinon le monde que la bande a déposé.
 */
export default function WirkungsRang({ kandidaten = [], ctx = null, adresse = "", baustelle = "", welt = undefined,
  onEinplanen = null, pruefe = null, nurLesen = false }) {
  const stand = useZwillingStand();
  const w = welt !== undefined ? welt : (stand && stand.welt) || null;
  const liste = useMemo(() => wirkungsRangliste(kandidaten, { ctx, adresse, welt: w, baustelle }),
    [kandidaten, ctx, adresse, w, baustelle]);
  const ungemessen = liste.length && liste.every((k) => k.achsen.filter((a) => !a.ort).every((a) => a.stand === STAND.UNGEMESSEN));
  if (premiumUeberallAn()) return <WirkungPremium liste={liste} pruefe={pruefe} onEinplanen={onEinplanen} nurLesen={nurLesen} ungemessen={!!ungemessen} />;   // Z1 D1 : AUS → la suite, d'hier
  return (
    <div className="z36" data-anker="w4-wirkung">
      <style>{Z36_CSS}</style>
      <p className="z36-fuss">{tt("Nach Wirkung auf Unterkunft, Weg, Material und LV-Rahmen geordnet. Bei gleicher Wirkung bleibt der Rang des Assistenten.")}</p>
      {!liste.length ? <div className="empty" data-anker="w4-wirkung-leer">{tt("Niemand frei an diesem Tag.")}</div> : (
        <ol className="z36-liste">
          {liste.map((k) => {
            const r = typeof pruefe === "function" ? pruefe(k.name) : null;
            const zu = nurLesen || typeof onEinplanen !== "function" || (r && r.erlaubt === false);
            const grund = nurLesen ? tt("Nur lesen") : typeof onEinplanen !== "function" ? tt("Einplanen ist hier nicht möglich")
              : r && r.erlaubt === false ? (r.grund || tt("Von der Planungs-Tür gesperrt")) : "";
            return (
              <li key={k.name} className="z36-k" data-anker="w4-wirkung-kandidat" data-erst={k.rang === 1 ? "1" : "0"}>
                <span className="z36-rang" aria-label={`${tt("Rang")} ${k.rang}`}>{k.rang}</span>
                <span className="z36-name">{k.name}</span>
                <button type="button" className="z36-btn" data-anker="w4-wirkung-einplanen" disabled={zu}
                  title={zu ? grund : tt("Einplanen — durch dieselbe Planungsregel wie von Hand")}
                  onClick={() => { if (!zu) onEinplanen(k.name); }}>{tt("Einplanen")}</button>
                <p className="z36-grund">{tt(k.grund)}</p>
                <Achsen achsen={k.achsen} />
              </li>
            );
          })}
        </ol>
      )}
      {ungemessen ? <p className="z36-fuss" data-anker="w4-wirkung-ungemessen">{tt("Startadressen oder Entfernungen fehlen: der Weg ist nicht gemessen, nichts wird angenommen.")}</p> : null}
    </div>
  );
}
