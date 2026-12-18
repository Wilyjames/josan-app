// ============================================================
//  V2 · ÉCRANS · ressourcen/V2Nachweis.jsx (C2-RESSOURCES, 19.12.2026) — LE MACHBARKEITSNACHWEIS REMIS À LA DISPOSITION
//  (concept 7.9). Une carte par engagement : résultat (icône + mot), personnes affectables, ressources et preuves, réserve,
//  Std., première échéance à risque, conditions ouvertes ; le conflit (besoins concurrents, ressources distinctes, motifs
//  autorisés, alternative testée) dans un volet à ouvrir. En tête : « Gültig » ou « Neu prüfen ».
//  Données : l'état de référence FICTIF du ch. 09 (kriseWelt.js, bandeau « alle Daten erfunden »), calculé sur COPIE par les
//  moteurs en prod (szenario/gesamt.js, szenario/nachweis.js) et mis en forme par ressourcen/nachweisDokument.js.
//  Données réelles (concept:v2_echte_daten_1217 AN) : non branchées ici → « nicht gelesen », jamais un faux document.
//  Aucun montant, aucun motif d'absence, aucune ville ; aucune liste déroulante ; tailles en rem (1px seulement pour un trait).
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../../i18n.js";
import { V2Stil, NeuMarke, VerdiktChip } from "../Teile.jsx";
import { KOPIE_SATZ } from "../tranche172.js";
import { kriseWelt } from "../kriseWelt.js";
import { v2EchteDatenAn } from "../../anschluss/schalter.js";
import { gesamtPruefen } from "../../szenario/gesamt.js";
import { machbarkeitsNachweis, nachweisVeraltet } from "../../szenario/nachweis.js";
import { nachweisDokument } from "../../ressourcen/nachweisDokument.js";
import { schichtSegment } from "../../kern/index.js";

/** Le justificatif de la copie (lu 6 Std. avant la nuit de référence). Pur : exporté pour le banc. */
export function nachweisDerKopie() {
  const w = kriseWelt();
  const gelesenAm = schichtSegment("2026-12-14", "22:00", "06:00").von - 360;
  const n = machbarkeitsNachweis(w, gesamtPruefen(w), { gelesenAm });
  return { nachweis: n, dokument: nachweisDokument(n, { pruefung: nachweisVeraltet(n, kriseWelt()) }) };
}

const ZUSTAND_AUS_TITEL = (z, n) => (n.zeilen.find((x) => x.engagementId === z.engagementId) || {}).zustand;

function Zeile({ z, zustand }) {
  const [offen, setOffen] = useState(false);
  return (
    <div className="v2e-karte" data-engagement={z.engagementId}>
      <div className="v2e-reihe"><VerdiktChip v={{ zustand, id: z.engagementId }} /><h3>{tt(z.titel)}</h3></div>
      <ul className="v2e-stapel" style={{ gap: ".25rem" }}>{z.punkte.map((p) => <li key={p}>{tt(p)}</li>)}</ul>
      {z.konflikt ? (
        <>
          <button type="button" className="v2e-knopf" aria-expanded={offen} data-konflikt={z.engagementId} onClick={() => setOffen(!offen)}>
            {tt(offen ? "Konflikt ausblenden" : "Konflikt zeigen")}
          </button>
          {offen ? <ul className="v2e-stapel" data-konflikt-detail="" style={{ gap: ".25rem" }}>{z.konflikt.map((p) => <li key={p}>{tt(p)}</li>)}</ul> : null}
        </>
      ) : null}
    </div>
  );
}

export function V2Nachweis() {
  const echt = v2EchteDatenAn();
  const r = useMemo(() => (echt ? null : nachweisDerKopie()), [echt]);
  return (
    <section className="v2e" aria-label={tt("Machbarkeitsnachweis")} data-anker="v2.nachweis">
      <V2Stil />
      <div className="v2e-karte v2e-neu">
        <NeuMarke />
        <p className="v2e-ueber">{tt("Für die Disposition")}</p>
        <h2>{tt("Machbarkeitsnachweis")}</h2>
        {echt ? <p className="v2e-ng" data-nicht-gelesen="">{tt("Nachweis aus echten Daten: nicht gelesen")}</p> : (
          <>
            <p className="v2e-kopie" role="note" data-v2-kopie="">{tt(KOPIE_SATZ)}</p>
            <ul className="v2e-stapel" style={{ gap: ".25rem" }}>{r.dokument.kopf.map((k) => <li key={k} className="v2e-leise">{tt(k)}</li>)}</ul>
          </>
        )}
      </div>
      {r ? r.dokument.zeilen.map((z) => <Zeile key={z.engagementId} z={z} zustand={ZUSTAND_AUS_TITEL(z, r.nachweis)} />) : null}
      <p className="v2e-leise">{tt("Jede Änderung an einem verwendeten Element macht den Nachweis „neu prüfen“. Josan bucht, sendet und reserviert nichts.")}</p>
    </section>
  );
}
