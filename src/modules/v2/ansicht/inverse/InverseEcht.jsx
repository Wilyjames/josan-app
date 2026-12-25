// ============================================================
//  V2 · ÉCRANS · inverse/InverseEcht.jsx (C2-INVERSE-REEL, I9, 19.12.2026) — « Ziel suchen · echter Plan » (concept 8.1)
//  et, pour la Geschäftsführung, « Strategie · echter Plan » (8.5), sous le Vergleich. Clé concept:v2_inverse_reel_1219
//  (AUS : `mitInverseEcht` rend l'hôte tel quel, même objet ; rien n'est calculé).
//  · La nuit la plus tendue de la semaine est PROPOSÉE comme perturbation du mandat (bouton : la garder ou la retirer) ;
//    rien n'est décidé, rien n'est écrit, rien n'est envoyé.
//  · Montants : chefin et master seulement (ziel/rahmen.js betraegeFuer) ; sinon « Betrag verborgen ».
//  · Plan non chargé : « nicht gelesen » ; la Strategie GF retombe alors sur l'Übung existante (StrategieGF).
//  Aucune liste déroulante, aucun nom, aucune ville, aucun montant de paie.
// ============================================================
import { useContext, useMemo, useState } from "react"; import { dreiPlaeneAn } from "../../../zielPlan1224/dreiPlaene.js"; import { ZielOben } from "./zielOben1225.js";
import { tt } from "../../../../i18n.js"; import { NeueBaustelleTermin } from "./NeueBaustelleTermin1224.jsx"; import { ZielPlanHost } from "../../../zielPlan1224/ZielPlanHost.jsx";
import { V2Stil, NeuMarke } from "../Teile.jsx"; import { ohneKopieAn } from "../ohnekopie/schalter.js"; import { NichtGelesen } from "../ohnekopie/NichtGelesen.jsx";   /* C2-SANS-KOPIE (I159) : fix:v2_sans_kopie_1219 + echte_daten AN → l'Übung GF devient « nicht gelesen » ; AUS : à l'octet */
import { useAppStand } from "../../anschluss/QuellenBand.jsx"; import { echtOptionen } from "./reelWelt.js";
import { v2InverseReelAn, betragRolle, v2InverseSichtAn } from "./reelSchalter.js"; import { aktuellerLeser } from "../../anschluss/sicht.js";   /* I150k : fix:v2_inverse_sicht_1219 (AUS : à l'octet) */
import { v2AbwaegungRangAn } from "../rang/schalter.js";   import { knopfGrundRest } from "../../../../lib/fixKnopfGrundRest1220.js";   // fix:knopf_grund_rest_1220 (AUS : à l'octet)
import { zielEcht, strategieReal, ECHT_OPTIONEN, GRUNDLAGE, datumText } from "./reelWelt.js"; import { EntlastungBelegt } from "./EntlastungBelegt.jsx";   /* C3 K-ENTLASTUNG-BELEGT : concept:v2_entlastung_belegt_1219 (+ echte_daten) ; AUS : rend null, à l'octet */

const heuteBerlin = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const ZUSTAND = { bereit: "bereit", zu_bestaetigen: "zu bestätigen", nicht_moeglich: "nicht möglich" };
const HORIZONTE = [30, 90];
/** zwilling:ziel_drei_plaene_1224 : la page des trois plans tient la place des variantes. L'onglet calme (VergleichRuhe1224.jsx) la montre déjà en haut : ici, pas une seconde fois. */
function ZielSuchen() { return useContext(ZielOben) ? null : <ZielPlanHost offene />; }

function Strategie({ stand, heute, rolle, funktion }) {
  const [horizont, setHorizont] = useState(HORIZONTE[0]);
  const [optionen, setOptionen] = useState(() => echtOptionen(ECHT_OPTIONEN).map((o) => ({ ...o })));
  const s = useMemo(() => strategieReal(stand, { heute, horizontTage: horizont, optionen, funktion, rolle }), [stand, heute, horizont, optionen, funktion, rolle]);
  const aendern = (id, feld, d) => setOptionen((l) => l.map((o) => (o.id === id ? { ...o, [feld]: Math.max(feld === "ab" ? 0 : 1, (o[feld] || 0) + d) } : o)));
  if (!s.gelesen) return null;
  const roh = (id) => optionen.find((o) => o.id === id) || {};
  return (
    <div className="v2e-karte" data-anker="v2.inverse.echt.strategie">
      <p className="v2e-ueber">{tt("Strategie · echter Plan · nur Geschäftsführung")}</p>
      <h3>{tt("Was bringt welche Option in 30 oder 90 Tagen?")}</h3>
      <div className="v2e-wahl" role="group" aria-label={tt("Zeitraum")}>
        {HORIZONTE.map((h) => <button key={h} type="button" aria-pressed={horizont === h} data-horizont={h} onClick={() => setHorizont(h)}>{`${h} ${tt("Tage")}`}</button>)}
      </div>
      <p className="v2e-satz">{tt("Funktion")}: <b>{s.funktion || tt("nicht gelesen")}</b> · {tt("Ohne Option")}: <b>{s.ergebnis.basisText}</b> {tt("Dienst im Zeitraum")}</p>
      {s.wochen.fehlt.length ? <p className="v2e-leise" data-fehlt="">{tt("nicht gelesen")}: {tt("Wochen ab")} {s.wochen.fehlt.map(datumText).join(", ")}</p> : null}
      {s.ergebnis.optionen.map((o) => {
        const r = roh(o.id);
        return (
          <div key={o.id} className="v2e-vgl-zeile" data-option={o.id}>
            <span>{tt(o.label)} · {tt("ab")} {datumText(o.verfuegbarAb)}</span>
            <span><b data-gewinn={o.gewonnenMinuten}>{o.text.split(" mehr")[0]}</b> {tt("mehr")} · {tt("Kosten")}: {o.kosten.betrag == null ? tt("nicht gemessen") : o.kosten.text}</span>
            <span className="v2e-leise">{o.annahmen.map((a) => tt(a)).join(" ")}</span><EntlastungBelegt stand={stand} heute={heute} horizontTage={horizont} option={{ id: o.id, art: o.art, anzahl: r.anzahl, verfuegbarAb: o.verfuegbarAb }} funktion={s.funktion} />
            <span className="v2e-wahl" role="group" aria-label={tt("Annahme ändern")}>
              <button type="button" data-schritt="ab-" disabled={!r.ab} title={knopfGrundRest(!r.ab, "Schon der früheste Termin")} onClick={() => aendern(o.id, "ab", -7)}>{tt("7 Tage früher")}</button>
              <button type="button" data-schritt="ab+" onClick={() => aendern(o.id, "ab", 7)}>{tt("7 Tage später")}</button>
              <button type="button" data-schritt="n-" disabled={r.anzahl <= 1} title={knopfGrundRest(r.anzahl <= 1, "Mindestens eine")} onClick={() => aendern(o.id, "anzahl", -1)}>{tt("eine weniger")}</button>
              <button type="button" data-schritt="n+" onClick={() => aendern(o.id, "anzahl", 1)}>{`${tt("eine mehr")} (${r.anzahl})`}</button>
            </span>
          </div>
        );
      })}
      {s.mittel && s.mittel.length ? <p className="v2e-leise" data-mittel="">{tt("Im Zeitraum, wie geplant")}: {s.mittel.map((x) => tt(x)).join(" · ")}</p> : null}{s.nichtGerechnet ? <p className="v2e-leise" data-nicht-gerechnet="">{s.nichtGerechnet.map((x) => `${tt("noch nicht gerechnet")}: ${tt(x)}`).join(" · ")}</p> : null}<p className="v2e-leise">{s.nichtGelesen.map((x) => `${tt("nicht gelesen")}: ${tt(x)}`).join(" · ")}</p>
    </div>
  );
}

export function InverseEcht({ gf = false, uebung = null, stand: standVon = undefined, heute: heuteVon = undefined, rolle: rolleVon = undefined }) {
  const live = useAppStand();
  const stand = standVon === undefined ? live : standVon;
  const heute = heuteVon || heuteBerlin();
  const rolle = rolleVon === undefined ? betragRolle() : rolleVon;
  const [mitStoerung, setMitStoerung] = useState(true);
  const rangAn = v2AbwaegungRangAn();   // C2-ABWAEGUNG-RANG : AUS → même calcul qu'avant
  const z = useMemo(() => zielEcht(stand, { heute, mitStoerung, rolle, rang: rangAn }), [stand, heute, mitStoerung, rolle, rangAn]);
  if (!z.gelesen) {
    return (
      <>
        <section className="v2e" aria-label={tt("Ziel suchen mit dem echten Plan")} data-anker="v2.inverse.echt" data-v2-inverse-echt="nicht-gelesen">
          <V2Stil />
          <div className="v2e-karte v2e-neu"><NeuMarke /><p className="v2e-ueber">{tt("Ziel suchen · echter Plan")}</p><p className="v2e-satz">{tt(z.grund)}</p></div>
        </section>
        {uebung}
      </>
    );
  }
  const n = z.nacht, plaeneDa = dreiPlaeneAn();   // allumée : on prend un plan, au lieu de lire trois variantes ; la « Störung » ne servait qu'à elles
  return (
    <section className="v2e" aria-label={tt("Ziel suchen mit dem echten Plan")} data-anker="v2.inverse.echt" data-v2-inverse-echt="">
      <V2Stil />
      <div className="v2e-karte v2e-neu">
        <NeuMarke />
        <p className="v2e-ueber">{tt(plaeneDa ? "Engste Nacht · echter Plan · nur lesen" : "Ziel suchen · echter Plan · nur lesen")}</p>
        <h2>{tt("Welche Nacht ist diese Woche am engsten?")}</h2>
        <p className="v2e-satz" data-nacht={n.angespannt ? n.angespannt.tag : ""}>{tt(n.text)}</p>
        {n.stoerung && !plaeneDa ? (
          <div className="v2e-wahl" role="group" aria-label={tt("Vorschlag für das Mandat")}>
            <button type="button" aria-pressed={mitStoerung} data-vorschlag="an" onClick={() => setMitStoerung(true)}>{tt("Vorschlag ins Mandat übernehmen")}</button>
            <button type="button" aria-pressed={!mitStoerung} data-vorschlag="aus" onClick={() => setMitStoerung(false)}>{tt("ohne diese Störung rechnen")}</button>
          </div>
        ) : null}
        {n.stoerung && !plaeneDa ? <p className="v2e-leise">{tt(n.stoerung.text)} {tt("Du entscheidest.")}</p> : null}
        <p className="v2e-leise">{tt(z.grundlage || GRUNDLAGE)}</p>
      </div>
      <div className="v2e-karte" data-naechte="">
        {n.naechte.map((x) => (
          <div key={x.tag} className="v2e-vgl-zeile" data-tag={x.tag} data-angespannt={n.angespannt && n.angespannt.tag === x.tag ? "" : undefined}>
            <span>{x.datum}</span>
            <span>{x.spielraum == null ? tt("keine Nachtschicht") : `${x.schichten} ${tt("Schichten")} · ${tt("Engpass")} ${x.engpass}: ${x.funktionen[0].reserve} ${tt("frei")}, ${x.funktionen[0].offen} ${tt("offen")}`}</span>
          </div>
        ))}
      </div>
      {plaeneDa ? null : <div className="v2e-karte" data-varianten="">
        <p className="v2e-satz">{tt(z.satz)}</p>
        {z.varianten.map((v) => (
          <div key={v.key} className="v2e-vgl-zeile" data-variante={v.key}>
            <span><b>{v.platz ? `${v.platz}. ${tt(v.titel)}` : tt(v.titel)}</b> · {tt(ZUSTAND[v.zustand] || v.zustand)}</span>
            <span>{v.stunden} {tt("möglich, wenn bestätigt")} · {tt("Kosten")}: <span data-kosten="">{tt(v.kosten || "nicht gemessen")}</span></span>
            {z.vorschlagAktiv ? <span className="v2e-leise">{v.widersteht ? tt("hält die vorgeschlagene Störung") : tt("hält die vorgeschlagene Störung nicht")}</span> : null}{v.mittel && v.mittel.length ? <span className="v2e-leise" data-variante-mittel="">{tt("Mit diesem Team")}: {v.mittel.map((x) => tt(x)).join(" · ")}</span> : null}
          </div>
        ))}
        {z.hinweise.map((h) => <p key={h} className="v2e-leise">{tt(h)}</p>)}
        {z.mittel && z.mittel.length ? <p className="v2e-leise" data-mittel="">{tt("Fahrzeug, Unterkunft und Material der Schichten, wie geplant")}: {z.mittel.map((x) => tt(x)).join(" · ")}</p> : null}<p className="v2e-leise" data-quellen="">{z.mittel && !z.quellenFehlen.length ? tt("Alle Quellen gelesen") : <>{tt("nicht gelesen")}: {z.quellenFehlen.map((q) => tt(q)).join(", ") || "—"}</>}{z.wochen.fehlt.length ? ` · ${tt("Wochen ab")} ${z.wochen.fehlt.map(datumText).join(", ")}` : ""}</p>
      </div>}
      <NeueBaustelleTermin stand={stand} heute={heute} />{gf ? <Strategie stand={stand} heute={heute} rolle={rolle} funktion={n.angespannt ? n.angespannt.engpass : null} /> : null}
    </section>
  );
}

/**
 * Le raccord, appelé par StrategieGF.mitStrategie (aucune ligne ajoutée dans l'hôte V2Vergleich).
 * @param element  l'élément de l'hôte
 * @param o.uebung l'Übung GF (StrategieGF) si la clé concept:v2_inverse_1219 est AN et le profil est la GF, sinon null
 * Clé AUS : exactement ce que mitStrategie rendait avant (l'élément seul = même objet, ou élément + Übung).
 */
export function mitInverseEcht(element, { uebung: u = null } = {}) { const uebung = u && ohneKopieAn() ? <NichtGelesen titel="Strategie · 30 und 90 Tage" anker="v2.strategie" /> : u;
  if (!v2InverseReelAn() || (v2InverseSichtAn() && !aktuellerLeser().darf.plan)) return uebung ? <>{element}{uebung}</> : element;   // I150k : sans droit plan, pas de simulation
  return <>{element}<ZielSuchen /><InverseEcht gf={!!uebung} uebung={uebung} /></>;
}
