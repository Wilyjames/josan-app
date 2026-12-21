// ============================================================
//  PLANSPIEL · L3 P-V2-ZEIT-ORT (compte 3, 21.12.2026) — la VUE du lieu « Zeit » dans la couche des intérieurs (host/zeitOrt1221.js dit quand).
//   · §2.3 : les deux libellés §10.2 et ce que chacun mesure (textes du moteur V2, par zeitOrt1221.gen.json) — aucun chiffre lu ;
//   · §16.8 : le tableau unique ZEILEN_168 et, clé fix:v2_neubewerten_einheit_1220 AN, la décision que le moteur en tire ;
//   · §13.2 / §13.4 / §13.5 / §13.6 : BLOQUÉ — les écrans V2 (ansicht/zeit/V2ZeitBand.jsx, prognose134/dazu.js,
//     zeitluecken1220/dazu.js) n'ont aucun hôte inscrit au registre exact V2_HOSTS (zeit.test.js), gelé (n°146) : la vue le dit
//     (« nicht verfügbar »), jamais un chiffre.
//  V2_HOSTS / R33 : ce fichier n'importe pas la V2.
// ============================================================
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

export default function ZeitOrtAnsicht({ innen = null, pfad = [], onZiel, onZurueck, aktionen = null }) {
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
        <Gesperrt titel="Bezugszeit, Prognose gegen Ist, Prognosefehler je Horizont" teil="13.4" />
        <Gesperrt titel="Vier Daten je Fakt" teil="13.2" />
        <Gesperrt titel="Damals gewusst, heute bekannt" teil="13.2-wissen" />
      </section>

      <section className="pzo-teil" data-teil="13.6" aria-label="Folgewoche und Variante">
        <h2>Folgewoche: ursprüngliche und neu berechnete Variante</h2>
        <p>Ist die nächste Woche gelesen? Nach einer neuen Version des Wochenplans bleibt die ursprüngliche Variante erhalten; die neu berechnete steht daneben, mit den betroffenen Posten.</p>
        <Gesperrt titel="Folgewoche · Lesung und Variante" teil="13.6-folgewoche" />
        <Gesperrt titel="Variante · ursprünglich und neu berechnet" teil="13.6-variante" />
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
