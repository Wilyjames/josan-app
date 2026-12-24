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
import { leerSatz, zahlOderStrich, nurOhneRecht } from "../../../lib/planUngelesen.js"; import { tt } from "../../../i18n.js";
import { anzeigeTag } from "../../../lib/dates.js";
import { SCHRITT_WORT } from "../wortlaut.js";
import { fristGruppen, fristenBeiAnderen } from "../../../lib/ketten/erneuerung.js"; import { darfSchreiben, schreibRechteAktuell, DROLE_LABEL } from "../../../lib/roles.js";
import { darfMedizin, DOKUMENT, geheim } from "../../zwillingNeu/kern/nachweisName.js";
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
  // 24.12 : une ligne par objet (fristGruppen). La personne est nommée : sans le droit, le nom d'une pièce médicale ne s'écrit pas à côté d'elle
  const gruppen = fristGruppen(vorschlaege), sieht = darfMedizin(drole);
  // JUMEAU-2 (24.12.2026) : rien de lu, et ce profil ne porte aucune de ces Fristen : la carte dit chez qui elles sont, plus « nicht gemessen »
  const bei = Array.isArray(vorschlaege) ? null : (() => { try { return fristenBeiAnderen(drole, darfSchreiben("kette", drole, schreibRechteAktuell())); } catch { return null; } })();
  const wort = (v) => (v.quelle === "fuehrerscheinLaeuftAb" ? tt("Führerschein") : v.quelle === "nachweisLaeuftAb" && !sieht && (v.medizinisch || (!v.typFrei && geheim(v.name, false))) ? tt("Pflichtnachweis") : v.quelle === "nachweisLaeuftAb" && !sieht && v.typUnbekannt ? tt(DOKUMENT) : v.name);
  const kurz = (g) => [g.frist ? `${tt(g.fristen.length > 1 ? "Nächste" : "Frist")} ${anzeigeTag(g.frist)}` : tt("Keine Frist bekannt"), g.fristen.length > 1 ? `${g.fristen.length} ${tt("Fristen")}` : g.person ? wort(g.fristen[0]) : "",
    g.schichten ? `${g.schichten} ${tt(g.schichten === 1 ? "Schicht" : "Schichten")}` : ""].filter(Boolean).join(" · ");
  return (
    <section className="lage-fristketten sx-karte" data-anker="lage.fristketten" aria-labelledby="lage-fristketten-t">
      <div className="sx-karte-kopf">
        <h3 className="sx-h" id="lage-fristketten-t">{tt("Fristen, die eine Kette brauchen")}</h3>
        {Array.isArray(vorschlaege) ? <span className="sx-zaehler" data-anker="lage.fristketten.zahl">{gruppen.length === vorschlaege.length ? zahlOderStrich(vorschlaege.length) : `${gruppen.length} ${tt(gruppen.length === 1 ? "Zeile" : "Zeilen")} · ${vorschlaege.length} ${tt("Fristen")}`}</span> : null}
      </div>
      {!Array.isArray(vorschlaege)
        ? (bei ? <p className="sx-leer" data-anker="lage.fristketten.bei-anderen">{tt("Für dein Profil ist hier nichts zu tun. Diese Fristen liegen bei")} {bei.map((x) => tt(DROLE_LABEL[x] || x)).join(", ")}.</p>
          : <p className="sx-leer" data-anker="lage.fristketten.nicht-gemessen">{tt("nicht gemessen")}</p>)
        : !vorschlaege.length
          ? <p className="sx-leer" data-anker="lage.fristketten.leer">{tt(nurOhneRecht() ? "Keine Frist verlangt eine Kette." : leerSatz("Keine Frist verlangt eine Kette."))}</p>
          : (
            <ul className="sx-tun" data-anker="lage.fristketten.liste">
              {gruppen.map((g) => (
                <li key={g.id} className="sx-tun-li" data-anker="lage.fristkette.objekt" style={{ paddingBlock: "var(--sp-1)" }}>
                  <details open={g.fristen.length === 1}>{/* 24.12 : une Frist = ouverte, avec ses boutons, comme le 22.12. ; plusieurs réunies = une ligne, tout s'ouvre d'un clic (sans boîte au bureau, la page aurait 16 000 px de plus) */}
                    <summary style={{ display: "flex", alignItems: "center", gap: "var(--sp-2)", padding: 0, cursor: "pointer", listStyle: "none" }}>
                      <span className="sx-tun-text" style={{ flex: 1, minWidth: 0 }}>
                        <b className="sx-tun-verb">{g.name}</b>
                        <span className="sx-tun-sub"><span>{kurz(g)}</span></span>
                      </span>
                      <span className="lage-fristpfeil" aria-hidden="true">›</span>
                    </summary>
                    {g.fristen.map((v) => (
                      <div key={v.id} data-anker="lage.fristkette" data-quelle={v.quelle} style={{ display: "grid", gap: "var(--sp-2)", paddingTop: "var(--sp-3)" }}>
                        <div className="sx-tun-text">
                          <b className="sx-tun-verb">{wort(v)}</b>
                          <span className="sx-tun-sub">
                            {v.frist ? <span data-anker="lage.fristkette.frist">{tt("Frist")} {anzeigeTag(v.frist)}</span> : <span>{tt("Keine Frist bekannt")}</span>}
                            {v.betroffen.length ? <span data-anker="lage.fristkette.schichten">{v.betroffen.length} {tt(v.betroffen.length === 1 ? "Schicht betroffen" : "Schichten betroffen")}</span> : null}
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
                      </div>
                    ))}
                  </details>
                </li>
              ))}
            </ul>
          )}
    </section>
  );
}
