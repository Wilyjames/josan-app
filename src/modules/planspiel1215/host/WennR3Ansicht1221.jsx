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
//  HÔTES (21.12, autorisation du Chef, LISTE-BLOQUE-HOTES-1221) : ce fichier est inscrit dans V2_HOSTS → ansicht/zwilling/V2Zwilling.jsx.
//  Clé fix:planspiel_l5_ecrans_v2_1221 (livrée AUS, pas de ligne dans plan.js) : AUS = la vue ci-dessus à l'octet, aucun module V2
//  chargé (import() dynamique, jamais exécuté) ; AN = « Digitaler Zwilling » (§10.3, §10.7) monte V2Modi (ses clés, ses lectures).
// ============================================================
import { useEffect, useState } from "react";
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

/** HÔTES (autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221) : la clé des écrans V2 de la vue. AUS = rien chargé. */
export const ECRANS_V2_SCHALTER = "fix:planspiel_l5_ecrans_v2_1221";
export function ecransV2An(lesen = schalterAn) {
  try { return lesen(ECRANS_V2_SCHALTER) === true; } catch { return false; }
}
let ecransV2 = null, ecransV2P = null;
/** Charge V2Modi (import() dynamique : appelé seulement sous la clé AN). */
export function ecransV2Laden() {
  if (!ecransV2P) {
    ecransV2P = import("../../v2/ansicht/zwilling/V2Zwilling.jsx").then((z) => (ecransV2 = { V2Modi: z.V2Modi }));
    ecransV2P.catch(() => { ecransV2P = null; });
  }
  return ecransV2P;
}
/** Les écrans déjà chargés (null tant que rien n'est chargé — clé AUS : toujours null). */
export const ecransV2Stand = () => ecransV2;
function useEcransV2(ja) {
  const [m, setM] = useState(null);
  useEffect(() => {
    if (!ja || ecransV2) return undefined;
    let lebt = true;
    ecransV2Laden().then((x) => { if (lebt) setM(x); }, () => {});
    return () => { lebt = false; };
  }, [ja]);
  return ja ? (m || ecransV2) : null;
}
/** §10.3 / §10.7 : la clé de l'écran V2Modi (la même que V2Zwilling.jsx#v2ModiAn). */
const MODI = "concept:v2_ecran_modi_1218";

function Schalter({ teil }) {
  return (
    <ul className="pwr-schalter" aria-label="Schalter">
      {schalterStand(teil, schalterAn).map((s) => <li key={s.key} data-schalter={s.key} data-an={s.an ? "an" : "aus"}>{s.wort}: <b>{s.an ? "an" : "aus"}</b></li>)}
    </ul>
  );
}

export default function WennR3Ansicht({ innen = null, pfad = [], onZiel, onZurueck, aktionen = null }) {
  const echt = an(ECHT);
  const v2an = ecransV2An();
  const m = useEcransV2(v2an);
  const titel = (innen && innen.titel) || "Probe · Was wäre, wenn?";
  const montiert = TEILE.filter((t) => t.tab);
  const [wahl, setWahl] = useState(montiert[0].id);
  const t = montiert.find((x) => x.id === wahl) || montiert[0];
  const da = (() => { try { return ONGLET_DA[t.tab]() === true; } catch { return false; } })();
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
        <section key={x.id} className="pwr-teil" data-teil={x.id} data-teile={x.teile.join(" ")} data-blockiert="" aria-label={x.titel}>
          <h2>{x.titel}</h2>
          <p>{x.satz}</p>
          {!v2an ? <p data-nicht-gelesen="">{x.blockiert}</p>
            : !an(MODI) ? <p className="v2e-leise" data-nicht-gelesen="" data-karte={x.id}>{x.titel}: {AUS_TEXT}</p>
            : !m ? <p data-v2-laedt="" data-karte={x.id}>wird geladen …</p>
            : <div className="pwr-regler" data-modi-montiert=""><m.V2Modi /></div>}
          <Schalter teil={x} />
        </section>
      ))}
    </div>
  );
}
