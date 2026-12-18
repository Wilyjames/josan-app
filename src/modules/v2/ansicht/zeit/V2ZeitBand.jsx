// ============================================================
//  V2 · ÉCRAN ZEIT · V2ZeitBand.jsx (plan 1217, compte 2, C2-ECRAN-ZEIT, lot 25) — l'écran du ch. 13, à partir de
//  v2/zeit/genau.js (c2-zeit) :
//   13.1 la Bezugszeit PERMANENTE (bande collée en haut du Wochenplan V2) : Rückblick / Aktueller Stand / Vorausschau, date en
//        Europe/Berlin, ce qui est exact à cet horizon ; à 30 Tage, veröffentlichter Plan, Planentwurf, Annahme à part ;
//        hors présent : « Vor jeder Ausführung wird der heutige Stand neu gelesen. »
//   13.2 les quatre dates d'un fait (Wirkung, Meldung, Eingang bei Josan, Letzte Prüfung), absente → « nicht gelesen » ;
//   13.5 la prévision juste : chaque cible Ist à sa maturité, correction tardive à part, écart documentaire ; sinon
//        « nicht gemessen ».
//  Clés : concept:v2_ecran_zeit_1219 ET concept:v2_zeit_genau_1219, toutes deux « an » ; sinon v2ZeitDazu rend
//  l'élément de l'hôte TEL QUEL (aucun nœud, aucun calcul). Monté par V2WochenplanBand.jsx (ligne existante complétée).
//  Données : copie de référence (kopie.js) ; données réelles (concept:v2_echte_daten_1217) : l'horloge pour la
//  Bezugszeit, et ni fait ni prévision inventés (« nicht gelesen » / « nicht gemessen »). Rien n'est écrit ni envoyé.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../../i18n.js";
import { readFromKarte, schalterAn } from "../../../../lib/schalterKarte.js";
import { MS_JE_MINUTE } from "../../kern/zeit.js";
import { NICHT_GEMESSEN, NICHT_GELESEN } from "../../l0/messung.js";
import { zeitGenauAn, bezugsLeiste, planStaende, vierDaten, prognoseGerecht } from "../../zeit/genau.js";
import { v2EchteDatenAn } from "../../anschluss/schalter.js";
import { V2Stil, NeuMarke, KopieBand } from "../Teile.jsx";
import { kopieFakten, kopiePrognose, ZEIT_KOPIE_JETZT } from "./kopie.js";

export const V2_ECRAN_ZEIT = "concept:v2_ecran_zeit_1219";
/** Les deux clés « an » (lecture de la carte ; toute erreur → AUS). */
export const v2ZeitAn = () => { try { return schalterAn(V2_ECRAN_ZEIT) === true && zeitGenauAn(readFromKarte()); } catch { return false; } };

const TAG = 1440;
/** Les vues proposées (boutons, pas de liste déroulante) : décalage depuis « jetzt », en minutes. */
export const SICHTEN = Object.freeze([
  { key: "rueck7", text: "Rückblick 7 Tage", d: -7 * TAG },
  { key: "jetzt", text: "Jetzt", d: 0 },
  { key: "24h", text: "24 Std.", d: TAG },
  { key: "7t", text: "7 Tage", d: 7 * TAG },
  { key: "30t", text: "30 Tage", d: 30 * TAG },
  { key: "90t", text: "90 Tage", d: 90 * TAG },
]);

const CSS = `
.v2z-band{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;align-items:center;gap:.5rem .75rem;padding:.6rem .8rem;
 background:var(--flaeche);border:1px solid var(--linie);border-radius:.6rem}
.v2z-band p{margin:0}
.v2z-bezug{font-weight:600;color:var(--tinte)}
.v2z-seg{display:flex;flex-wrap:wrap;gap:.35rem}
.v2z-seg button{font:inherit;font-size:.85rem;min-height:2.75rem;padding:.3rem .7rem;border-radius:.5rem;border:1px solid var(--linie);
 background:var(--grund);color:var(--tinte);cursor:pointer}
.v2z-seg button[aria-pressed="true"]{border-color:var(--akzent);font-weight:600;outline:1px solid var(--akzent)}
.v2z-seg button:focus-visible{outline:1px solid var(--akzent);outline-offset:.15rem}
.v2z-liste{margin:.25rem 0 0;padding-left:1.1rem}
.v2z-liste li{margin:.15rem 0}
.v2z-dl{display:grid;grid-template-columns:minmax(0,1fr);gap:.15rem;margin:.25rem 0 0}
@media (min-width:40rem){.v2z-dl{grid-template-columns:repeat(2,minmax(0,1fr))}}
.v2z-dl p{margin:0}
.v2z-dl [data-gelesen="nein"]{font-style:italic}
`;

/** Ce que l'écran affiche, calculé (pur, testable sans DOM). */
export function zeitModell({ jetzt, sicht = "jetzt", kopie = true } = {}) {
  const s = SICHTEN.find((x) => x.key === sicht) || SICHTEN[1];
  const leiste = bezugsLeiste(jetzt + s.d, jetzt);
  const plan = leiste.horizont === "30t" ? planStaende([]) : null;
  const fakten = kopie ? kopieFakten().map((x) => ({ titel: x.titel, id: x.f.id, wert: x.f.wert, daten: vierDaten(x.f) })) : [];
  let prog = null;
  if (kopie) { const k = kopiePrognose(); prog = { p: k.p, ...prognoseGerecht(k.p, { reife: k.reife, werte: k.werte }, jetzt) }; }
  return { sicht: s.key, leiste, plan, fakten, prog };
}

/** La vue (pure pour les tests : tout arrive par props). */
export function ZeitAnsicht({ jetzt, kopie = true, startSicht = "jetzt" }) {
  const [sicht, setSicht] = useState(startSicht);
  const m = useMemo(() => zeitModell({ jetzt, sicht, kopie }), [jetzt, sicht, kopie]);
  const l = m.leiste;
  return (
    <section className="v2e v2z" aria-label={tt("Bezugszeit")} data-anker="v2.zeit" data-sicht={m.sicht}>
      <V2Stil /><style>{CSS}</style>
      <div className="v2z-band" role="status" aria-live="polite" data-v2z-bezug="" data-art={l.art} data-horizont={l.horizont}>
        <NeuMarke />
        <p className="v2z-bezug">{tt(l.text)}</p>
        <p className="v2e-leise">{tt("Genau")}: {tt(l.genau)}</p>
        {l.ausfuehrung.hinweis ? <p className="v2e-leise" data-v2z-hinweis="">{tt(l.ausfuehrung.hinweis)}</p> : null}
      </div>
      <div className="v2e-karte v2e-neu">
        <div className="v2z-seg" role="group" aria-label={tt("Zeitraum der Ansicht")}>
          {SICHTEN.map((s) => <button key={s.key} type="button" aria-pressed={m.sicht === s.key} data-geste="v2z-sicht" data-sicht={s.key} onClick={() => setSicht(s.key)}>{tt(s.text)}</button>)}
        </div>
        {kopie ? <KopieBand /> : null}
        {m.plan ? (
          <div data-v2z-plan="">
            <p className="v2e-ueber">{tt("Plan in 30 Tagen · getrennt, nie addiert")}</p>
            <ul className="v2z-liste">{m.plan.zeilen.map((z) => <li key={z.stand} data-stand={z.stand}>{tt(z.text)}</li>)}</ul>
          </div>
        ) : null}
        <div data-v2z-fakten="">
          <p className="v2e-ueber">{tt("Vier Daten je Fakt (Europe/Berlin)")}</p>
          {m.fakten.length ? m.fakten.map((f) => (
            <div className="v2e-block" key={f.id} data-fakt={f.id}>
              <b>{tt(f.titel)}</b> <span className="v2e-leise">· {tt(f.wert)}</span>
              <div className="v2z-dl">{f.daten.map((d) => <p key={d.art} data-art={d.art} data-gelesen={d.minute == null ? "nein" : "ja"}>{tt(d.text)}</p>)}</div>
            </div>
          )) : <p className="v2e-leise" data-v2z-leer="fakten">{tt("Fakten")}: {tt(NICHT_GELESEN)}</p>}
        </div>
        <div data-v2z-prognose="">
          <p className="v2e-ueber">{tt("Prognose gegen Ist · jedes Ziel zu seinem Stichtag, nie addiert")}</p>
          {m.prog ? (
            <>
              <p className="v2e-leise">{tt("Prognose")} {String(m.prog.p.wert.wert).replace(".", ",")} {m.prog.p.wert.einheit} · {tt(m.prog.p.umfang)} · {tt("Regel")} {m.prog.p.regelVersion}</p>
              <ul className="v2z-liste">
                {m.prog.ziele.map((z) => (
                  <li key={z.ziel} data-ziel={z.ziel} data-stand={z.stand}>{tt(z.text)}
                    {z.spaeter.length ? <ul className="v2z-liste">{z.spaeter.map((s) => <li key={s.eingang} data-spaeter="">{tt(s.text)}</li>)}</ul> : null}
                  </li>
                ))}
              </ul>
              <p className="v2e-leise" data-v2z-luecke="">{tt(m.prog.dokumentLuecke.text)}</p>
            </>
          ) : <p className="v2e-leise" data-v2z-leer="prognose">{tt("Prognose")}: {tt(NICHT_GEMESSEN)}</p>}
        </div>
      </div>
    </section>
  );
}

/** Monté par l'hôte V2 : clés AUS → l'élément de l'hôte, tel quel (aucun calcul, aucun nœud). */
export function v2ZeitDazu(el) {
  if (!v2ZeitAn()) return el;
  const echt = v2EchteDatenAn();
  const jetzt = echt ? Math.floor(Date.now() / MS_JE_MINUTE) : ZEIT_KOPIE_JETZT;
  return <><ZeitAnsicht jetzt={jetzt} kopie={!echt} />{el}</>;
}
