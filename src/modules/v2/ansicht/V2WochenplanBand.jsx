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
import { dossier172 } from "./tranche172.js";
import { V2Stil, NeuMarke, KopieBand, VerdiktChip, VerdiktBlock } from "./Teile.jsx";
import { V2Dossier } from "./V2Dossier.jsx"; import { v2WarumAn } from "./warum/schalter.js"; import { linkLesen, rueckMerken, rueckLesen } from "./warum/link.js";   /* LOT C (concept:v2_ecran_warum_1218 ; AUS : rien) */ import { datenWahl } from "../anschluss/schalter.js"; import { EchtWochenplan } from "../anschluss/EchtAnsicht.jsx";   /* V2-RACCORD LOT 4 : concept:v2_echte_daten_1217 (AUS : la copie, à l'octet) */

const sitzung = () => { try { return window.sessionStorage; } catch { return null; } };
// LOT C : le lien profond (« ?v2dossier=1&… ») rouvre le dossier sur la Schicht ; clé warum AUS : jamais lu
const linkStart = () => { try { return v2WarumAn() && v2DossierAn() && typeof window !== "undefined" ? linkLesen(window.location.search) : null; } catch { return null; } };

function Inhalt() {
  const d = useMemo(() => dossier172(), []);
  const [link, setLink] = useState(linkStart);
  const [auf, setAuf] = useState(link ? link.baustelle : null);
  const [dossier, setDossier] = useState(!!link);
  const dossierAn = v2DossierAn();
  const warum = v2WarumAn();
  // LOT C : en partant vers le dossier, la sélection et la position de lecture ; au retour, les mêmes
  const hin = () => { if (warum && !dossier) rueckMerken(sitzung(), { von: "wochenplan", auswahl: auf, scrollY: typeof window !== "undefined" ? window.scrollY : 0 }); setDossier(!dossier); };
  const zurueck = () => {
    setDossier(false); setLink(null);
    if (!warum) return;
    const r = rueckLesen(sitzung());
    if (!r) return;
    if (r.auswahl) setAuf(r.auswahl);
    setTimeout(() => { try { window.scrollTo(0, r.scrollY || 0); const el = document.querySelector(`[data-anker="v2.wochenplan.band"] tr[data-baustelle="${r.auswahl}"] .v2e-vd`); if (el) el.focus({ preventScroll: true }); } catch { /* sans fenêtre */ } }, 0);
  };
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
        <KopieBand />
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
            <p className="v2e-leise">{tt("Dieselbe Kennung wie in der Lage")}: <span className="v2e-id">{v.kurz}</span></p>
            {dossierAn ? <div className="v2e-reihe"><button type="button" className="v2e-knopf" data-klein="" data-geste="v2-dossier" aria-expanded={dossier} onClick={warum ? hin : () => setDossier(!dossier)}>{tt(dossier ? "Dossier schließen" : "Im Dossier ansehen")}</button></div> : null}
          </VerdiktBlock>
        ) : <p className="v2e-leise">{tt("Tippe ein Verdikt an: Grund, Quellen, und dieselbe Kennung wie in der Lage.")}</p>}
      </div>
      {dossier && dossierAn ? (warum ? <V2Dossier zu={zurueck} link={link} schicht={auf} zurueckText="Zurück zum Wochenplan" /> : <V2Dossier zu={() => setDossier(false)} />) : null}
    </section>
  );
}

export function V2WochenplanBand() {
  if (!v2WochenplanAn()) return null;
  return datenWahl({ fiktiv: () => <Inhalt />, echt: () => <EchtWochenplan /> }).daten;
}
