// ============================================================
//  PLANSPIEL · L5 P-V2-WENN-R3 (compte 3, 21.12.2026 ; reprise ordre n°146) — la VUE du lieu « Probe » dans la couche des
//  intérieurs du Planspiel (registre host/innenAnsichten.js#ZUSATZ_ANSICHTEN). Elle ne dessine rien de neuf et n'importe RIEN de
//  la V2 : elle MONTE la Zwilling-Steuerung elle-même, zwillingRegler/etape7/ReglerSeite.jsx#ReglerPanel (NON modifié ; hôte V2
//  déjà inscrit, avec ses cibles V2Zwilling, V2Krise, V2Vergleich, V2Selbst), ouverte sur l'onglet de la partie choisie :
//   · « Szenarien und Krise » → onglet Szenarien (§1.2, §1.4, §2.4, §8.3, §8.4, §8.5) : V2Szenarien / SzenarienEcht, V2Krise avec
//     Krise réelle, Krise 16:40 et Fristen (fristenDazu, concept:v2_fristen_fragil_1219, liste « restent OFF ») ;
//   · « Vergleich, Strategie und Abwägung » → onglet Vergleich (§1.2, §1.4, §2.4, §8.1, §8.2, §8.5) : V2Vergleich avec Strategie
//     (Inverse, InverseEcht, EntlastungBelegt) et Choix / Rang ; l'onglet n'existe que sous zwilling:leitstand_voll_1213 ;
//   · « Katalog und Selbstständigkeit » → onglet Selbstständigkeit (§2.5) : V2Selbst avec KatalogVergleich ;
//   · « Digitaler Zwilling » (§10.3, §10.7) : BLOQUÉ — V2Modi n'a pour hôte inscrit que la page Tagesberichte Team ; la vue le dit.
//  Une seule Zwilling-Steuerung montée à la fois (une lecture). Chaque écran garde SES clés, SES lectures, SES gestes et SES
//  droits, comme dans la Zwilling-Steuerung. La vue montre l'état LU des clés (« an » / « aus ») ; aucune clé n'est allumée ici,
//  aucun ✓, aucune donnée inventée montrée comme réelle.
//  K-PS-HOTES L5 (21.12, accord du Chef : hôte inscrit dans V2_HOSTS) : clé fix:l5_ecrans_v2_1221, livrée AUS.
//   AUS : le rendu ci-dessous, identique à l'octet ; aucun import() exécuté, rien de la V2 chargé.
//   AN : « Digitaler Zwilling » (§10.3, §10.7) monte V2Zwilling.jsx#V2Modi (import() à la demande, version d6c7454de5),
//   seulement si sa clé le laisse passer (mêmes conditions que l'écran) ; sinon « nicht gelesen · Lesung aus ».
//   §8.4 : clé de la liste « restent OFF », pas un hôte — rien d'allumé ici.
// ============================================================
import React, { Suspense, useState } from "react";
import { schalterAn } from "../../../lib/schalterKarte.js";
import { ReglerPanel } from "../../zwillingRegler/etape7/ReglerSeite.jsx";
import { TEILE, AUS_TEXT, schalterStand } from "./wennR3Modell1221.js";

const CSS = `
.ps1215 .pwr{display:flex;flex-direction:column;gap:.75rem}
.ps1215 .pwr-teil{display:flex;flex-direction:column;gap:.5rem;padding:.75rem;border:1px solid var(--ps-rand,#1D3549);border-radius:1rem;background:var(--pl-glas,rgba(7,16,24,.72))}
.ps1215 .pwr-teil h2{margin:0;font-size:var(--fs-lg,0.9375rem);font-weight:700;color:var(--tinte,#F2F7FA)}
.ps1215 .pwr-teil>p{margin:0;font-size:var(--fs-md);line-height:1.4;color:var(--tx-body,#B9CEDC)}
.ps1215 .pwr-teil [data-nicht-gelesen]{font-style:italic}
.ps1215 .pwr-wahl{display:flex;flex-wrap:wrap;gap:.5rem}
.ps1215 .pwr-wahl button{min-height:2.75rem;padding:0 1rem;border:1px solid var(--ps-rand,#1D3549);border-radius:62.5rem;background:transparent;color:var(--tinte,#F2F7FA);font:inherit;font-size:var(--fs-md);cursor:pointer}
.ps1215 .pwr-wahl button[aria-pressed=true]{border-color:var(--akzent,#5BC0EB);font-weight:700}
.ps1215 .pwr-wahl button:focus-visible{outline:.125rem solid var(--akzent,#5BC0EB);outline-offset:.125rem}
.ps1215 .pwr-schalter{display:flex;flex-wrap:wrap;gap:.25rem .75rem;margin:0;padding:0;list-style:none;font-size:var(--fs-sm);color:var(--leise,#8799AC)}
.ps1215 .pwr-schalter b{color:var(--tinte,#F2F7FA);font-weight:600}
.ps1215 .pwr-regler{min-width:0}
`;

const an = (k) => { try { return schalterAn(k) === true; } catch { return false; } };
const ECHT = "concept:v2_echte_daten_1217";
/** L'onglet monté s'affiche-t-il ? (l'onglet Vergleich n'existe que sous zwilling:leitstand_voll_1213, comme dans ReglerPanel) */
const ONGLET_DA = Object.freeze({ szenarien: () => true, vergleich: () => an("zwilling:leitstand_voll_1213"), autonomie: () => true });

/** K-PS-HOTES L5 : la clé de l'écran V2 réel (exactement « an » ; illisible = AUS). */
export const ECRANS_V2_SCHALTER = "fix:l5_ecrans_v2_1221";
export function ecransV2An(lies = schalterAn) {
  try { return lies(ECRANS_V2_SCHALTER) === true; } catch { return false; }
}
/** Ce que la clé de V2Modi laisse passer (mêmes conditions que l'écran, sans sa porte de profil ; source d6c7454de5). */
export const modiSichtbar = () => an("concept:v2_ecran_modi_1218") && (!an(ECHT) || an("concept:v2_zwilling_reel_1219"));
let laden = null;
export function ecransV2Laden() {
  if (!laden) {
    laden = import("../../v2/ansicht/zwilling/V2Zwilling.jsx").then((z) => ({ V2Modi: z.V2Modi }));
    laden.catch(() => { laden = null; });
  }
  return laden;
}
const ModiEcht = React.lazy(() => ecransV2Laden().then((m) => ({ default: function Modi() { return <m.V2Modi />; } })));

function Schalter({ teil }) {
  return (
    <ul className="pwr-schalter" aria-label="Schalter">
      {schalterStand(teil, schalterAn).map((s) => <li key={s.key} data-schalter={s.key} data-an={s.an ? "an" : "aus"}>{s.wort}: <b>{s.an ? "an" : "aus"}</b></li>)}
    </ul>
  );
}

export default function WennR3Ansicht({ innen = null, pfad = [], onZiel, onZurueck, aktionen = null }) {
  const echt = an(ECHT);
  const titel = (innen && innen.titel) || "Probe · Was wäre, wenn?";
  const montiert = TEILE.filter((t) => t.tab);
  const [wahl, setWahl] = useState(montiert[0].id);
  const t = montiert.find((x) => x.id === wahl) || montiert[0];
  const da = (() => { try { return ONGLET_DA[t.tab]() === true; } catch { return false; } })();
  const echtAn = ecransV2An();
  return (
    <div className="pwr" data-planspiel-wenn-r3="" data-daten={echt ? "echt" : "kopie"}>
      <style>{CSS}</style>
      <nav className="pli-kopf" aria-label="Pfad">
        <button type="button" className="pli-kn" onClick={onZurueck}><span aria-hidden="true">←</span> Zurück</button>
        <ol className="pli-pfad">
          {(pfad.length ? pfad : [{ titel }]).map((p, i, a) => (
            <li key={`${i}${p.titel}`}>{i === a.length - 1 ? <span aria-current="page">{p.titel}</span>
              : p.ziel && typeof onZiel === "function" ? <button type="button" onClick={() => onZiel(p.ziel)}>{p.titel}</button> : <span>{p.titel}</span>}</li>
          ))}
        </ol>
        {aktionen}
      </nav>
      <section className="pwr-teil" data-teil="einleitung">
        <h2>Was wäre, wenn? · vorher ausprobieren</h2>
        <p>Hier steht die Zwilling-Steuerung selbst, mit ihren Proben: Szenarien und Krise, Vergleich und Strategie, Katalog und Selbstständigkeit. Eine Probe schreibt nichts in den Betrieb; was die Steuerung sonst einstellen lässt, gilt hier wie dort.</p>
        <p data-datenart="">{echt ? "Daten: echte Lesungen. Wo eine Lesung fehlt, steht „nicht gelesen“ oder „nicht gemessen“." : "Daten: Übungskopie (keine echten Zahlen, so gekennzeichnet)."}</p>
        <div className="pwr-wahl" role="group" aria-label="Was willst du ausprobieren?">
          {montiert.map((x) => <button key={x.id} type="button" aria-pressed={x.id === t.id} data-wahl={x.id} onClick={() => setWahl(x.id)}>{x.titel}</button>)}
        </div>
        {innen && innen.objekte && typeof onZiel === "function" ? <p><button type="button" className="pli-kn" data-geste="wennr3-objekte" onClick={() => onZiel(innen.objekte)}>Alle Objekte des Orts „Probe“</button></p> : null}
      </section>
      <section className="pwr-teil" data-teil={t.id} data-teile={t.teile.join(" ")} data-zeigt={da ? "ja" : "nein"} aria-label={t.titel}>
        <h2>{t.titel}</h2>
        <p>{t.satz}</p>
        <Schalter teil={t} />
        {da ? <div className="pwr-regler" data-regler-tab={t.tab}><ReglerPanel key={t.tab} seite tabStart={t.tab} /></div>
          : <p className="v2e-leise" data-nicht-gelesen="" data-karte={t.id}>{t.titel}: {AUS_TEXT}</p>}
      </section>
      {TEILE.filter((x) => !x.tab).map((x) => (
        <section key={x.id} className="pwr-teil" data-teil={x.id} data-teile={x.teile.join(" ")} {...(x.id === "modi" && echtAn ? { "data-v2echt-teil": "" } : { "data-blockiert": "" })} aria-label={x.titel}>
          <h2>{x.titel}</h2>
          <p>{x.satz}</p>
          {x.id === "modi" && echtAn
            ? (modiSichtbar() ? <div className="pwr-bild" data-v2echt="modi"><Suspense fallback={null}><ModiEcht /></Suspense></div> : <p className="v2e-leise" data-nicht-gelesen="" data-karte={x.id}>{x.titel}: {AUS_TEXT}</p>)
            : <p data-nicht-gelesen="">{x.blockiert}</p>}
          <Schalter teil={x} />
        </section>
      ))}
    </div>
  );
}
