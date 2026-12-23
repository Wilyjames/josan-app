// ============================================================
//  SMART CH8 · 12.11.2026 — UNE ÉCHÉANCE PROPOSE SA CHAÎNE (l'hôte).
//  (docs/PLAN-SMART-1112.md, CH8.)
//
//  LE RENDU de ce que `erneuerungVorschlaege` (lib/ketten/erneuerung.js) a
//  rangé pour CE profil : chaque échéance (pièce, TÜV, permis, matériel), ses
//  Schichten touchées, et la ou les chaînes proposées avec leurs étapes.
//  Le geste passe par l'hôte des chaînes à tâches qui existe
//  (`AufgabenKetteBlock` → `ErsatzKetteHost`) : un clic ouvre la
//  prévisualisation, « Kette vorbereiten » ouvre le dossier, et CHAQUE étape
//  attend encore son oui. Ici, rien ne s'écrit.
//
//  Trois états : `null` (aucune source lue → « nicht gemessen »), liste vide
//  (« Keine Frist verlangt eine Kette. »), liste.
// ============================================================
import { leerSatz, zahlOderStrich } from "../../../lib/planUngelesen.js"; import { tt } from "../../../i18n.js";
import { anzeigeTag } from "../../../lib/dates.js";
import { SCHRITT_WORT } from "../wortlaut.js";
import AufgabenKetteBlock from "./AufgabenKetteBlock.jsx";

/**
 * @param {object} p
 * @param {Array|null} p.vorschlaege  ce que la Lage a rangé (`lage.fristKetten`)
 * @param {string} [p.drole]
 * @param {string} [p.von]   la personne qui agit
 * @param {Function} [p.toast]
 */
export default function ErneuerungVorschlaege({ vorschlaege, drole = null, von = null, toast = null }) {
  if (vorschlaege === undefined) return null;
  return (
    <section className="lage-fristketten sx-karte" data-anker="lage.fristketten" aria-labelledby="lage-fristketten-t">
      <div className="sx-karte-kopf">
        <h3 className="sx-h" id="lage-fristketten-t">{tt("Fristen, die eine Kette brauchen")}</h3>
        {Array.isArray(vorschlaege) ? <span className="sx-zaehler" data-anker="lage.fristketten.zahl">{zahlOderStrich(vorschlaege.length)}</span> : null}
      </div>
      {!Array.isArray(vorschlaege)
        ? <p className="sx-leer" data-anker="lage.fristketten.nicht-gemessen">{tt("nicht gemessen")}</p>
        : !vorschlaege.length
          ? <p className="sx-leer" data-anker="lage.fristketten.leer">{tt(leerSatz("Keine Frist verlangt eine Kette."))}</p>
          : (
            <ul className="sx-tun" data-anker="lage.fristketten.liste">
              {vorschlaege.map((v) => (
                <li key={v.id} className="sx-tun-li" data-anker="lage.fristkette" data-quelle={v.quelle}>
                  <div className="sx-tun-text">
                    <b className="sx-tun-verb">{v.name}</b>
                    <span className="sx-tun-sub">
                      {v.frist ? <span data-anker="lage.fristkette.frist">{tt("Frist")} {anzeigeTag(v.frist)}</span> : <span>{tt("Keine Frist bekannt")}</span>}
                      {v.betroffen.length ? <span data-anker="lage.fristkette.schichten"> · {v.betroffen.length} {tt(v.betroffen.length === 1 ? "Schicht betroffen" : "Schichten betroffen")}</span> : null}
                    </span>
                  </div>
                  {v.vorschlaege.map((k) => (
                    <div key={k.kette} className="kf-item" data-anker="lage.fristkette.vorschlag" data-kette={k.kette}>
                      <div className="kf-item-g" data-anker="lage.fristkette.schritte">
                        {(k.vorschau && Array.isArray(k.vorschau.schritte) ? k.vorschau.schritte : [])
                          .map((s) => tt(SCHRITT_WORT[s.label] || s.code)).join(" → ")}
                      </div>
                      {k.oeffnen
                        ? <AufgabenKetteBlock code={k.kette} kontext={k.kontext} drole={drole} von={von} toast={toast} />
                        : <div className="kf-item-g" data-anker="lage.fristkette.nur-lesen">{tt("Die Kette öffnet die Einsatzleitung, der Teamleiter oder die Geschäftsführung.")}</div>}
                    </div>
                  ))}
                </li>
              ))}
            </ul>
          )}
    </section>
  );
}
