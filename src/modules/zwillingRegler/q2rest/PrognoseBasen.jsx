// ============================================================
//  V2 · PROGNOSE GEGEN IST, DEUX BASES (compte 3, 20.12.2026) — le second bloc sous « Prognose gegen Ist » (monté par Vorausblick.jsx,
//  clé concept:v2_prognose_ist_1220 AN + concept:v2_echte_daten_1217 AN ; sinon jamais monté, PrognoseIstKarte.jsx est inchangé).
//  Lecture seule : il ne lit que `v`, le résultat que la carte d'hier a déjà (aucun appel réseau, aucune écriture).
//  Jetons var(--sp-*) / var(--fs-*) ; aucun px, aucune liste déroulante.
// ============================================================
import { tt } from "../../../i18n.js";
import { Zp, ZpKarte, ZpAbschnitt, ZpLeer } from "../premium/Teile.jsx";
import { basenSicht, BASEN_TEXT as T } from "./prognoseBasen.js";

const KLEIN = { margin: 0, fontSize: "var(--fs-sm)", color: "var(--tx-muted)", overflowWrap: "anywhere" };
const LISTE = { margin: 0, padding: 0, listStyle: "none", display: "grid", minWidth: 0 };

/** La sicht sans lecture : `sicht` = basenSicht(…). */
export function BasenAnsicht({ sicht }) {
  return (
    <Zp anker="zwilling.prognose_basen">
      <ZpKarte labelledby="n3pb-t">
        <h3 id="n3pb-t" style={{ margin: 0 }}>{tt(T.titel)}</h3>
        {sicht.stand !== "gelesen" ? <ZpLeer neutral titel={tt(T.nicht_gelesen)} /> : (
          <>
            <p className="zp-satz">{tt(sicht.text)}</p>
            {sicht.arten.filter((a) => a.wochen.length).map((a) => (
              <ZpAbschnitt key={a.art} titel={tt(a.titel)} anker={`zwilling.prognose_basen.${a.art}`}>
                <ul style={LISTE} aria-label={tt(a.titel)}>
                  {a.wochen.map((w) => (
                    <li key={`${a.art}-${w.montag}`} data-kw={w.kw} style={{ display: "grid", gap: "var(--sp-1)", minWidth: 0, paddingBlock: "var(--sp-2)", borderTop: "1px solid var(--linie-weich)" }}>
                      <p style={{ margin: 0, fontWeight: 700 }}>{tt("KW")} {w.kw}</p>
                      {w.vergleiche.map((x) => <p key={x.key} style={KLEIN} data-basis={x.key} data-stand={x.stand === "verglichen" ? "verglichen" : "nicht-gelesen"}>{tt(x.text)}</p>)}
                      <p style={KLEIN}>{tt(w.text)}</p>
                    </li>))}
                </ul>
              </ZpAbschnitt>))}
          </>)}
      </ZpKarte>
    </Zp>
  );
}

/** Props : `v` (le résultat de la carte d'hier), `ausfuehrung` (hôte : la lecture de l'exécution documentée, sinon « nicht gelesen »). */
export default function PrognoseBasenKarte({ v, ausfuehrung = null }) {
  if (v === undefined) return null;   // la carte d'hier dit déjà « Wird berechnet … »
  return <BasenAnsicht sicht={basenSicht(v, { ausfuehrung })} />;
}
