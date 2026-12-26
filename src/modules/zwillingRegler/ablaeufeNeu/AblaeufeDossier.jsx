// ============================================================
//  V2 · ABLÄUFE JE DOSSIER (compte 3, 20.12.2026) — la carte sous « Einstellungen des Netzes » de « Entscheidungen & Abläufe »
//  (monté par ReglerLinks, AblaeufeNeu.jsx ; NetzCockpit.jsx n'est pas touché). Clé concept:v2_ablaeufe_dossier_1220 AN ET
//  concept:v2_echte_daten_1217 AN (dossier.js#ablaeufeDossierAn) ; sinon AblaeufeDossierKarte n'est jamais montée.
//  Lecture seule : ablaufGesten.liste() (state:ketten + state:koordination, lus par l'écran d'aujourd'hui), aucune écriture.
//  Styles du Cockpit (prop `S`), jetons --sp-* / --fs-*.
// ============================================================
import { useEffect, useState } from "react"; import { useTabellenRunde } from "../../../lib/useTabellenRunde.js";
import { tt } from "../../../i18n.js";
import { berlinTag } from "../../../lib/dates.js";
import { dossierSicht, DOSSIER_TEXT as T } from "./dossier.js";

const lesenStandard = async () => (await import("../../tagesbericht/ablaufRepository.js")).ablaufGesten.liste();
const WERT = { margin: 0, fontSize: "var(--fs-lg)", fontWeight: 700, overflowWrap: "anywhere" };
const KLEIN = { margin: 0, fontSize: "var(--fs-sm)", color: "var(--tx-muted)", overflowWrap: "anywhere" };

/** La carte sans lecture : `sicht` = dossierSicht(…) ou null (lecture en cours). */
export function DossierAnsicht({ S = {}, sicht = null }) {
  return (
    <div style={S.karte} data-cockpit="ablaeufe-dossier" data-anker="netz.cockpit.ablaeufe-dossier">
      <h3 style={S.h}>{tt(T.titel)}</h3>
      {sicht === null ? <p style={S.text}>{tt("Wird gelesen …")}</p> : sicht.stand !== "gelesen" ? <p style={S.text} data-dossier-stand="nicht-gelesen">{tt(T.nicht_gelesen)}</p> : (
        <>
          <div style={{ display: "grid", gap: "var(--sp-3)", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 12rem), 1fr))", minWidth: 0 }}>
            {sicht.zaehler.map((z) => (
              <div key={z.key} data-dossier-zaehler={z.key} style={{ minWidth: 0 }}><p style={KLEIN}>{tt(z.label)}</p><p style={WERT}>{tt(z.wert)}</p></div>))}
          </div>
          {sicht.zeilen.length ? (
            <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "grid", minWidth: 0, borderTop: "1px solid var(--linie)" }} data-dossier-liste="">
              {sicht.zeilen.map((z) => (
                <li key={z.dossier} style={{ display: "grid", gap: "var(--sp-1)", minWidth: 0, paddingBlock: "var(--sp-2)", borderBottom: "1px solid var(--linie)" }} data-dossier-zeile="">
                  <p style={{ ...S.text, fontWeight: 700, overflowWrap: "anywhere" }}>{z.dossier}</p><p style={KLEIN}>{tt(z.text)}</p>
                </li>))}
            </ul>) : <p style={S.text}>{tt(T.keine)}</p>}
          {sicht.weitere ? <p style={KLEIN}>{tt(T.weitere(sicht.weitere))}</p> : null}
        </>)}
    </div>
  );
}

/** Props : `S` (styles du Cockpit), `lesen` (banc : la lecture), `heute` (banc : jour de Berlin), `entscheidungen` (liste réelle de l'hôte ou null). */
export function AblaeufeDossierKarte({ S = {}, lesen = lesenStandard, heute = null, entscheidungen = null }) {
  const [lesung, setLesung] = useState(undefined); const tabRunde = useTabellenRunde(/^tagesbericht_ablaeufe$/);
  useEffect(() => {
    let weg = false;
    Promise.resolve().then(() => lesen()).then((r) => { if (!weg) setLesung(r); }, () => { if (!weg) setLesung(null); });
    return () => { weg = true; };
  }, [lesen, tabRunde]);
  const jetzt = heute || berlinTag(new Date());
  return <DossierAnsicht S={S} sicht={lesung === undefined ? null : dossierSicht(lesung, { heute: jetzt, entscheidungen })} />;
}
