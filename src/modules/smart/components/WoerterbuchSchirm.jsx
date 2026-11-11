// ============================================================
//  SMART v2 · LOT H, PARTIE 1 — L'ÉCRAN DU WÖRTERBUCH DE LA MAISON.
//  (§15 réponse 9 : proposé par tous, accepté par l'Administrator, avec
//  provenance et date.)
//
//  CE COMPOSANT NE DÉCIDE RIEN : les règles sont dans
//  `lib/smart/woerterbuch.js`, la garde du droit (l'Administrator seul) est
//  à la porte de la maison que l'hôte branche. Sans fonction de porte, ou en
//  lecture seule, AUCUN bouton : un bouton qui ne fait rien est un mensonge.
//
//  UN REFUS A SON MOTIF : le bouton « Ablehnen » reste fermé tant que le
//  motif est vide, et le motif part avec la décision.
//
//  ANCRES : woerterbuch, woerterbuch-ungelesen, woerterbuch-offen,
//  woerterbuch-vorschlag (data-id), woerterbuch-annehmen,
//  woerterbuch-ablehnen, woerterbuch-grund, woerterbuch-angenommen,
//  woerterbuch-suche, woerterbuch-eintrag, woerterbuch-leer.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js"; import PassendesFeld from "../../../components/PassendesFeld.jsx"; import { anzeigeTag } from "../../../lib/dates.js";
import { woerterbuchLage, wortSchluessel, BEDEUTUNG_ART_TEXT } from "../../../lib/smart/woerterbuch.js";

const bedeutungText = (b) => `${tt(BEDEUTUNG_ART_TEXT[b && b.art] || "")} · ${(b && b.name) || ""}`;

export default function WoerterbuchSchirm({ liste = null, onAnnehmen = null, onAblehnen = null, nurLesen = false }) {
  const lage = useMemo(() => woerterbuchLage(liste), [liste]);
  const [gruende, setGruende] = useState({});
  const [suche, setSuche] = useState("");
  const darfAnnehmen = !nurLesen && typeof onAnnehmen === "function";
  const darfAblehnen = !nurLesen && typeof onAblehnen === "function";

  if (!lage) {
    return (
      <section className="wb card" data-anker="woerterbuch">
        <h3 className="wb-t">{tt("Wörterbuch der Firma")}</h3>
        <p className="wb-leer" data-anker="woerterbuch-ungelesen">{tt("Das Wörterbuch wurde nicht gelesen.")}</p>
      </section>
    );
  }

  const s = wortSchluessel(suche);
  const angenommen = s
    ? lage.angenommen.filter((e) => e.wort.includes(s) || wortSchluessel(e.bedeutung.name).includes(s))
    : lage.angenommen;

  return (
    <section className="wb card" data-anker="woerterbuch">
      <h3 className="wb-t">{tt("Wörterbuch der Firma")}</h3>
      <p className="wb-hinweis">{tt("Vorschlagen, annehmen und ablehnen liegt bei der Administration; lesen können alle. Ein Wort bedeutet nur einen Namen, nie ein Recht oder einen Betrag.")}</p>

      <div className="wb-block" data-anker="woerterbuch-offen">
        <h4 className="wb-h">{tt("Vorschläge")} <span className="wb-zahl">{lage.offen.length}</span></h4>
        {lage.offen.length
          ? <ul className="wb-liste">
            {lage.offen.map((e) => (
              <li key={e.id} className="wb-zeile" data-anker="woerterbuch-vorschlag" data-id={e.id}>
                <span className="wb-wort">« {e.wort} »</span>
                <span className="wb-bed">→ {bedeutungText(e.bedeutung)}</span>
                <span className="wb-her">{e.von}{" · "}{anzeigeTag(String(e.zeit || ""))}</span>
                {(darfAnnehmen || darfAblehnen)
                  ? <span className="wb-akt">
                    {darfAnnehmen
                      ? <button type="button" className="btn-prim" data-anker="woerterbuch-annehmen"
                        onClick={() => onAnnehmen(e.id)}>{tt("Annehmen")}</button>
                      : null}
                    {darfAblehnen
                      ? <>
                        <PassendesFeld className="inp wb-grund" data-anker="woerterbuch-grund"
                          aria-label={tt("Grund der Ablehnung (Pflicht)")} kurz={tt("Grund (Pflicht)")}
                          placeholder={tt("Grund der Ablehnung (Pflicht)")}
                          value={gruende[e.id] || ""}
                          onChange={(ev) => setGruende((g) => ({ ...g, [e.id]: ev.target.value }))} />
                        <button type="button" className="btn-ghost" data-anker="woerterbuch-ablehnen"
                          disabled={!String(gruende[e.id] || "").trim()}
                          onClick={() => onAblehnen(e.id, String(gruende[e.id] || "").trim())}>
                          {tt("Ablehnen")}</button>
                      </>
                      : null}
                  </span>
                  : null}
              </li>))}
          </ul>
          : <p className="wb-leer" data-anker="woerterbuch-leer">{tt("Kein Vorschlag wartet.")}</p>}
      </div>

      <div className="wb-block" data-anker="woerterbuch-angenommen">
        <h4 className="wb-h">{tt("Angenommene Wörter")} <span className="wb-zahl">{lage.angenommen.length}</span></h4>
        <input className="inp wb-suche" type="search" data-anker="woerterbuch-suche"
          aria-label={tt("Suchen")} placeholder={tt("Suchen")}
          value={suche} onChange={(ev) => setSuche(ev.target.value)} />
        {angenommen.length
          ? <ul className="wb-liste">
            {angenommen.map((e) => (
              <li key={e.id} className="wb-zeile" data-anker="woerterbuch-eintrag" data-id={e.id}>
                <span className="wb-wort">« {e.wort} »</span>
                <span className="wb-bed">→ {bedeutungText(e.bedeutung)}</span>
                <span className="wb-her">{tt("angenommen von")} {e.entschiedenVon}{" · "}{anzeigeTag(String(e.entschiedenAm || ""))}</span>
              </li>))}
          </ul>
          : <p className="wb-leer">{tt(s ? "Kein Treffer." : "Noch kein Wort angenommen.")}</p>}
      </div>
      {lage.abgelehnt.length
        ? <p className="wb-hinweis">{tt("Abgelehnt")}: <span className="wb-zahl">{lage.abgelehnt.length}</span></p>
        : null}
    </section>
  );
}
