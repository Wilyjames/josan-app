// ============================================================
//  PLANSPIEL · L5 P-V2-WENN-R3 (compte 3, 21.12.2026) — la VUE du lieu « Probe » dans la couche des intérieurs du Planspiel
//  (registre host/innenAnsichten.js#ZUSATZ_ANSICHTEN). Rangée dans l'hôte, hors de v2 : V2Zwilling.jsx atteint la paie (garde
//  keine-paie, cliquet) ; la lecture serveur lui vient de l'hôte (wennR31221.js#WENN_R3_PORTEN, par le modèle de l'intérieur). Elle ne dessine
//  rien de neuf : elle MONTE les écrans R3 qui existent déjà dans la Zwilling-Steuerung (host/wennR31221.js dit quand) :
//   · Szenarien (§1.2, §2.4, §8.3) : v2/ansicht/zwilling/V2Zwilling.jsx#V2Szenarien (→ szenarienEcht/SzenarienEcht.jsx sur la
//     semaine réelle, fragilité resilienz/fragilitaet.js) ;
//   · Vergleich (§1.2, §1.4, §2.4, §8.1, §8.2, §8.5) : v2/ansicht/V2Vergleich.jsx (avec mitStrategie → inverse/StrategieGF.jsx et
//     inverse/InverseEcht.jsx, EntlastungBelegt ; mitChoix → choix/Choix.jsx, rang) ;
//   · Krise (§1.4, §8.4, §8.5) : v2/ansicht/V2Krise.jsx (avec kriseEchtDazu, kriseVollDazu et fristenDazu → fristen/V2Fristen.jsx) ;
//   · Digitaler Zwilling (§10.3, §10.7) : V2Zwilling.jsx#V2Modi (Unternehmen, Karte, Organisation → zwilling/OrganisationEcht.jsx) ;
//   · Katalog (§2.5) : v2/ansicht/selbst/KatalogVergleich.jsx (lectures zwilling_katalog_lesen / zwilling_autonomie_lesen).
//  Chaque écran garde SA clé et SES lectures : clé AUS → la vue dit « ausgeschaltet » ; lecture absente → l'écran dit lui-même
//  « nicht gelesen ». Aucune donnée inventée montrée comme réelle, aucun ✓, aucune clé allumée ici.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { V2Szenarien, V2Modi } from "../../v2/ansicht/zwilling/V2Zwilling.jsx";
import { V2Vergleich } from "../../v2/ansicht/V2Vergleich.jsx";
import { V2Krise } from "../../v2/ansicht/V2Krise.jsx";
import { KatalogVergleich } from "../../v2/ansicht/selbst/KatalogVergleich.jsx";
import { TEILE, AUS_TEXT, schalterStand } from "./wennR3Modell1221.js";

const CSS = `
.ps1215 .pwr{display:flex;flex-direction:column;gap:.75rem}
.ps1215 .pwr-teil{display:flex;flex-direction:column;gap:.5rem;padding:.75rem;border:1px solid var(--ps-rand,#1D3549);border-radius:1rem;background:var(--pl-glas,rgba(7,16,24,.72))}
.ps1215 .pwr-teil h2{margin:0;font-size:var(--fs-lg,0.9375rem);font-weight:700;color:var(--tinte,#F2F7FA)}
.ps1215 .pwr-teil>p{margin:0;font-size:var(--fs-md);line-height:1.4;color:var(--tx-body,#B9CEDC)}
.ps1215 .pwr-teil [data-nicht-gelesen]{font-style:italic}
.ps1215 .pwr-schalter{display:flex;flex-wrap:wrap;gap:.25rem .75rem;margin:0;padding:0;list-style:none;font-size:var(--fs-sm);color:var(--leise,#8799AC)}
.ps1215 .pwr-schalter b{color:var(--tinte,#F2F7FA);font-weight:600}
.ps1215 .pwr-bild:empty::after{content:"Für dieses Profil ausgeschaltet.";font-style:italic;font-size:var(--fs-md);color:var(--leise,#8799AC)}
`;

// UNE porte vers la V2 : les quatre écrans ci-dessus, rien d'autre (garde zeit.test V2_HOSTS). Les clés sont LUES par leur nom
// (lib/schalterKarte.js, la même carte que les écrans) ; la porte de profil d'un écran (v2SichtbarFuerIch, Organisation) reste
// dans l'écran : clé AN mais profil fermé → l'écran ne rend rien et le cadre vide le dit (CSS :empty, « für dieses Profil aus »).
const ECHT = "concept:v2_echte_daten_1217";
const an = (k) => { try { return schalterAn(k) === true; } catch { return false; } };
/** Ce que la clé de chaque écran laisse passer (mêmes conditions que l'écran lui-même, sans sa porte de profil). */
const SICHTBAR = Object.freeze({
  szenarien: () => (an("concept:v2_szenarien_echt_1219") && an(ECHT)) || an("concept:v2_ecran_szenarien_1218"),
  vergleich: () => an("concept:v2_ecran_vergleich_1217"),
  krise: () => an("concept:v2_ecran_krise_1217"),
  modi: () => an("concept:v2_ecran_modi_1218") && (!an(ECHT) || an("concept:v2_zwilling_reel_1219")),
  kataloge: () => an("concept:v2_kataloge_vergleich_1220"),
});
const BILDSCHIRM = Object.freeze({
  szenarien: () => <V2Szenarien />,
  vergleich: () => <V2Vergleich />,
  krise: () => <V2Krise />,
  modi: () => <V2Modi />,
  kataloge: (innen) => <KatalogVergleich porten={innen && innen.porten && typeof innen.porten.katalog === "function" ? innen.porten : { katalog: null, autonomie: null }} />,   // les lectures viennent de l'hôte (wennR31221.js#WENN_R3_PORTEN) ; sans elles : « nicht gelesen »
});
const sicher = (f) => { try { return f() === true; } catch { return false; } };

export default function WennR3Ansicht({ innen = null, pfad = [], onZiel, onZurueck, aktionen = null }) {
  const echt = an(ECHT);
  const titel = (innen && innen.titel) || "Probe · Was wäre, wenn?";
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
        <p>Hier stehen die Proben des Zwillings, so wie in der Zwilling-Steuerung: Szenarien, Vergleich, Strategie, Krise, die vier Ansichten des Zwillings und der Katalog. Eine Probe schreibt nichts in den Betrieb.</p>
        <p data-datenart="">{echt ? "Daten: echte Lesungen. Wo eine Lesung fehlt, steht „nicht gelesen“ oder „nicht gemessen“." : "Daten: Übungskopie (keine echten Zahlen, so gekennzeichnet)."}</p>
        {innen && innen.objekte && typeof onZiel === "function" ? <p><button type="button" className="pli-kn" data-geste="wennr3-objekte" onClick={() => onZiel(innen.objekte)}>Alle Objekte des Orts „Probe“</button></p> : null}
      </section>
      {TEILE.map((t) => {
        const zeigt = sicher(SICHTBAR[t.id]);
        const st = schalterStand(t, schalterAn);
        return (
          <section key={t.id} className="pwr-teil" data-teil={t.id} data-teile={t.teile.join(" ")} data-zeigt={zeigt ? "ja" : "nein"} aria-label={t.titel}>
            <h2>{t.titel}</h2>
            <p>{t.satz}</p>
            <ul className="pwr-schalter" aria-label="Schalter">
              {st.map((s) => <li key={s.key} data-schalter={s.key} data-an={s.an ? "an" : "aus"}>{s.wort}: <b>{s.an ? "an" : "aus"}</b></li>)}
            </ul>
            {zeigt ? <div className="pwr-bild" data-bild={t.id}>{BILDSCHIRM[t.id](innen)}</div> : <p className="v2e-leise" data-nicht-gelesen="" data-karte={t.id}>{t.titel}: {AUS_TEXT}</p>}
          </section>
        );
      })}
    </div>
  );
}
