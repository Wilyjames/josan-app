// ============================================================
//  KastenAuftrag — LE KUNDE, LA VORLAGE ET LES NUMÉROS DU DONNEUR D'ORDRE,
//  SAISIS UNE FOIS, AU BAUSTELLENKASTEN.
//
//  01.10.2026 · Wilfrid : « Nummer der auftragsgeber , materiel der
//  baustelle , teamdes tages doivent etre prise dan le baustellekaste ( la
//  ou on einplannen...pas etre ecrit une deuxieme fois dans schichtsdetail) »
//  et « le maxi de details doivent etre deja sur le baustelle kaste ».
//
//  CE QU IL REPARE. Ces champs vivaient dans le Schicht-Detail, ouvert jour par
//  jour, alors qu'ils appartiennent au CHANTIER (`block.nachweis`). Le Kunde et
//  l'A-Nummer y étaient même redemandés alors que le plan les porte déjà sur
//  chaque jour. Ici :
//   · le Kunde et l'A-Nummer se LISENT dans le plan, ils ne se ressaisissent
//     pas ; la Vorlage se déduit du Kunde (Wortlaut 257) et ne se choisit à la
//     main que quand le nom ne la donne pas ;
//   · les autres numéros du donneur d'ordre se saisissent une fois, pour tous
//     les jours du chantier.
//
//  CE QU IL N EST PAS. Il n'écrit rien : il rend le Nachweis NEUF par
//  `onNachweisAendern`, et c'est App.jsx qui passe la porte (`setNachweis`).
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import GeduldigesFeld from "../../../components/GeduldigesFeld.jsx";
import {
  VORLAGEN, AUFTRAGNEHMER, KOPF_FELDER, nachweisNormalisieren, vorlageSetzen, kopfSetzen,
} from "../../../lib/nachweis.js";
import { KOPF_LABEL, vorlageDesKastens } from "../kastenAuftrag.js";

export default function KastenAuftrag({
  nachweis = null,
  // Les Kunden et les A-Nummern des jours du Kasten, tels que le plan les écrit.
  planKunden = [], planAnrs = [],
  kundeAkte = null, nurLesen = false, onNachweisAendern,
}) {
  const [fehler, setFehler] = useState("");
  const n = nachweisNormalisieren(nachweis) || {};
  const lesen = nurLesen === true || typeof onNachweisAendern !== "function";
  const kunden = [...new Set((planKunden || []).map((k) => String(k || "").trim()).filter(Boolean))];
  const anrs = [...new Set((planAnrs || []).map((a) => String(a || "").trim()).filter(Boolean))];
  const v = vorlageDesKastens(n, kunden[0] || "", kundeAkte);

  const aendern = (fn) => {
    if (lesen) return;
    setFehler("");
    try { onNachweisAendern(fn()); } catch (e) { setFehler(tt(e && e.message ? e.message : "Unbekannter Fehler")); }
  };
  const felder = KOPF_FELDER.filter((f) => f !== "anr");
  const gefuellt = felder.filter((f) => (n.kopf || {})[f]).length;

  return (
    <details className="kauf" data-anker="kasten-auftrag" open={!v.vorlage || anrs.length === 0}>
      <summary className="bei-kopf kauf-kopf">
        <span className="bei-titel">{tt("Auftrag und Nachweis")}</span>
        <span className={"wchip " + (v.vorlage ? "slate" : "amber")} data-anker="kasten-auftrag.vorlage-stand">
          {v.vorlage ? v.vorlage : tt("Vorlage fehlt")}
        </span>
        <span className="wchip slate" data-anker="kasten-auftrag.nummern-stand">
          {tt("Nummern")} {gefuellt}/{felder.length}
        </span>
        <span className="kauf-pfeil" aria-hidden="true">▾</span>
      </summary>
      <div className="bei kauf-b">
      <div className="hint">
        {tt("Gilt für alle Tage dieser Baustelle. Das Schicht-Detail übernimmt diese Angaben und fragt sie nicht noch einmal ab.")}
      </div>

      <div className="bei-zeile" data-anker="kasten-auftrag.kunde">
        <span className="bei-label">{tt("Kunde")}</span>
        <span className="bei-wert">
          {kunden.length ? kunden.join(", ") : tt("Im Plan ist für diese Baustelle noch kein Kunde eingetragen.")}
        </span>
        {kunden.length > 0 && <span className="wchip slate">{tt("aus dem Plan")}</span>}
      </div>

      <div className="bei-zeile" data-anker="kasten-auftrag.vorlage">
        <span className="bei-label">{tt("Vorlage")}</span>
        {v.abgeleitet.typ
          ? <span className={"wchip " + (v.abgeleitet.quelle === "name" ? "amber" : "blue")}
            title={v.abgeleitet.quelle === "name"
              ? tt("Vorlage aus dem Namen des Kunden abgeleitet — in den Kundenstammdaten bestätigen")
              : tt("Vorlage in den Kundenstammdaten gewählt")}>
            {v.abgeleitet.typ} · {v.abgeleitet.quelle === "name" ? tt("aus dem Kundennamen") : tt("aus den Kundenstammdaten")}
          </span>
          : (
            <div className="bei-wahl" role="group" aria-label={tt("Vorlage")}>
              {VORLAGEN.map((x) => (
                <button key={x} type="button" className={"chip-pick" + (v.vorlage === x ? " on" : "")}
                  aria-pressed={v.vorlage === x ? "true" : "false"} disabled={lesen}
                  data-anker={"kasten-auftrag.vorlage." + x}
                  title={lesen ? tt("Dieser Monat ist abgeschlossen") : tt("Vorlage wählen")}
                  onClick={() => aendern(() => vorlageSetzen(n, { vorlage: v.vorlage === x ? "" : x }))}>{x}</button>
              ))}
            </div>
          )}
        {v.vorlage && <span className="bei-wert">{tt("Auftragnehmer")}: {AUFTRAGNEHMER[v.vorlage]}</span>}
      </div>

      <div className="bei-zeile" data-anker="kasten-auftrag.anr">
        <span className="bei-label">{tt(KOPF_LABEL.anr)}</span>
        <span className="bei-wert">
          {anrs.length ? anrs.join(", ") : tt("Im Plan ist keine A-Nummer eingetragen.")}
        </span>
        {anrs.length > 0 && <span className="wchip slate">{tt("aus dem Plan")}</span>}
      </div>

      {felder.map((f) => (
        <div key={f} className="bei-zeile" data-anker={"kasten-auftrag.kopf." + f}>
          <span className="bei-label">{tt(KOPF_LABEL[f])}</span>
          {lesen
            ? <span className="bei-wert">{(n.kopf || {})[f] || tt("zu ergänzen")}</span>
            : <GeduldigesFeld className="inp" aria-label={tt(KOPF_LABEL[f])} placeholder={tt("zu ergänzen")}
              ankerName={"kasten-auftrag.kopf." + f} value={(n.kopf || {})[f] || ""}
              onCommit={(wert) => aendern(() => kopfSetzen(n, f, wert))} />}
        </div>
      ))}
      {fehler && <div className="bei-fehler" role="alert" data-anker="kasten-auftrag.fehler">{fehler}</div>}
      </div>
    </details>
  );
}
