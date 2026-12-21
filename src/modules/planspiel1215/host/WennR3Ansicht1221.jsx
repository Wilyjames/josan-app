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
import { v2EchteDatenAn } from "../../v2/anschluss/schalter.js";
import { kopieGesperrt } from "../../v2/anschluss/OhneKopie.jsx";
import { v2SichtbarFuerIch, V2_ECRAN_KRISE, V2_ECRAN_VERGLEICH } from "../../v2/ansicht/schalter.js";
import { v2SzenarienAn, v2ModiAn, v2ZwillingReelAn } from "../../v2/ansicht/zwilling/schalter.js";
import { v2SzenarienEchtAn } from "../../v2/ansicht/szenarienEcht/schalter.js";
import { katalogeVergleichAn } from "../../v2/ansicht/selbst/katalogVergleichSchalter.js";
import { TEILE, AUS_TEXT, schalterStand } from "./wennR3Modell1221.js";

const CSS = `
.ps1215 .pwr{display:flex;flex-direction:column;gap:.75rem}
.ps1215 .pwr-teil{display:flex;flex-direction:column;gap:.5rem;padding:.75rem;border:1px solid var(--ps-rand,#1D3549);border-radius:1rem;background:var(--pl-glas,rgba(7,16,24,.72))}
.ps1215 .pwr-teil h2{margin:0;font-size:var(--fs-lg,0.9375rem);font-weight:700;color:var(--tinte,#F2F7FA)}
.ps1215 .pwr-teil>p{margin:0;font-size:var(--fs-md);line-height:1.4;color:var(--tx-body,#B9CEDC)}
.ps1215 .pwr-teil [data-nicht-gelesen]{font-style:italic}
.ps1215 .pwr-schalter{display:flex;flex-wrap:wrap;gap:.25rem .75rem;margin:0;padding:0;list-style:none;font-size:var(--fs-sm);color:var(--leise,#8799AC)}
.ps1215 .pwr-schalter b{color:var(--tinte,#F2F7FA);font-weight:600}
`;

/** Ce que chaque écran monté rend : true = l'écran s'affiche (sa clé et sa porte de profil le laissent passer). */
const SICHTBAR = Object.freeze({
  szenarien: () => v2SzenarienEchtAn() || v2SzenarienAn(),
  vergleich: () => v2SichtbarFuerIch(V2_ECRAN_VERGLEICH) === true,
  krise: () => v2SichtbarFuerIch(V2_ECRAN_KRISE) === true,
  modi: () => v2ModiAn() && (!kopieGesperrt() || v2ZwillingReelAn()),
  kataloge: () => katalogeVergleichAn(),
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
  const echt = sicher(() => v2EchteDatenAn());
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
            {zeigt ? BILDSCHIRM[t.id](innen) : <p className="v2e-leise" data-nicht-gelesen="" data-karte={t.id}>{t.titel}: {AUS_TEXT}</p>}
          </section>
        );
      })}
    </div>
  );
}
