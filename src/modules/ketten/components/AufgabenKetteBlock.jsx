// ============================================================
//  07.10.2026 · SMART v2, LOT J (clause 385 ; concept V2 §3 ligne Kette) —
//  LE BLOC D'UNE CHAÎNE À TÂCHES, TEL QUE SES HÔTES LE POSENT.
//
//  Trois hôtes (l'Akte, la Verwaltung, la QM-Übersicht) posent chacun UNE
//  chaîne : nouveau chantier, entrée d'une personne, Audit-Probe. Le bloc est
//  le même pour les trois, dans cet ordre, et rien ne part avant le oui :
//   ① un bouton nommé ouvre le bloc — il n'écrit rien ;
//   ② ce que la chaîne SAIT avant le oui (la lecture pure de sa chaîne :
//      `neuerAuftragLage`, `aufnahmeLage`, `auditProbeLage`), qu'un « nicht
//      gelesen » dit comme tel ;
//   ③ l'hôte des chaînes (`ErsatzKetteHost`) : la prévisualisation des étapes
//      (porte, responsable, ce qui ne se défait pas, la porte qui manque), puis
//      le dossier ouvert par SON geste, chaque étape avec SON oui, et le compte
//      rendu par état d'une exécution partielle.
//
//  ANCRES : kette.<code>.block, kette.<code>.oeffnen, kette.<code>.lage,
//  kette.<code>.lage-stumm (et celles de l'hôte : kette.host, kette.vorschau…).
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import ErsatzKetteHost from "./ErsatzKetteHost.jsx";
import { KETTE_NEUER_AUFTRAG } from "../../../lib/ketten/neuerAuftrag.js";
import { KETTE_AUFNAHME } from "../../../lib/ketten/aufnahme.js";
import { KETTE_AUDIT_PROBE } from "../../../lib/ketten/auditProbe.js";

/** Le titre et les deux gestes de chaque chaîne (clés de traduction). */
export const AUFGABEN_KETTE_TEXT = Object.freeze({
  [KETTE_NEUER_AUFTRAG]: { titel: "Neue Baustelle aus dem Auftrag", knopf: "Baustelle aus dem Auftrag anlegen", oeffnen: "Kette vorbereiten" },
  [KETTE_AUFNAHME]: { titel: "Aufnahme einer Person", knopf: "Aufnahme starten", oeffnen: "Kette vorbereiten" },
  [KETTE_AUDIT_PROBE]: { titel: "Audit-Probe als Kette", knopf: "Audit-Probe als Kette vorbereiten", oeffnen: "Kette vorbereiten" },
});

const stumm = (code) => (
  <div className="kf-item-g" data-anker={`kette.${code}.lage-stumm`}>{tt("nicht gemessen")}</div>);

/** ② CE QUE LA CHAÎNE SAIT AVANT LE OUI. Exporté pour le banc de rendu. */
export function KettenLage({ code, lage }) {
  const l = lage || null;
  let inhalt = null;
  if (code === KETTE_NEUER_AUFTRAG) {
    const mb = l && l.machbarkeit;
    const uk = l && l.unterkunft;
    inhalt = (
      <>
        <div className="kf-item-h"><span className="kf-item-t">{tt("Machbarkeit")}</span>
          {!mb || mb.stand === "nicht_gelesen"
            ? <span className="kf-chip grau">{tt("nicht gemessen")}</span>
            : <span className={"kf-chip " + (mb.stand === "ok" ? "gruen" : "orange")}>
              {tt(mb.stand === "ok" ? "gedeckt" : "offen")}</span>}
        </div>
        {mb && mb.stand === "offen" && (
          <div className="kf-item-g">
            <span className="kf-chip rot">{mb.luecken}</span> {tt("Lücken")}{" · "}
            <span className="kf-chip grau">{mb.nichtBeurteilbar}</span> {tt("nicht beurteilbar")}
          </div>)}
        <div className="kf-item-h"><span className="kf-item-t">{tt("Unterkunft")}</span>
          <span className={"kf-chip " + (uk && uk.noetig === true ? "orange" : uk && uk.noetig === false ? "gruen" : "grau")}>
            {tt(uk && uk.noetig === true ? "prüfen" : uk && uk.noetig === false ? "nicht nötig" : "nicht beurteilbar")}</span>
        </div>
        {uk && Array.isArray(uk.gruende) && uk.gruende.length
          ? <div className="kf-item-g">{uk.gruende.map((g) => tt(g)).join(" · ")}</div> : null}
      </>);
  } else if (code === KETTE_AUFNAHME) {
    inhalt = !l || !l.gelesen ? stumm(code) : (
      <>
        <div className="kf-item-h"><span className="kf-item-t">{tt("Planbar")}</span>
          <span className={"kf-chip " + (l.planbar ? "gruen" : "orange")}>{tt(l.planbar ? "ja" : "nein")}</span></div>
        {/* Les motifs de `maPlanbar` sont des objets : l'hôte en donne la
            phrase (`gruendeText`) ; à défaut, le type seul, jamais « [object]. » */}
        {l.gruendeText ? <div className="kf-item-g">🔒 {l.gruendeText}</div>
          : l.gruende.length ? <div className="kf-item-g">🔒 {l.gruende
            .map((g) => (typeof g === "string" ? tt(g) : String((g && (g.typName || g.code)) || ""))).filter(Boolean).join(" · ")}</div>
            : null}
      </>);
  } else if (code === KETTE_AUDIT_PROBE) {
    inhalt = !l || !l.gelesen ? stumm(code) : (
      <>
        <div className="kf-item-h"><span className="kf-item-t">{tt("Lücken der Probe")}</span>
          <span className={"kf-chip " + (l.maengel.length ? "orange" : "gruen")}>{l.maengel.length}</span></div>
        {l.maengel.slice(0, 8).map((m, i) => (
          <div key={(m && m.punkt) || i} className="kf-item-g">
            {tt((m && m.bezeichnung) || (m && m.punkt) || "")}{" · "}
            {tt(m && m.art === "offen" ? "offen" : "nicht bewertet")}
          </div>))}
      </>);
  }
  return (
    <div className="kf-item blau" data-anker={`kette.${code}.lage`}>
      <div className="kf-item-h"><b className="kf-item-t">{tt("Vor dem Ja")}</b></div>
      {inhalt}
    </div>);
}

/** Le bloc complet. `lage` est la lecture pure de la chaîne (ou `null`). */
export default function AufgabenKetteBlock({
  code, kontext, lage = null, drole = null, von = null, toast = null, offen: offenStart = false,
}) {
  const [offen, setOffen] = useState(!!offenStart);
  // 07.10.2026 (audit-schirm-rendu) : sans code de chaîne CONNU, le bloc
  // n'a rien à offrir. Il peignait « ⛓️ undefined » et l'ancre
  // « kette.undefined.block » ; un bouton qui ne nomme pas sa chaîne ouvrirait
  // une chaîne que personne n'a choisie. Il se tait, comme les autres hôtes.
  if (!AUFGABEN_KETTE_TEXT[code]) return null;
  const t = AUFGABEN_KETTE_TEXT[code];
  return (
    <section className="kf-liste" data-anker={`kette.${code}.block`}>
      {!offen
        ? <button type="button" className="btn-ghost" data-anker={`kette.${code}.oeffnen`}
          onClick={() => setOffen(true)}>⛓️ {tt(t.knopf)}</button>
        : <>
          <KettenLage code={code} lage={lage} />
          <ErsatzKetteHost ketteCode={code} titel={t.titel} oeffnenLabel={t.oeffnen}
            kontext={kontext} drole={drole} von={von} toast={toast}
            onSchliessen={() => setOffen(false)} />
        </>}
    </section>
  );
}
