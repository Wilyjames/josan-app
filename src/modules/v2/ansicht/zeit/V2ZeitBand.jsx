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
//  C2-SEUL-ZEITBAND (I122, 19.12.2026, audit final 13-09 / 13-32) — AJOUT sous concept:v2_ecran_zeit_schnitt_1219 ET le
//  moteur concept:v2_zeit_audit13_1219 (en plus des deux clés de l'écran) : 13.1 le curseur coupe aussi la LISTE
//  (zeit/audit13.js `zeitSchnitt` : Rückblick = ce que Josan savait, corrections reçues après à part ; Vorausschau =
//  veröffentlichter Plan, Planentwurf, Annahme) et 13.4 l'erreur des prévisions PAR HORIZON (`fehlerJeHorizont`, contre
//  la référence ; horizon sans cas → « nicht gemessen »). Clé AUS : aucun nœud, aucun calcul, ZeitAnsicht reçoit les
//  mêmes props qu'avant.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../../i18n.js";
import { readFromKarte, schalterAn } from "../../../../lib/schalterKarte.js";
import { MS_JE_MINUTE } from "../../kern/zeit.js";
import { NICHT_GEMESSEN, NICHT_GELESEN } from "../../l0/messung.js";
import { zeitGenauAn, bezugsLeiste, planStaende, vierDaten, prognoseGerecht } from "../../zeit/genau.js";
import { v2EchteDatenAn } from "../../anschluss/schalter.js";
import { zeitAudit13An, zeitSchnitt, fehlerJeHorizont } from "../../zeit/audit13.js"; import { faktenEchtAn, FAKTEN_ECHT_TEXT } from "./faktenEcht1221.js"; import { useListeVersand, echtSchnitt } from "./listeVersand1221.js";   // fix:v2_zeit_fakten_echt_1221 (AUS : rien) ; fix:v2_zeit_liste_versand_1221 (AUS : rien lu)
import { V2Stil, NeuMarke, KopieBand } from "../Teile.jsx";   import { varianteDazu } from "../zeitluecken1220/dazu.js";   // varianteDazu : lot 5 n°105 (concept:v2_variante_neu_1220, AUS : null)
import { kopieFakten, kopiePrognose, kopieSchnitt, kopieFehlerFaelle, ZEIT_KOPIE_JETZT } from "./kopie.js"; import { prognoseEchtDazu } from "../prognose134/dazu.js";   // V2-RACCORD I166b : §13.4 réel (concept:v2_prognose_echt_1219 AUS : null)
import { wissenAmDazu, folgewocheDazu, gesamtFrischDazu, naechste24Dazu, planStaendeDazu, horizont90Dazu, vierDatenDazu } from "../zeitluecken1220/dazu.js";   import { zeilenText } from "../texte1220.js";   // fix:v2_texte_1220 (AUS : la phrase d'hier)

export const V2_ECRAN_ZEIT = "concept:v2_ecran_zeit_1219";
/** Les deux clés « an » (lecture de la carte ; toute erreur → AUS). */
export const v2ZeitAn = () => { try { return schalterAn(V2_ECRAN_ZEIT) === true && zeitGenauAn(readFromKarte()); } catch { return false; } };
/** C2-SEUL-ZEITBAND : la liste coupée et l'erreur par horizon — sa clé ET le moteur audit13 « an » (toute erreur → AUS). */
export const V2_ZEIT_SCHNITT = "concept:v2_ecran_zeit_schnitt_1219";
export const v2ZeitSchnittAn = () => { try { return schalterAn(V2_ZEIT_SCHNITT) === true && zeitAudit13An(readFromKarte()); } catch { return false; } };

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
.v2z-seg button{font:inherit;font-size:var(--fs-md);min-height:2.75rem;padding:.3rem .7rem;border-radius:.5rem;border:1px solid var(--linie);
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
const CSS_SCHNITT = `
.v2z-tab{display:grid;grid-template-columns:minmax(0,1fr);gap:.15rem .75rem;margin:.25rem 0 0}
@media (min-width:40rem){.v2z-tab{grid-template-columns:minmax(0,1fr) minmax(0,2fr)}}
.v2z-tab p{margin:0;overflow-wrap:anywhere}
`;

/** C2-SEUL-ZEITBAND · 13.1 + 13.4 (pur) : la liste à la Bezugszeit et l'erreur par horizon ; données réelles → rien d'inventé. */
export function schnittModell({ jetzt, bezug, kopie = true, echt = null }) {
  if (!kopie) return (echt ? echtSchnitt(echt, bezug, jetzt, { zeitSchnitt, fehlerJeHorizont }) : null) || { liste: null, fehler: fehlerJeHorizont([]) };
  const zeilen = kopieSchnitt(), titel = new Map(zeilen.map((e) => [e.id, e.titel]));
  const s = zeitSchnitt(zeilen, bezug, jetzt);
  return {
    liste: { art: s.art, text: s.text, zeilen: s.zeilen.map((z) => ({ ...z, titel: titel.get(z.id) || z.id })),
      spaeter: s.spaeter.map((x) => ({ ...x, text: x.text.replace(`Korrektur zu ${x.ersetzt}`, `Korrektur zu „${titel.get(x.ersetzt) || x.ersetzt}“`) })) },
    fehler: fehlerJeHorizont(kopieFehlerFaelle()),
  };
}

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
export function ZeitAnsicht({ jetzt, kopie = true, startSicht = "jetzt", schnitt = false, faktenEcht = false }) {
  const [sicht, setSicht] = useState(startSicht);
  const m = useMemo(() => zeitModell({ jetzt, sicht, kopie }), [jetzt, sicht, kopie]);
  const versand = useListeVersand(schnitt && !kopie); const sm = useMemo(() => (schnitt ? schnittModell({ jetzt, bezug: jetzt + (SICHTEN.find((x) => x.key === m.sicht) || SICHTEN[1]).d, kopie, echt: versand }) : null), [schnitt, jetzt, m.sicht, kopie, versand]);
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
          <p className="v2e-ueber">{tt("Vier Daten je Fakt (Berliner Zeit)")}</p>
          {m.fakten.length ? m.fakten.map((f) => (
            <div className="v2e-block" key={f.id} data-fakt={f.id}>
              <b>{tt(f.titel)}</b> <span className="v2e-leise">· {tt(f.wert)}</span>
              <div className="v2z-dl">{f.daten.map((d) => <p key={d.art} data-art={d.art} data-gelesen={d.minute == null ? "nein" : "ja"}>{tt(d.text)}</p>)}</div>
            </div>
          )) : faktenEcht && !kopie ? <p className="v2e-leise" data-v2z-leer="fakten" data-v2z-fakten-echt="">{tt(FAKTEN_ECHT_TEXT)}</p> : <p className="v2e-leise" data-v2z-leer="fakten">{tt("Fakten")}: {tt(NICHT_GELESEN)}</p>}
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
        {sm ? (
          <>
            <style>{CSS_SCHNITT}</style>
            <div data-v2z-schnitt="" data-art={sm.liste ? sm.liste.art : undefined}>
              <p className="v2e-ueber">{tt("Liste zur Bezugszeit · Plan, Entwurf und Annahme getrennt")}</p>
              {sm.liste ? (
                <>
                  <p className="v2e-leise">{tt(zeilenText(sm.liste.text))}</p>
                  {sm.liste.zeilen.length ? (
                    <ul className="v2z-liste">
                      {sm.liste.zeilen.map((z) => <li key={z.id} data-zeile={z.id} data-stand={z.stand}><b>{tt(z.titel)}</b> <span className="v2e-leise">· {tt(z.standText)} · {tt("Ergebnis")}: {tt(z.ergebnis)}</span></li>)}
                    </ul>
                  ) : null}
                  {sm.liste.spaeter.length ? (
                    <>
                      <p className="v2e-leise">{tt("Später eingegangen, getrennt gezeigt")}:</p>
                      <ul className="v2z-liste">{sm.liste.spaeter.map((x) => <li key={x.id} data-spaeter-korrektur={x.ersetzt}>{tt(x.text)}</li>)}</ul>
                    </>
                  ) : null}
                </>
              ) : <p className="v2e-leise" data-v2z-leer="schnitt">{tt("Liste")}: {tt(NICHT_GELESEN)}</p>}
            </div>
            <div data-v2z-fehler="">
              <p className="v2e-ueber">{tt("Prognosefehler je Horizont · gegen die letzte vergleichbare Woche")}</p>
              <div className="v2z-tab">
                {sm.fehler.map((f) => <p key={f.horizont} data-horizont={f.horizont} data-auswertbar={f.auswertbar}>{tt(f.text)}</p>)}
              </div>
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}

/** Monté par l'hôte V2 : clés AUS → l'élément de l'hôte, tel quel (aucun calcul, aucun nœud). */
export function v2ZeitDazu(el) {
  if (!v2ZeitAn()) return el;
  const echt = v2EchteDatenAn();
  const jetzt = echt ? Math.floor(Date.now() / MS_JE_MINUTE) : ZEIT_KOPIE_JETZT;
  return <><ZeitAnsicht jetzt={jetzt} kopie={!echt} {...(v2ZeitSchnittAn() ? { schnitt: true } : {})} {...(echt && faktenEchtAn() ? { faktenEcht: true } : {})} />{echt ? prognoseEchtDazu() : null}{echt ? wissenAmDazu() : null}{echt ? folgewocheDazu() : null}{echt ? varianteDazu() : null}{echt ? gesamtFrischDazu() : null}{echt ? naechste24Dazu() : null}{echt ? planStaendeDazu() : null}{echt ? horizont90Dazu() : null}{echt ? vierDatenDazu() : null}{el}</>;
}
