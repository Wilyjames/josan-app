// ============================================================
//  Z1 · RACCORDEMENT 7 (13.12.2026) — « LAGE ET MEIN ZWILLING DEVIENNENT UN SEUL ÉCRAN D'ACCUEIL » (concept ch. 7 et 15 ;
//  clé zwilling:raccord_7_1213 ; AUS : jamais monté, la Lage d'hier au caractère près).
//
//  Posé dans la Lage de chaque profil du bureau, sous « Mein Regelkreis » (étape 4) :
//   · le POIDS du profil dans la boucle générale : ce que SA file bloque (heures, « geschätzt » quand estimé ; sinon des
//     cas), ce que la file entière bloque, et sa part — le monde mesuré que la coque dépose (zwillingStand.js) ; non déposé :
//     « noch nicht gelesen », jamais un zéro ;
//   · la boucle du profil (ProfilRegelkreis) si la clé de l'étape 4 ne l'a pas déjà posée plus haut ;
//   · le contenu de « Mein digitaler Zwilling » (Schritte, Aufträge, Signale, Vertretung), le même composant, les mêmes
//     lectures et les mêmes gestes, chargé à la demande dans le morceau qui existe déjà (aucun morceau neuf). Les réglages
//     de la Leitung restent dans la vue « Mein digitaler Zwilling » : rien n'est retiré, l'entrée du menu reste.
//  Styles propres (préfixe zac-, jetons de l'app), clair et sombre, 390 px à 1440 px.
// ============================================================
import { Suspense, useMemo } from "react";
import { faul } from "../../../components/FaulerBildschirm.jsx"; import { mitRuhigenSignalen } from "../../tagesbericht/ruhigeSignale1223.jsx";
import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { useZwillingStand } from "../etape5/zwillingStand.js";
import ProfilRegelkreis from "../etape4/ProfilRegelkreis.jsx";
import { regelkreisAn } from "../etape4/profilRegelkreis.js";
import { meinZwillingAn } from "../../tagesbericht/schalter.js";
import { profilGewicht } from "./stimme.js"; import { usePlanUngelesen } from "../../../lib/planUngelesenHook.js"; import { nichtAllesGeladen } from "../../../lib/planUngelesen.js"; import { useWasFehlt } from "../../smart/lageEhrlich.js"; import { useLadephase } from "../../../lib/ladephase.js"; import { ersteDateiFehlt } from "../../zwillingZustand/ersteDatei1224.js";
import { useNachDerLage } from "../../../lib/nachDerLage.js"; import { premiumUeberallAn } from "../premium/schalter.js"; import GewichtPremium from "../premium/GewichtPremium.jsx"; import { std } from "../premium/zahlen.js";   // Z1 D1 (13.12)

// Même cible que la coque (App.jsx : MeinZwilling=faul(()=>import("../modules/tagesbericht/index.js")…)) : même morceau.
// Par faul() et non React.lazy nu (audit2 F2) : un morceau introuvable (hors ligne, après un déploiement) reste dans la
// barrière de cette pièce, avec le rechargement du chunk, au lieu de faire tomber toute l'application.
const MeinZwillingFaul = faul(() => import("../../tagesbericht/index.js").then((m) => ({ default: mitRuhigenSignalen(m.MeinZwilling) })));   // perf:app_tempo_1223 (AUS : l'écran seul)

const CSS = `
.zac{display:flex;flex-direction:column;gap:14px;margin:0 0 18px;min-width:0;box-sizing:border-box}
.zac-karte{display:flex;flex-direction:column;gap:14px;padding:16px 18px;border:1px solid var(--linie-weich);border-radius:16px;background:linear-gradient(125deg,color-mix(in oklab,var(--akzent) 7%,var(--flaeche)),var(--flaeche) 60%);box-shadow:0 1px 2px color-mix(in srgb,var(--tinte) 5%,transparent),0 6px 20px color-mix(in srgb,var(--tinte) 5%,transparent);color:var(--tinte);min-width:0;container-type:inline-size;container-name:zac}
.zac-kopf{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:8px 16px;min-width:0}
.zac-kopf>div{min-width:0;flex:1 1 16rem}
.zac-ueber{margin:0;font-size:var(--fs-xs);font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--akzent-tx)}
.zac-kopf h2{margin:2px 0 0;font-size:var(--fs-2xl);font-weight:700;line-height:1.3;letter-spacing:-.01em;overflow-wrap:anywhere}
.zac-kopf p{margin:4px 0 0;font-size:var(--fs-md);line-height:1.5;color:var(--tx-body);overflow-wrap:anywhere}
.zac-glied{display:inline-flex;align-items:center;flex:none;max-width:100%;padding:3px 10px;border-radius:999px;background:var(--akzent-weich);color:var(--akzent-tx);font-size:var(--fs-sm);font-weight:650;overflow-wrap:anywhere}
.zac-zahlen{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:0;padding:0;list-style:none}
@container zac (max-width:560px){.zac-zahlen{grid-template-columns:minmax(0,1fr)}}
.zac-zahl{display:flex;flex-direction:column;gap:2px;padding:12px 14px;border:1px solid var(--linie-weich);border-radius:12px;background:var(--flaeche);min-width:0}
.zac-zahl span{font-size:var(--fs-sm);font-weight:600;color:var(--tx-muted);overflow-wrap:anywhere}
.zac-zahl b{font-size:var(--fs-3xl);font-weight:700;line-height:1.15;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.zac-zahl small{font-size:var(--fs-xs);color:var(--tx-muted);overflow-wrap:anywhere}
.zac-zahl[data-ton=akzent] b{color:var(--akzent-tx)}
.zac-balken{position:relative;height:10px;border-radius:999px;background:var(--grund);overflow:hidden}
.zac-balken i{position:absolute;inset:0 auto 0 0;border-radius:999px;background:linear-gradient(90deg,var(--akzent),color-mix(in oklab,var(--akzent) 70%,var(--tinte)))}
.zac-fuss{margin:0;font-size:var(--fs-sm);line-height:1.45;color:var(--tx-muted);overflow-wrap:anywhere}
.zac-leer{margin:0;padding:10px 12px;border-radius:10px;background:var(--grund);font-size:var(--fs-md);color:var(--tx-body)}
.zac-mz{min-width:0}
.zac-mz .tb-modul[data-design]{max-width:none;margin:0;width:auto}
@media(max-width:640px){.zac-karte{padding:14px}.zac-kopf h2{font-size:var(--fs-xl)}.zac-zahl b{font-size:var(--fs-2xl)}}
`;
const h = (x) => std(x);   // PORTE-3 13.12 : durées en « Std. »
const last = (l) => (l.stunden != null ? `${l.geschaetzt ? "≈ " : ""}${h(l.stunden)}` : `${l.faelle} ${tt(l.faelle === 1 ? "Fall" : "Fälle")}`);

/** Le poids du profil dans la boucle générale. `g` : profilGewicht(...). */
export function GewichtKarte({ drole = "", g = null }) {
  if (premiumUeberallAn()) return <GewichtPremium drole={drole} g={g} />;   // Z1 D1 : zwilling:premium_ueberall_1213 — AUS : la suite, d'hier
  const x = g || { gelesen: false, glied: "" };
  return (
    <section className="zac-karte" data-anker="zwilling.accueil.gewicht" aria-labelledby="zac-titel">
      <header className="zac-kopf">
        <div>
          <p className="zac-ueber">{tt("Mein Zwilling")} · {tt(DROLE_LABEL[drole] || drole)}</p>
          <h2 id="zac-titel">{tt("Dein Gewicht in der Gesamtschleife")}</h2>
          <p>{tt("Was an deinem Glied hängt, gemessen an allem, was in der Kette der Stunde gerade blockiert ist.")}</p>
        </div>
        {x.glied ? <span className="zac-glied">{tt(x.glied)}</span> : null}
      </header>
      {!x.gelesen ? <p className="zac-leer" role="status">{tt("Die Gesamtschleife ist noch nicht gelesen — sobald die Liste da ist, steht hier dein Anteil.")}</p> : (
        <>
          <ul className="zac-zahlen">
            <li className="zac-zahl" data-anker="zwilling.accueil.mein"><span>{tt("Bei dir")}</span><b>{x.mein.faelle ? last(x.mein) : h(0)}</b><small>{x.mein.faelle} {tt(x.mein.faelle === 1 ? "offener Punkt" : "offene Punkte")}</small></li>
            <li className="zac-zahl" data-anker="zwilling.accueil.gesamt"><span>{tt("Gesamtschleife")}</span><b>{x.gesamt.faelle ? last(x.gesamt) : h(0)}</b><small>{x.gesamt.faelle} {tt(x.gesamt.faelle === 1 ? "offener Punkt" : "offene Punkte")}</small></li>
            <li className="zac-zahl" data-ton="akzent" data-anker="zwilling.accueil.anteil"><span>{tt("Dein Anteil")}</span>
              <b>{x.anteil != null ? `${x.anteil} %` : x.anteilFaelle != null ? `${x.anteilFaelle} %` : "—"}</b>
              <small>{x.anteil != null ? tt("der blockierten Stunden") : x.anteilFaelle != null ? tt("der offenen Punkte") : tt("nichts blockiert")}</small></li>
          </ul>
          {(x.anteil ?? x.anteilFaelle) != null ? <div className="zac-balken" role="img" aria-label={`${tt("Dein Anteil")}: ${x.anteil ?? x.anteilFaelle} %`}><i style={{ width: `${x.anteil ?? x.anteilFaelle}%` }} /></div> : null}
          {x.mein.geschaetzt || x.gesamt.geschaetzt ? <p className="zac-fuss">{tt("„≈“ geschätzt: eine Schicht zählt als 8 Std., solange keine gemessenen Stunden vorliegen. Jeder Punkt zählt einmal.")}</p> : null}
        </>
      )}
    </section>
  );
}

/**
 * @param {{ drole: string, kompass?: object, onGehZu?: Function, welt?: object, MeinZwillingKomponente?: Function, mitMeinZwilling?: boolean }} p
 * `welt`, `MeinZwillingKomponente`, `mitMeinZwilling` : bancs et scènes ; sinon le monde déposé, le composant à la demande
 * et la clé de « Mein digitaler Zwilling ».
 */
export default function ZwillingAccueil({ drole = "", kompass = null, onGehZu = null, welt = undefined, MeinZwillingKomponente = null, mitMeinZwilling = undefined } = {}) {
  const stand = useZwillingStand();
  const w = welt !== undefined ? welt : (stand && stand.welt) || null;
  usePlanUngelesen(); const luecke = nichtAllesGeladen(), roh = useMemo(() => profilGewicht({ profil: drole, welt: w, meine: kompass && kompass.gelesen === true ? kompass.aufgaben : null }), [drole, w, luecke, kompass]), fehlt = useWasFehlt(), laedt = useLadephase(), g = fehlt && roh && roh.gelesen && (laedt || ersteDateiFehlt() || !roh.gesamt.faelle) ? { gelesen: false, glied: roh.glied, laedt: fehlt === "unterwegs" } : roh;   // Z1 25.12 : eine eigene Messung, die noch unterwegs ist (in Produktion fast immer), nahm der Karte ihre gelesenen Fälle für immer weg ; ohne Fälle bleibt « nichts » eine Lücke, während des Ladens auch ; relu quand une lecture tombe ou revient
  const mz = mitMeinZwilling === undefined ? meinZwillingAn() : !!mitMeinZwilling;
  const MZ = MeinZwillingKomponente || MeinZwillingFaul, dran = useNachDerLage(MeinZwillingFaul.vorladen, !MeinZwillingKomponente);   // A5 26.12 : sein Code nach den Zahlen der Lage, bis dahin « Wird geladen … »
  return (
    <div className="zac" data-anker="zwilling.accueil" data-profil={drole}>
      <style>{CSS}</style>
      <GewichtKarte drole={drole} g={g} />
      {!regelkreisAn() ? <ProfilRegelkreis drole={drole} kompass={kompass} onGehZu={onGehZu} /> : null}
      {mz ? (
        <div className="zac-mz" data-anker="zwilling.accueil.mein-zwilling">
          <Suspense fallback={<p className="zac-leer" role="status">{tt("Wird geladen …")}</p>}>{dran ? <MZ eingebettet /> : <p className="zac-leer" role="status">{tt("Wird geladen …")}</p>}</Suspense>
        </div>
      ) : null}
    </div>
  );
}
