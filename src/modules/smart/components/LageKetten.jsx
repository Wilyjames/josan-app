// ============================================================
//  SMART CH7 · 12.11.2026 — LA VUE « KETTEN » DE LA LAGE.
//  (docs/PLAN-SMART-1112.md, CH7 ; concept V5 §3 ligne 6 : « ce qui court, ce
//  qui attend qui, depuis quand ».)
//
//  LE RENDU de ce que `kettenLage` (lib/ketten/ketteKompass.js) a rangé, et
//  rien d'autre. Montée par la Lage seulement quand `lage.ketten` existe,
//  c'est-à-dire quand read_from["smart.kette_kompass"] = "an".
//  Trois états : non lu (« nicht gelesen », aucun chiffre), rien n'attend ce
//  profil, ou la liste de ce qui l'attend avec la date depuis laquelle.
// ============================================================
import { useContext } from "react"; import { LageAblaeufe } from "../lageBestand1224.js"; import { tt } from "../../../i18n.js"; import { leerSatz, nichtAllesGeladen, zahlOderStrich, QUELLE } from "../../../lib/planUngelesen.js";
import { anzeigeTag } from "../../../lib/dates.js"; import { DROLE_LABEL } from "../../../lib/roles.js";
import { SCHRITT_WORT } from "../../ketten/wortlaut.js"; import KettenKlar from "./KettenKlar1226.jsx";

const ART_WORT = Object.freeze({
  freigabe: "wartet auf dein Ja",
  antwort: "wartet auf deine Antwort",
});

/**
 * @param {object}   p
 * @param {object}   p.ketten   `{ gelesen, laeuft, wartetAufDich, wartetAufAndere }`
 * @param {string}   [p.ziel]   l'écran des chaînes pour ce profil (ou null)
 * @param {Function} [p.onGehZu] ({view, anker}) => void
 * @param {Function} [p.oeffner] () => void : l'endroit où les chaînes en cours se lisent (fallOeffnen1224.js) ; absent : `ziel`
 */
export default function LageKetten({ ketten, ziel = null, onGehZu = null, oeffner = null, drole = null, name = "" }) {
  // MA-3 23.12 : une liste vide dont la lecture est tombée n'est pas « 0 läuft » : elle n'est pas lue.
  const ab = useContext(LageAblaeufe), eigene = (ab && ab.liste) || [];   // dieselben Abläufe wie unten in « Laufende Abläufe »
  const k = ketten && ketten.gelesen && !ketten.laeuft && !ketten.wartetAufDich.length && nichtAllesGeladen(QUELLE.ketten) ? { ...ketten, gelesen: false } : ketten || null;
  if (!k) return null;
  if (k.gelesen && Array.isArray(k.andere)) return <KettenKlar ketten={k} drole={drole} name={name} oeffnen={oeffner || (onGehZu && ziel ? () => onGehZu({ view: ziel, anker: null }) : null)} />;   // clé smart:kette_klar_1226
  const zeigt = k.gelesen && !k.wartetAufDich.length && eigene.length > 0, laeuft = zeigt ? Math.max(Number(k.laeuft) || 0, eigene.length) : k.laeuft;
  const oeffnen = oeffner ? oeffner : onGehZu && ziel ? () => onGehZu({ view: ziel, anker: null }) : null;
  return (
    <section className="lage-ketten sx-karte" data-anker="lage.ketten" aria-labelledby="lage-ketten-t">
      <div className="sx-karte-kopf">
        <h3 className="sx-h" id="lage-ketten-t">{tt("Ketten")}</h3>
        {k.gelesen ? <span className="sx-zaehler" data-anker="lage.ketten.laeuft">{zahlOderStrich(laeuft)} {tt(laeuft === 1 ? "läuft" : "laufen")}</span> : null}
      </div>
      {!k.gelesen ? <p className="sx-leer" data-anker="lage.ketten.nicht-gelesen">{tt("Die Ketten wurden nicht gelesen.")}</p>
        : k.wartetAufDich.length ? (
          <ul className="sx-tun" data-anker="lage.ketten.wartet">
            {k.wartetAufDich.map((w) => (
              <li key={w.id} className="sx-tun-li" data-anker="lage.ketten.zeile" data-kette={w.kette} data-schritt={w.schritt} data-art={w.art}>
                <div className="sx-tun-zeile">
                  <span className="sx-tun-ic sx-ton-info"><i className="sx-dot" aria-hidden="true" /></span>
                  <span className="sx-tun-text">
                    <b className="sx-tun-verb">{tt(SCHRITT_WORT["kette.schritt." + w.schritt] || w.schritt)}</b>
                    <span className="sx-tun-sub">
                      <span>{[w.name, tt(ART_WORT[w.art] || "wartet auf dich")].filter(Boolean).join(" · ")}</span>
                      {w.seit ? <span data-anker="lage.ketten.seit"> · {tt("seit")} {anzeigeTag(w.seit)}</span> : null}
                      {w.ungelesen ? <span data-anker="lage.ketten.ungelesen"> · {tt("Bedingung nicht gelesen")}</span> : null}
                    </span>
                  </span>
                </div>
              </li>
            ))}
          </ul>
        ) : zeigt ? (
          <ul className="sx-tun" data-anker="lage.ketten.ablaeufe">
            {eigene.map((e) => (
              <li key={e.id} className="sx-tun-li" data-eintrag={e.id}>
                <button type="button" className="sx-tun-zeile" onClick={() => ab.oeffnen(e)}>
                  <span className="sx-tun-ic sx-ton-info"><i className="sx-dot" aria-hidden="true" /></span>
                  <span className="sx-tun-text"><b className="sx-tun-verb">{tt(e.was)}</b><span className="sx-tun-sub">{[e.wo && tt(e.wo), e.wann, tt(e.geste || "Schritt öffnen")].filter(Boolean).join(" · ")}</span></span>
                </button>
              </li>
            ))}
          </ul>
        ) : <p className="sx-leer" data-anker="lage.ketten.leer">{tt(leerSatz("Keine Kette wartet auf dich."))}</p>}
      {k.gelesen && k.wartetAufAndere ? (
        <p className="sx-leer" data-anker="lage.ketten.andere">{k.wartetAufAndere} {tt(k.wartetAufAndere === 1 ? "Kette wartet auf ein anderes Profil." : "Ketten warten auf andere Profile.")}{(k.andereWer || []).length ? ` ${k.andereWer.map((x) => `${tt(DROLE_LABEL[x.profil] || x.profil)}: ${x.zahl}`).join(" · ")}` : ""}</p>
      ) : null}
      {oeffnen ? <button type="button" className="sx-alle-knopf" data-anker="lage.ketten.oeffnen" onClick={oeffnen}>{tt("Ketten öffnen")}</button> : null}
    </section>
  );
}
