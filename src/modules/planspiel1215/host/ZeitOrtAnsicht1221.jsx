// ============================================================
//  PLANSPIEL · L3 P-V2-ZEIT-ORT (compte 3, 21.12.2026) — la VUE du lieu « Zeit » dans la couche des intérieurs (host/zeitOrt1221.js dit quand).
//   · §2.3 : les deux libellés §10.2 et ce que chacun mesure (textes du moteur V2, par zeitOrt1221.gen.json) — aucun chiffre lu ;
//   · §16.8 : le tableau unique ZEILEN_168 et, clé fix:v2_neubewerten_einheit_1220 AN, la décision que le moteur en tire ;
//   · §13.2 / §13.4 / §13.5 / §13.6 : BLOQUÉ — les écrans V2 (ansicht/zeit/V2ZeitBand.jsx, prognose134/dazu.js,
//     zeitluecken1220/dazu.js) n'ont aucun hôte inscrit au registre exact V2_HOSTS (zeit.test.js), gelé (n°146) : la vue le dit
//     (« nicht verfügbar »), jamais un chiffre.
//  V2_HOSTS / R33 : ce fichier n'importe pas la V2.
//  HÔTES (21.12, autorisation du Chef, LISTE-BLOQUE-HOTES-1221) : ce fichier est inscrit dans V2_HOSTS avec ses cibles exactes.
//  Clé fix:planspiel_l3_ecrans_v2_1221 (livrée AUS, pas de ligne dans plan.js) : AUS = la vue ci-dessus à l'octet, aucun module V2
//  chargé (import() dynamique, jamais exécuté) ; AN = §13.2/§13.4/§13.5 V2ZeitBand#ZeitAnsicht + prognoseEchtDazu, vierDatenDazu,
//  wissenAmDazu ; §13.6 folgewocheDazu, varianteDazu (une carte dont la lecture est AUS : « nicht gelesen · Lesung aus »).
// ============================================================
import { useEffect, useState } from "react";
import { schalterAn } from "../../../lib/schalterKarte.js";
import { teil23Modell, teil168Modell, neubewertenEinheitAn, AUS_TEXT, NICHT_VERFUEGBAR } from "./zeitOrtModell1221.js";

const CSS = `
.ps1215 .pzo{display:flex;flex-direction:column;gap:.75rem}
.ps1215 .pzo-teil{display:flex;flex-direction:column;gap:.5rem;padding:.75rem;border:1px solid var(--ps-rand,#1D3549);border-radius:1rem;background:var(--pl-glas,rgba(7,16,24,.72))}
.ps1215 .pzo-teil h2{margin:0;font-size:var(--fs-lg,0.9375rem);font-weight:700;color:var(--tinte,#F2F7FA)}
.ps1215 .pzo-teil p{margin:0;font-size:var(--fs-md);line-height:1.4;color:var(--tx-body,#B9CEDC)}
.ps1215 .pzo-teil [data-nicht-gelesen],.ps1215 .pzo-teil [data-nicht-verfuegbar]{font-style:italic}
.ps1215 .pzo-zeilen{display:flex;flex-direction:column;gap:.5rem;margin:0;padding:0;list-style:none}
.ps1215 .pzo-zeilen li{padding:.5rem .625rem;border:1px solid var(--ps-rand,#1D3549);border-radius:.75rem}
.ps1215 .pzo-zeilen b{color:var(--tinte,#F2F7FA)}
`;

const Gesperrt = ({ titel, teil }) => <p data-nicht-verfuegbar="" data-karte={teil}>{titel}: {NICHT_VERFUEGBAR}</p>;
const Karte = ({ el, titel, teil }) => (el != null && el !== false ? el : <p className="v2e-leise" data-nicht-gelesen="" data-karte={teil}>{titel}: {AUS_TEXT}</p>);
const Laedt = ({ teil }) => <p data-v2-laedt="" data-karte={teil}>wird geladen …</p>;

/** HÔTES (autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221) : la clé des écrans V2 de la vue. AUS = rien chargé. */
export const ECRANS_V2_SCHALTER = "fix:planspiel_l3_ecrans_v2_1221";
export function ecransV2An(an = schalterAn) {
  try { return an(ECRANS_V2_SCHALTER) === true; } catch { return false; }
}
let ecransV2 = null, ecransV2P = null;
/** Charge les écrans V2 (import() dynamique : appelé seulement sous la clé AN). */
export function ecransV2Laden() {
  if (!ecransV2P) {
    ecransV2P = Promise.all([
      import("../../v2/ansicht/zeit/V2ZeitBand.jsx"), import("../../v2/anschluss/schalter.js"), import("../../v2/ansicht/prognose134/dazu.js"),
      import("../../v2/ansicht/zeitluecken1220/dazu.js"), import("../../v2/ansicht/zeit/kopie.js"),
    ]).then(([z, s, p, l, k]) => (ecransV2 = { ZeitAnsicht: z.ZeitAnsicht, v2EchteDatenAn: s.v2EchteDatenAn, prognoseEchtDazu: p.prognoseEchtDazu,
      wissenAmDazu: l.wissenAmDazu, folgewocheDazu: l.folgewocheDazu, varianteDazu: l.varianteDazu, vierDatenDazu: l.vierDatenDazu, ZEIT_KOPIE_JETZT: k.ZEIT_KOPIE_JETZT }));
    ecransV2P.catch(() => { ecransV2P = null; });
  }
  return ecransV2P;
}
/** Les écrans déjà chargés (null tant que rien n'est chargé — clé AUS : toujours null). */
export const ecransV2Stand = () => ecransV2;
function useEcransV2(an) {
  const [m, setM] = useState(null);
  useEffect(() => {
    if (!an || ecransV2) return undefined;
    let lebt = true;
    ecransV2Laden().then((x) => { if (lebt) setM(x); }, () => {});
    return () => { lebt = false; };
  }, [an]);
  return an ? (m || ecransV2) : null;
}
/** La minute « jetzt » de l'écran Zeit, comme v2ZeitDazu : données réelles → l'horloge (60000 ms = kern/zeit.js MS_JE_MINUTE) ;
 *  sinon la minute de la copie de référence. */
const zeitJetzt = (m, echt) => (echt ? Math.floor(Date.now() / 60000) : m.ZEIT_KOPIE_JETZT);

function Teil13({ m }) {
  const echt = (() => { try { return m.v2EchteDatenAn() === true; } catch { return false; } })();
  const [jetzt] = useState(() => zeitJetzt(m, echt));
  return (
    <>
      <m.ZeitAnsicht jetzt={jetzt} kopie={!echt} schnitt />
      <Karte el={m.prognoseEchtDazu()} titel="Prognose gegen Ist (echte Daten)" teil="13.4" />
      <Karte el={m.vierDatenDazu()} titel="Vier Daten je Fakt (echte Daten)" teil="13.2" />
      <Karte el={m.wissenAmDazu()} titel="Damals gewusst, heute bekannt" teil="13.2-wissen" />
    </>
  );
}

export default function ZeitOrtAnsicht({ innen = null, pfad = [], onZiel, onZurueck, aktionen = null }) {
  const v2an = ecransV2An();
  const m = useEcransV2(v2an);
  const t23 = teil23Modell();
  const einheit = neubewertenEinheitAn();
  const t168 = teil168Modell({ einheit });
  const titel = (innen && innen.titel) || "Zeit";
  return (
    <div className="pzo" data-planspiel-zeit-ort="">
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
      <section className="pzo-teil" data-teil="einleitung">
        <h2>Zeit im Zwilling</h2>
        <p>Was der Zwilling wann wusste, was er vorhersagt, wie gut seine Vorhersagen waren und wann er neu rechnen muss.</p>
        {innen && innen.objekte && typeof onZiel === "function" ? <p><button type="button" className="pli-kn" data-geste="zeitort-objekte" onClick={() => onZiel(innen.objekte)}>Alle Objekte des Orts „Zeit“</button></p> : null}
      </section>

      <section className="pzo-teil" data-teil="2.3" aria-label="Fehlende Personentage und offene Stellen">
        <h2>Fehlende Personentage und offene Stellen</h2>
        <p>Zwei Zahlen, die zusammen stehen: wie viele Personentage rechnerisch fehlen, und wie viele offene Stellen geprüft und machbar sind.</p>
        {t23.zeilen.map((z) => (
          <div key={z.key} data-zeile23={z.key}>
            <p data-libell={z.key} data-ton={z.libell.ton}><b>{z.libell.satz}</b></p>
            <p>Misst: {z.misst}</p>
            <p>Fehlt noch: {z.fehlt}</p>
          </div>
        ))}
        <p data-erklaerung23="">{t23.erklaerung}</p>
      </section>

      <section className="pzo-teil" data-teil="13.2-13.4-13.5" aria-label="Bezugszeit, vier Daten, Prognose">
        <h2>Bezugszeit, vier Daten je Fakt, Prognose gegen Ist</h2>
        <p>Jeder Fakt zeigt vier Daten: Wirkung, Meldung, Eingang bei Josan, letzte Prüfung. Jede Vorhersage wird an ihrem Stichtag mit dem Ist verglichen.</p>
        {!v2an ? <>
        <Gesperrt titel="Bezugszeit, Prognose gegen Ist, Prognosefehler je Horizont" teil="13.4" />
        <Gesperrt titel="Vier Daten je Fakt" teil="13.2" />
        <Gesperrt titel="Damals gewusst, heute bekannt" teil="13.2-wissen" />
        </> : !m ? <Laedt teil="13.2-13.4-13.5" /> : <Teil13 m={m} />}
      </section>

      <section className="pzo-teil" data-teil="13.6" aria-label="Folgewoche und Variante">
        <h2>Folgewoche: ursprüngliche und neu berechnete Variante</h2>
        <p>Ist die nächste Woche gelesen? Nach einer neuen Version des Wochenplans bleibt die ursprüngliche Variante erhalten; die neu berechnete steht daneben, mit den betroffenen Posten.</p>
        {!v2an ? <>
        <Gesperrt titel="Folgewoche · Lesung und Variante" teil="13.6-folgewoche" />
        <Gesperrt titel="Variante · ursprünglich und neu berechnet" teil="13.6-variante" />
        </> : !m ? <Laedt teil="13.6" /> : <>
        <Karte el={m.folgewocheDazu()} titel="Folgewoche · Lesung und Variante" teil="13.6-folgewoche" />
        <Karte el={m.varianteDazu()} titel="Variante · ursprünglich und neu berechnet" teil="13.6-variante" />
        </>}
      </section>

      <section className="pzo-teil" data-teil="16.8" aria-label="Neu rechnen oder neue Zustimmung" data-einheit={einheit ? "an" : "aus"}>
        <h2>Neu rechnen oder neue Zustimmung</h2>
        <p>Ein Motor, eine Tabelle: was sich ändert, was neu geprüft wird, und was der Zwilling dann tut.</p>
        <ul className="pzo-zeilen">
          {t168.map((z) => (
            <li key={z.key} data-zeile168={z.key}>
              <p><b>{z.aenderung}</b></p>
              <p>Neu geprüft: {z.invalidierung}</p>
              <p>{z.entscheidung}</p>
              {z.regel ? <p data-regel168="">Entscheidung des Motors: {z.regel}</p> : <p data-nicht-gelesen="">Entscheidung des Motors: {AUS_TEXT}</p>}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
