// ============================================================
//  V2 · ÉCRANS · fristen/V2Fristen.jsx (C2-FRISTEN-FRAGIL, 19.12.2026) — « Fristen und Fragilität » (concept 8.3, 8.4).
//  Pour chaque décision ouverte du plan choisi : « Entscheidung bis » et « Losgehen » dans DEUX champs distincts (jamais
//  fusionnés), l'Abfahrt, la marge ; puis le point le plus fragile du plan. Données : fristenBild.js (moteurs existants
//  letzterMoment, einzelpunkte, besteZuteilung, varianteRechnen) sur la copie FICTIVE du ch. 09.
//  Données réelles (concept:v2_echte_daten_1217 AN) : « nicht gelesen », jamais une fausse échéance ; avec EN PLUS
//  concept:v2_fristen_echt_1219 AN : les Fristen ouvertes de la file du Zwilling (fristenEcht.js, I150i).
//  Clavier : choix du plan par boutons aria-pressed ; téléphone : cibles ≥ 2.75rem. Pas de liste déroulante ; tailles en rem
//  (1px seulement pour un trait). Aucun montant, aucun nom, aucun motif.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../../i18n.js";
import { V2Stil, NeuMarke } from "../Teile.jsx";
import { KOPIE_SATZ } from "../tranche172.js";
import { v2EchteDatenAn } from "../../anschluss/schalter.js";
import { PLAENE } from "../kriseWelt.js";
import { fristenBild } from "./fristenBild.js";
import { fristenEchtAn, fristenEchtLesen } from "./fristenEcht.js";   /* C2-FRISTEN-STADT (I150i) : concept:v2_fristen_echt_1219 ; AUS : rien lu, « nicht gelesen » comme avant */

const CSS = `.v2f-wahl{display:flex;flex-wrap:wrap;gap:.5rem}
.v2f-wahl button{min-height:2.75rem;min-width:2.75rem;padding:0 1rem;border:1px solid var(--linie);border-radius:62.5rem;background:var(--flaeche);color:var(--tinte);font:inherit;cursor:pointer}
.v2f-wahl button[aria-pressed=true]{border-color:var(--akzent);font-weight:700;color:var(--akzent-tx)}
.v2f-wahl button:focus-visible{outline:.125rem solid var(--fokus,var(--akzent-tx));outline-offset:.125rem}
.v2f-zeit{display:grid;grid-template-columns:repeat(auto-fit,minmax(9rem,1fr));gap:.5rem;margin:.5rem 0}
.v2f-zeit>div{border:1px solid var(--linie);border-radius:.5rem;padding:.5rem .75rem}
.v2f-zeit b{display:block;font-size:var(--fs-xl)}`;

export function V2Fristen() {
  const echt = v2EchteDatenAn();
  const [planId, setPlanId] = useState("P1");
  const b = useMemo(() => (echt ? null : fristenBild(planId)), [echt, planId]);
  const e = echt && fristenEchtAn() ? fristenEchtLesen() : null;
  return (
    <section className="v2e" aria-label={tt("Fristen und Fragilität")} data-anker="v2.fristen">
      <V2Stil /><style>{CSS}</style>
      <div className="v2e-karte v2e-neu">
        <NeuMarke />
        <h2>{tt("Fristen und Fragilität")}</h2>
        {echt && e ? <FristenEcht e={e} /> : echt ? <p className="v2e-leise" data-ng=""><span className="v2e-ng">{tt("nicht gelesen")}</span> · {tt("Für echte Daten sind Fristen und Bruchpunkte noch nicht angeschlossen.")}</p> : <>
          <p className="v2e-kopie" role="note">{tt(KOPIE_SATZ)}</p>
          <p className="v2e-leise">{tt("Stand")}: {b.stand} · {tt("Entscheidung bis = letzter Moment zum Entscheiden. Losgehen = wann die Leute wirklich aufbrechen.")}</p>
          <div className="v2f-wahl" role="group" aria-label={tt("Plan")}>
            {Object.keys(PLAENE).map((id) => <button key={id} type="button" aria-pressed={planId === id} data-plan={id} onClick={() => setPlanId(id)}>{id}</button>)}
          </div>
          <p><b>{tt(b.name)}</b></p>
        </>}
      </div>
      {b ? <>
        {b.zeilen.map((z) => (
          <div key={z.id} className="v2e-karte" data-entscheidung={z.id} data-zustand={z.zustand}>
            <h3>{tt(z.titel)}</h3>
            <div className="v2f-zeit">
              <div data-feld="entscheidung-bis"><span>{tt("Entscheidung bis")}</span><b>{z.entscheidungBis.text}</b><span className="v2e-leise">{tt(z.entscheidungBis.grund)}</span></div>
              <div data-feld="losgehen"><span>{tt("Losgehen")}</span><b>{z.losgehen.text}</b>{z.losgehen.abfahrt ? <span className="v2e-leise">{tt("Abfahrt")} {z.losgehen.abfahrt}</span> : null}</div>
              <div data-feld="marge"><span>{tt("Restzeit")}</span><b>{z.margeMin == null ? <span className="v2e-ng">{tt("nicht gemessen")}</span> : tt(z.marge)}</b></div>
            </div>
            {z.gleichSatz ? <p className="v2e-leise" data-gleich="">{tt(z.gleichSatz)}</p> : null}
            <p className="v2e-leise">{tt("Vorlauf")}: {z.schritte.map((s) => `${tt(s.name)} ${s.start} (${s.dauer})`).join(" · ")} · {tt("Quelle")}: {tt(z.quelle)}</p>
          </div>
        ))}
        <div className="v2e-karte" data-anker="v2.fristen.schwach">
          <h3>{tt("Schwächster Punkt des Plans")}</h3>
          {b.schwach.top ? <p data-schwach={b.schwach.top.ressourceId}><b>{tt(b.schwach.top.satz)}</b></p> : <p>{tt(b.schwach.keinPunkt)}</p>}
          <p className="v2e-leise">{tt("Einzelne Bruchpunkte")}: {b.schwach.einzelpunkte.length ? b.schwach.einzelpunkte.join(", ") : tt("keine")}</p>
          <p className="v2e-leise">{tt(b.schwach.hinweis)}</p>
        </div>
      </> : null}
    </section>
  );
}

/** Clé concept:v2_fristen_echt_1219 AN (avec echte_daten) : les Fristen ouvertes de la file du Zwilling, sans nom ni motif. */
function FristenEcht({ e }) {
  if (!e.gelesen) return <p className="v2e-leise" data-ng="" data-v2-fristen-echt=""><span className="v2e-ng">{tt("nicht gelesen")}</span> · {tt(e.grund)}</p>;
  return (
    <div className="v2e-stapel" data-v2-fristen-echt="">
      <p className="v2e-leise">{tt("Echte Daten")} · {tt("Quelle")}: {tt("Zwilling-Fakten, offene Entscheidungen mit Frist")}</p>
      {e.zeilen.length ? e.zeilen.map((z, i) => (
        <div key={i} className="v2e-block" data-frist-echt={z.frist} data-schwere={z.schwere}>
          {z.titel ? <><b data-feld="was">{z.titel}</b><span className="v2e-leise" data-feld="wo">{z.wo ? `${z.wo} · ` : ""}{tt(z.art)} · {tt(z.quelle)} · {tt(z.schwereText)}</span></> : <><b>{tt(z.art)} · {tt(z.quelle)} · {tt(z.schwereText)}</b>{z.wo ? <span className="v2e-leise" data-feld="wo">{z.wo}</span> : null}</>}
          <div className="v2f-zeit">
            <div data-feld="entscheidung-bis"><span>{tt("Entscheidung bis")}</span><b>{z.fristText}</b><span className="v2e-leise">{tt("Frist der offenen Entscheidung")}</span></div>
            <div data-feld="losgehen"><span>{tt("Losgehen")}</span><b><span className="v2e-ng">{tt("nicht gelesen")}</span></b><span className="v2e-leise">{tt("Abfahrt und Vorlauf stehen nicht in der Quelle")}</span></div>
            <div data-feld="marge"><span>{tt("Restzeit")}</span><b>{tt(z.rest)}</b></div>
          </div>
        </div>
      )) : <p data-v2-fristen-leer="">{tt("Keine offene Entscheidung mit Frist.")}</p>}
      {e.ohneFrist ? <p className="v2e-leise">{tt("Offene Fakten ohne Frist")}: {e.ohneFrist}</p> : null}
      {e.verborgen ? <p className="v2e-leise">{tt("Geschützte Fakten werden hier nicht gezeigt")}: {e.verborgen}</p> : null}
      <p className="v2e-leise" data-anker="v2.fristen.schwach"><b>{tt("Schwächster Punkt des Plans")}</b>: <span className="v2e-ng">{tt("nicht gelesen")}</span> · {tt("Bruchpunkte sind für echte Daten noch nicht angeschlossen.")}</p>
    </div>
  );
}
