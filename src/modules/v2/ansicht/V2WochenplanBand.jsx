// ============================================================
//  V2 · ÉCRANS · V2WochenplanBand.jsx — le Wochenplan (maquette #wochenplan) : sous chaque Schicht à équipe obligatoire,
//  la pastille du verdict ; au toucher, la raison en une phrase, les sources lues / non lues et le MÊME id que dans la
//  Lage. Clé concept:v2_ecran_wochenplan_1217 (AUS : rien, aucun calcul).
//  Le plan réel n'est PAS annoté : la V2 n'a encore que l'état de référence (concept 17.3, données fictives) ; la bande
//  montre donc la semaine de référence, sur COPIE, au-dessus du plan, avec le bandeau « Kopie ». Rien n'est écrit.
//  Monté par zwillingRegler/f5bAppHosts.js (relais existant de App.jsx) autour de PlanZwilling ; App.jsx intouché.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { v2WochenplanAn, v2DossierAn } from "./schalter.js";
import { dossier172 } from "./tranche172.js"; import { fallStart } from "./warum/adresse.js"; import { useWochenplanRueck } from "./warum/DossierWarum.jsx";   /* V2-MZ Lot C2 : lien ?v2fall= → la ligne du cas ouverte (concept:v2_warum_1218 ; AUS : null, comme hier) */
import { V2Stil, NeuMarke, KopieBand, VerdiktChip, VerdiktBlock } from "./Teile.jsx"; import { v2ZeitDazu } from "./zeit/V2ZeitBand.jsx";   /* C2-ECRAN-ZEIT (lot 25) : Bezugszeit, vier Daten, Prognose (concept:v2_ecran_zeit_1219 + concept:v2_zeit_genau_1219 ; AUS : l'élément tel quel) */ import { ArbeitsstandMarke } from "./ArbeitsstandMarke.jsx";   /* C2-AUDIT-04-05 : concept 5.5 (concept:v2_audit_04_05_1219 ; AUS : rien) */
import { ohneIdNullAn } from "./ohneIdNull.js"; /* K-OHNE-ID-NULL (concept:v2_ohne_id_null_1219 ; AUS : à l'octet) */ import { V2Dossier } from "./V2Dossier.jsx"; import { datenWahl } from "../anschluss/schalter.js"; import { EchtWochenplan } from "../anschluss/EchtAnsicht.jsx";   /* V2-RACCORD LOT 4 : concept:v2_echte_daten_1217 (AUS : la copie, à l'octet) */

function Inhalt() {
  const d = useMemo(() => dossier172(), []);
  const [auf, setAuf] = useState(() => fallStart(d.bedarf.map((b) => [b.id, d.verdikte[b.id] && d.verdikte[b.id].id])));
  const [dossier, setDossier] = useState(false);
  const dossierAn = v2DossierAn(); const W = useWochenplanRueck({ auf, setAuf, dossier, setDossier });   // V2-MZ Lot C : retour Dossier → Wochenplan (AUS : null)
  const v = auf ? d.verdikte[auf] : null;
  return (
    <section className="v2e" aria-label={tt("Wochenplan · Verdikte")} data-anker="v2.wochenplan.band">
      <V2Stil />
      <div className="v2e-karte v2e-neu">
        <NeuMarke />
        <div className="v2e-reihe" style={{ justifyContent: "space-between" }}>
          <div className="v2e-stapel" style={{ gap: ".25rem" }}>
            <p className="v2e-ueber">{tt("Wochenplan · Verdikt je Schicht")}</p>
            <h3>{tt("Referenzwoche KW 51")}</h3>
          </div>
          <span className="v2e-chip">14.12.–20.12.2026</span>
        </div>
        <KopieBand /><ArbeitsstandMarke stand="auto" />
        <div className="v2e-scroll">
          <table className="v2e-plan" data-tabelle="wochenplan-v2">
            <thead><tr><th scope="col">{tt("Baustelle · Schicht")}</th><th scope="col">{tt("Mo 14.12.")}</th></tr></thead>
            <tbody>{d.bedarf.map((b) => (
              <tr key={b.id} data-baustelle={b.id}>
                <th scope="row">{tt("Baustelle")} {b.id} · {tt("22–6 Uhr")}</th>
                <td>
                  {b.posten.map((p) => <span key={p.funktion} className="v2e-slot" {...(p.wer ? {} : { "data-offen": "" })}>{p.funktion} · {p.wer || tt("offen")}</span>)}
                  <VerdiktChip v={d.verdikte[b.id]} onClick={() => setAuf(auf === b.id ? null : b.id)} offen={auf === b.id} />
                </td>
              </tr>
            ))}</tbody>
          </table>
        </div>
        {v ? (
          <VerdiktBlock v={v} titel={`${tt("Baustelle")} ${v.baustelle} · ${d.tag}`}>
            {ohneIdNullAn() ? null : <p className="v2e-leise">{tt("Dieselbe Kennung wie in der Lage")}: <span className="v2e-id">{v.kurz}</span></p>}
            {dossierAn ? <div className="v2e-reihe"><button type="button" className="v2e-knopf" data-klein="" data-geste="v2-dossier" aria-expanded={dossier} {...(W ? W.start : {})} onClick={W ? W.hin : () => setDossier(!dossier)}>{tt(dossier ? "Dossier schließen" : "Im Dossier ansehen")}</button></div> : null}
          </VerdiktBlock>
        ) : <p className="v2e-leise">{ohneIdNullAn() ? tt("Tippe ein Verdikt an: Grund und Quellen.") : tt("Tippe ein Verdikt an: Grund, Quellen, und dieselbe Kennung wie in der Lage.")}</p>}
      </div>
      {dossier && dossierAn ? <V2Dossier zu={W ? W.zu : () => setDossier(false)} {...(W ? { schicht: W.schicht } : {})} /> : null}
    </section>
  );
}

export function V2WochenplanBand() {
  if (!v2WochenplanAn()) return null;
  return v2ZeitDazu(datenWahl({ fiktiv: () => <Inhalt />, echt: () => <EchtWochenplan /> }).daten);
}
