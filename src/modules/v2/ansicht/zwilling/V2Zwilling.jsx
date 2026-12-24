// ============================================================
//  V2 · ÉCRANS · LOT D-2 · V2Zwilling.jsx (fenêtre P, 18.12.2026) — trois écrans, chacun sous SA clé (AUS : rien, aucun
//  calcul) :
//   · <V2Steuerung>  accueil « Zwilling-Steuerung » à 4 choix + « Gleiches Ziel, vier Blickwinkel »
//                    (concept:v2_ecran_steuerung_1218 ; monté en tête de la Zwilling-Steuerung, ligne existante) ;
//   · <V2Szenarien>  entrée unique « Was willst du wissen? » (concept:v2_ecran_szenarien_1218 ; onglet « Szenarien ») ;
//   · <V2Modi>       Digitaler Zwilling en 4 modes (concept:v2_ecran_modi_1218 ; Cockpit du Digitaler Zwilling).
//  Tout se calcule sur COPIE (bandeau « Simulation · keine Änderungen am Einsatzplan ») ; rien n'est écrit, aucun
//  réglage n'est doublé (les niveaux : pupitre du Planspiel, Geschäftsführung seule). La seule mémoire est
//  « dein letzter Besuch » : une empreinte des états dans le stockage du navigateur, par profil (aucune base).
// ============================================================
import { useMemo, useState, useEffect } from "react"; import { kopieGesperrt, OhneKopie } from "../../anschluss/OhneKopie.jsx";   /* HOTFIX7 : clé echte_daten AN → aucun bloc Übung */
import { tt } from "../../../../i18n.js"; import { euroAn, euroText, euroImText } from "../euro1219.js";
import { kostenAusText } from "./kostenText.js";   /* K-ROUGES-C (aud-d10-301) : le champ € en texte décimal (« 1.200,50 » lu 1200.5), plus en type=number ; illisible → "" */
import { V2Stil, NeuMarke, VerdiktChip } from "../Teile.jsx";
import { V2Krise } from "../V2Krise.jsx";
import { V2Vergleich } from "../V2Vergleich.jsx";
import { v2KriseAn, v2VergleichAn } from "../schalter.js";
import { verlaufAkteur } from "../../../../lib/akteurKarte.js";
import { v2SteuerungAn, v2SzenarienAn, v2ModiAn, v2ZwillingSuiteAn, v2ZwillingEchtAn, v2AuditZwillingAn, v2ZwillingReelAn, v2Profile15EcranAn } from "./schalter.js"
import { OrganisationEcht, organisationErlaubt } from "./OrganisationEcht.jsx";   // V2-PROFILE15 (c3, concept:v2_profile15_ecran_1220 ; AUS : le mode Organisation d'hier)
import { SzenarienEcht } from "../szenarienEcht/SzenarienEcht.jsx"; import { v2SzenarienEchtAn } from "../szenarienEcht/schalter.js";   // c3 K-SZENARIEN-ECHT : clé concept:v2_szenarien_echt_1219 (AUS : V2Szenarien d'hier)
import { UnternehmenEcht, KarteEcht } from "./ReelModi.jsx";   // F28 C2-ZWILLING-REEL : Unternehmen et Karte sur le plan réel (clé concept:v2_zwilling_reel_1219)
import { strategieEcht, OPTION_WAHL, AB_WAHL } from "./echt.js";
import { appStand } from "../../anschluss/appStand.js";
import { BueroEcht } from "./BueroEcht.jsx"; import { echtZugangDazu } from "./echtZugang.jsx"; import { bueroFrageDazu } from "./bueroFrage1224.jsx";   /* C2-ZWILLING-ECHT-ZUGANG (I167b) */
import { stundenText } from "../../kern/index.js";
import { kriseVollAn } from "../krise/schalter.js";
import { Krise1640 } from "../krise/Krise1640.jsx";
import { KriseBelastung } from "../krise/KriseBelastung.jsx";
import { V2K_CSS } from "../krise/stil.js";
import { plaeneRechnen, PREISQUELLE } from "../krise/uebung.js";
import { bildFuerProfil, betragVerborgen, NICHT_FREIGEGEBEN, GELD_HINWEIS } from "./kriseFinition.js";
import { Krise1640OhneGeld } from "./kriseFinition.jsx";
import { V2ErgebnisTor } from "../ergebnis/ergebnisHost.jsx";
import { v2ErgebnisAn, ERGEBNIS_ANKER } from "../ergebnis/schalter.js";
import { zielBild, HEBEL_WAHL, OBERGRENZEN } from "./zielUebung.js";
import { V2Z_CSS } from "./stil.js"; import { szenarienKnopfStilAn } from "./szenarienKnopfStil1220.js";   /* fix:v2_szenarien_knopf_stil_1220 (AUS : à l'octet) */ import { useZielEcht, zielBand, zielEchtAn } from "./zielEcht.jsx"; import { steuerungEchtAn } from "./steuerungEcht.jsx";   // K-STEUERUNG-ECHT (c3, concept:v2_steuerung_echt_1219 AUS)
import { tagText, steuerungWahl, zielVergleich, fragenListe, ergebnisLink, OFFEN_SATZ, neueBaustelleBild, MODI, unternehmenBild, seitBesuch, besuchSchluessel, karteListe,
  UEBUNG_SATZ, ERFUNDEN_SATZ, NICHT_GEMESSEN, fragenMitAudit, plaeneNebeneinander } from "./modell.js";
// C2-KONTINUITAET-EXPERTE (F38, concept 10.1 · 10.3 · 10.6 · 10.7) : clé concept:v2_kontinuitaet_experte_1219, AUS = à l'octet.
import { v2KontinuitaetAn, FRAGE_PARAM, MODUS_PARAM, startAusAdresse, adresseMerken, strategieUnterschied, strategieObjekte, zwillingSchluessel } from "./kontinuitaet.js";
import { EinstellungenSuche, Fachleute, StrategieUnterschied } from "./Kontinuitaet.jsx";   import { knopfGrundRest } from "../../../../lib/fixKnopfGrundRest1220.js";   // fix:knopf_grund_rest_1220 (AUS : à l'octet)

const Stil = () => <><V2Stil /><style>{V2Z_CSS}</style></>;
const Chip = ({ z }) => <VerdiktChip v={{ zustand: z }} />;

function UebungBand() {
  return <>
    <p className="v2e-kopie" role="note" data-v2-simulation="">{tt(UEBUNG_SATZ)}</p>
    <p className="v2e-leise" data-v2-erfunden="">{tt(ERFUNDEN_SATZ)}</p>
  </>;
}

// ---------------------------------------------------------------- Gleiches Ziel, vier Blickwinkel
function ZielVier() { if (kopieGesperrt() && !zielEchtAn() && !steuerungEchtAn()) return null;   // echte AN : seulement le plan réel (clé ziel_echt ou steuerung_echt AN), jamais l'exercice
  const z = useZielEcht(useMemo(() => zielVergleich(), []), { steuerung: true });   // QUELLEN P-F (concept:v2_ziel_echt_1218 ; AUS : l'exercice, le même objet) ; K-STEUERUNG-ECHT : + la Steuerung réelle et la chaîne lue
  return (
    <div className="v2e-karte v2e-neu" data-anker="v2.steuerung.ziel">
      <NeuMarke />
      <h3>{tt("Gleiches Ziel, vier Blickwinkel")}</h3>
      <p className="v2e-leise">{tt(z.ziel)}</p>
      {zielBand(z, <UebungBand />)}
      <div className="v2z-vier">
        {z.spalten.map((s) => (
          <div key={s.id} className="v2z-feld" data-spalte={s.id}>
            <h3>{tt(s.titel)}</h3>
            {s.gemessen ? <p className="v2z-wert">{s.wert}</p> : <p className="v2z-wert v2e-ng">{tt(NICHT_GEMESSEN)}</p>}
            <p className="v2e-leise">{tt(s.satz)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Zwilling-Steuerung : 4 choix
function SteuerungInhalt({ tabs, zuTab, onGehZu }) {
  const wahl = useMemo(() => steuerungWahl(tabs), [tabs]);
  const suite = v2ZwillingSuiteAn();
  const [ergebnis, setErgebnis] = useState(false);
  const linkVon = (w) => (suite ? ergebnisLink(w.link, { suite, ergebnis: v2ErgebnisAn() }) : w.link);
  return (
    <section className="v2e" aria-label={tt("Zwilling-Steuerung")} data-anker="v2.steuerung">
      <Stil />
      <div className="v2e-karte v2e-neu" data-held="">
        <NeuMarke />
        <p className="v2e-ueber">{tt("Zwilling-Steuerung")}</p>
        <h2>{tt("Was willst du steuern?")}</h2>
        <p className="v2e-leise">{tt("Vier Wege. Jeder öffnet die passende Seite.")}</p>
      </div>
      <div className="v2z-wahl">
        {wahl.map((w) => (
          <div key={w.id} className="v2e-karte" data-wahl={w.id}>
            <h3>{tt(w.titel)}</h3>
            <p className="v2e-leise">{tt(w.frage)}</p>
            {w.ziele.length
              ? <div className="v2e-reihe">{w.ziele.map((x) => <button key={x.tab} type="button" className="v2e-knopf" data-klein="" data-geste={`v2-steuerung-${x.tab}`} disabled={typeof zuTab !== "function"} title={knopfGrundRest(typeof zuTab !== "function", "Reiter hier nicht verfügbar")} onClick={() => zuTab(x.tab)}>{tt(x.label)}</button>)}</div>
              : <p className="v2e-leise">{tt("Kein Reiter dafür eingeschaltet.")}</p>}
            {w.link ? (() => { const l = linkVon(w); return <div className="v2e-reihe">{l.verfuegbar
              ? <button type="button" className="v2e-knopf" data-klein="" data-ziel-anker={l.anker} data-geste="v2-steuerung-ergebnis" aria-expanded={ergebnis} onClick={() => setErgebnis(!ergebnis)}>{tt(l.label)}</button>
              : <span className="v2e-knopf" data-klein="" data-ziel-anker={l.anker} aria-disabled="true">{tt(l.label)}</span>}{l.verfuegbar ? null : <span className="v2e-leise" data-nicht-verfuegbar="">{tt("noch nicht verfügbar")}</span>}</div>; })() : null}
            {w.hinweis ? <p className="v2e-leise">{tt(w.hinweis)}</p> : null}
          </div>
        ))}
      </div>
      {v2KontinuitaetAn() ? <EinstellungenSuche tabs={tabs} wahl={wahl} fragen={fragenMitAudit(fragenListe(suite), v2AuditZwillingAn())} zuTab={zuTab} /> : null}
      {suite && ergebnis ? <div data-steuerung-ergebnis={ERGEBNIS_ANKER}><V2ErgebnisTor onGehZu={onGehZu || undefined} /></div> : null}
      <ZielVier />
    </section>
  );
}

/** `tabs` : [[clé, libellé], …] de l'hôte ; `zuTab(clé)` : ouvre l'onglet ; `onGehZu` : la navigation de l'app (facultative). */
export function V2Steuerung({ tabs = [], zuTab = null, onGehZu = null }) {
  if (!v2SteuerungAn() && !steuerungEchtAn()) return null;   // K-STEUERUNG-ECHT : l'accueil réel sans l'écran d'exercice
  return <SteuerungInhalt tabs={tabs} zuTab={zuTab} onGehZu={onGehZu} />;
}

// ---------------------------------------------------------------- Szenarien
function NeueBaustelle() {
  const b = useMemo(() => neueBaustelleBild(), []);
  return (
    <div className="v2e-karte" data-anker="v2.szenarien.neu">
      <h3>{tt(b.titel)}</h3>
      <p className="v2e-leise">{tt("Jeder Tag einzeln geprüft; die schon zugesagten Einsätze werden mitgerechnet.")}</p>
      {b.spalten.map((s) => (
        <div key={s.tag} className="v2z-zeile" data-tag={s.tag}>
          <span><b>{tt(s.tagText)}</b> · {tt(s.text)}{s.aenderung ? <> · {tt(s.aenderung)}</> : null}</span>
          <Chip z={s.zustand} />
        </div>
      ))}
      <p className="v2e-leise"><b>{tt("Möglich")}:</b> {b.moeglich.length ? b.moeglich.join(", ") : tt("kein Tag")}</p>
    </div>
  );
}

// ---------------------------------------------------------------- Ziel suchen (suite) : le jumeau inversé sur l'exercice
export function ZielSuchen() { if (kopieGesperrt()) return null;
  const [hebel, setHebel] = useState(() => HEBEL_WAHL.map((h) => h.id));
  const [grenze, setGrenze] = useState(null);
  const zu = betragVerborgen();
  const b = useMemo(() => bildFuerProfil(zielBild({ hebel, obergrenze: zu ? null : grenze }), { geld: !zu }), [hebel, grenze, zu]);
  const umschalten = (id) => setHebel(hebel.includes(id) ? hebel.filter((x) => x !== id) : [...hebel, id]);
  return (
    <div className="v2e-karte" data-anker="v2.szenarien.ziel">
      <h3>{tt("Ziel: A und B halten, C dazu")}</h3>
      <p className="v2e-leise">{tt("Was darf eingesetzt werden?")}</p>
      <div className="v2e-wahl" role="group" aria-label={tt("Hebel")}>
        {HEBEL_WAHL.map((h) => <button key={h.id} type="button" aria-pressed={hebel.includes(h.id)} data-hebel={h.id} onClick={() => umschalten(h.id)}>{tt(h.label)}</button>)}
      </div>
      {zu ? <p className="v2e-leise" data-geld-hinweis="">{tt(GELD_HINWEIS)}</p> : <>
      <p className="v2e-leise">{tt("Bis zu welchem Betrag darfst du ohne neue Freigabe entscheiden?")}</p>
      <div className="v2e-wahl" role="group" aria-label={tt("Kostengrenze")}>
        {OBERGRENZEN.map((g) => <button key={String(g)} type="button" aria-pressed={grenze === g} data-grenze={g == null ? "keine" : g} onClick={() => setGrenze(g)}>{g == null ? tt("keine") : `${g} €`}</button>)}
      </div></>}
      <p data-ziel-satz=""><b>{tt(b.satz)}</b></p>
      {b.varianten.map((v) => (
        <div key={v.key} className="v2z-feld" data-variante={v.key}>
          <div className="v2z-zeile"><span><b>{tt(v.titel)}</b> · {tt("deckt")} {v.deckt.join(", ")}</span><Chip z={v.zustand} /></div>
          <p>{v.stunden} · {tt(v.bedingung)}</p>
          <p><b>{v.kosten}</b>{v.mehr ? ` · ${tt(v.mehr)}` : ""}</p>
          <p className="v2e-leise">{tt(v.mandat)}</p>
          {v.haengtAn.length ? <p className="v2e-leise">{tt("hängt an")} {v.haengtAn.join(", ")}</p> : null}
          {v.widersteht.length ? <p className="v2e-leise">{tt("hält auch, wenn")}: {v.widersteht.join(", ")}</p> : null}
        </div>
      ))}
      {b.annahmen.map((a) => <p key={a} className="v2e-leise" data-annahme="">{tt(a)}</p>)}
      {b.hinweise.map((h) => <p key={h} className="v2e-leise" data-hinweis="">{tt(h)}</p>)}
      <p className="v2e-leise">{tt(b.preisquelle)}</p>
    </div>
  );
}

// ---------------------------------------------------------------- Büro (données réelles, clé concept:v2_zwilling_echt_1218)
// ---------------------------------------------------------------- Strategie 30/90 (plan réel chargé, même clé)
const heuteIsoBerlin = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

const STRATEGIE_CSS = `[data-anker="v2.szenarien.strategie"] label{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem}
[data-anker="v2.szenarien.strategie"] input{min-height:2.75rem;width:8rem;max-width:100%;padding:0 .75rem;border:1px solid var(--linie);border-radius:.75rem;background:var(--flaeche);color:var(--tinte);font:inherit}
[data-anker="v2.szenarien.strategie"] input:focus-visible{outline:.125rem solid var(--fokus,var(--akzent-tx));outline-offset:.125rem}`;

export function StrategieEcht({ stand = undefined, heute = undefined }) {
  const [horizont, setHorizont] = useState(30);
  const [opt, setOpt] = useState(() => OPTION_WAHL.map((o) => ({ art: o.art, label: o.label, anzahl: 1, abTage: 14, kosten: "", funktion: "" })));
  const [r, setR] = useState(null);
  const setze = (i, feld, wert) => { setOpt(opt.map((o, j) => (j === i ? { ...o, [feld]: wert } : o))); setR(null); };
  const kont = v2KontinuitaetAn();
  const [rechnung, setRechnung] = useState(null);
  const [vorRechnung, setVorRechnung] = useState(null);
  const rechnen = () => { const neu = strategieEcht(stand === undefined ? appStand() : stand, { heute: heute || heuteIsoBerlin(), horizontTage: horizont, optionen: opt }); setR(neu);
    if (kont) { setVorRechnung(rechnung); setRechnung({ r: neu, eingabe: JSON.stringify([horizont, opt]), um: new Date() }); } };
  const funktionen = r && r.gelesen ? r.funktionen : [];
  return (
    <div className="v2e-karte" data-anker="v2.szenarien.strategie">
      <style>{STRATEGIE_CSS}</style>
      <h3>{tt("Einstellen oder schulen: was bringt es?")}</h3>
      <p className="v2e-leise">{tt("Auf dem echten Plan, wie er in dieser Sitzung geladen ist. Jede Option bleibt eine Annahme.")}</p>
      <div className="v2e-wahl" role="group" aria-label={tt("Zeitraum")}>
        {[30, 90].map((t) => <button key={t} type="button" aria-pressed={horizont === t} data-horizont={t} onClick={() => { setHorizont(t); setR(null); }}>{`${t} ${tt("Tage")}`}</button>)}
      </div>
      {opt.map((o, i) => (
        <div key={o.art} className="v2z-feld" data-option={o.art}>
          <h3>{tt(o.label)}</h3>
          <div className="v2e-wahl" role="group" aria-label={tt("Anzahl")}>
            {[1, 2, 3].map((n) => <button key={n} type="button" aria-pressed={o.anzahl === n} data-anzahl={n} onClick={() => setze(i, "anzahl", n)}>{n}</button>)}
          </div>
          <div className="v2e-wahl" role="group" aria-label={tt("Verfügbar ab")}>
            {AB_WAHL.map((t) => <button key={t} type="button" aria-pressed={o.abTage === t} data-ab={t} onClick={() => setze(i, "abTage", t)}>{`${tt("in")} ${t} ${tt("Tagen")}`}</button>)}
          </div>
          {funktionen.length ? <div className="v2e-wahl" role="group" aria-label={tt("Funktion")}>
            {funktionen.map((fn) => <button key={fn} type="button" aria-pressed={(o.funktion || funktionen[0]) === fn} data-funktion={fn} onClick={() => setze(i, "funktion", fn)}>{fn}</button>)}
          </div> : null}
          {betragVerborgen() ? null : <label className="v2e-leise">{tt("Kosten in €, wenn bekannt")} <input type="text" inputMode="decimal" data-kosten={o.art} value={o.kostenText ?? o.kosten} aria-invalid={o.kostenText != null && o.kostenText.trim() !== "" && kostenAusText(o.kostenText) === "" ? true : undefined} onChange={(e) => { const t = e.target.value; setOpt(opt.map((x, j) => (j === i ? { ...x, kostenText: t, kosten: kostenAusText(t) } : x))); setR(null); }} /></label>}
        </div>
      ))}
      <div className="v2e-reihe"><button type="button" className="v2e-knopf" data-haupt="" data-geste="v2-strategie-rechnen" onClick={rechnen}>{tt("Auf dem Plan rechnen")}</button></div>
      {r && !r.gelesen ? <p className="v2e-leise" data-strategie-nicht="">{tt(r.grund)}</p> : null}
      {r && r.gelesen ? <div className="v2e-stapel" data-strategie-ergebnis="">
        <p className="v2e-leise">{tt("Wochen gelesen")}: {r.abdeckung.gelesen.length} {tt("von")} {r.abdeckung.soll.length}{r.abdeckung.fehlt.length ? ` · ${tt("nicht geladen")}: ${r.abdeckung.fehlt.map(tagText).join(", ")}` : ""}</p>
        <p><b>{tt("Ohne Option")}: {r.ergebnis.basisText}</b> · {r.stand.offenePosten} {tt("offene Posten im Plan")}</p>
        {r.ergebnis.optionen.map((x) => (
          <div key={x.id} className="v2z-zeile" data-option-ergebnis={x.art}>
            <span><b>{tt(x.label)}</b> · +{stundenText(x.gewonnenMinuten)} {tt("ab")} {tagText(x.verfuegbarAb)}</span>
            <span>{betragVerborgen() ? <span className="v2e-ng">{tt(NICHT_FREIGEGEBEN)}</span> : x.kosten.betrag == null ? <span className="v2e-ng">{tt("nicht gemessen")}</span> : <b>{x.kosten.text}</b>}</span>
          </div>
        ))}
        {r.ergebnis.optionen.flatMap((x) => x.annahmen).filter((a, i, l) => l.indexOf(a) === i).map((a) => <p key={a} className="v2e-leise">{tt(a)}</p>)}
        <p className="v2e-leise">{tt(r.ergebnis.hinweis)}</p>
      </div> : null}
      {kont && r && r.gelesen && rechnung ? <><StrategieUnterschied u={strategieUnterschied(vorRechnung, rechnung)} /><Fachleute id="strategie" schluessel={zwillingSchluessel()} jetzt={rechnung.um} gelesen={rechnung.um} objekte={strategieObjekte(r)} /></> : null}
    </div>
  );
}

// ---------------------------------------------------------------- Audit §09/§10 · 9.3 côte à côte (clé concept:v2_audit_zwilling_1218)
const DREI_CSS = "@container v2e (min-width:60rem){.v2z-vier[data-drei]{grid-template-columns:repeat(3,minmax(0,1fr))}}";
export function PlaeneNebeneinander() { if (kopieGesperrt()) return null;
  const b = useMemo(() => plaeneNebeneinander(plaeneRechnen()), []);
  const zu = betragVerborgen();
  const eur = (n) => (euroAn() ? euroText(n) : `${Number(n).toLocaleString("de-DE")} €`);   /* fix:n91_euro_1219 */
  return (
    <div className="v2e-karte" data-anker="v2.szenarien.plaene">
      <style>{DREI_CSS}</style>
      <h3>{tt("Drei Pläne nebeneinander")}</h3>
      <p className="v2e-leise" data-geld-hinweis={zu ? "" : undefined}>{tt(zu ? GELD_HINWEIS : PREISQUELLE)}</p>
      <div className="v2z-vier" data-drei="">
        {b.spalten.map((p) => (
          <div key={p.id} className="v2z-feld" data-plan-spalte={p.id}>
            <h3>{p.id} · {tt(p.name)}</h3>
            {p.anwendbar ? <>
              {zu ? <p className="v2z-wert v2e-ng">{tt(NICHT_FREIGEGEBEN)}</p> : <p className="v2z-wert">{eur(p.kosten)}</p>}
              {zu ? null : <p className="v2e-leise">{p.gegenP0 == null ? tt("Referenz") : `${p.gegenP0 >= 0 ? "+" : "−"}${eur(Math.abs(p.gegenP0))} ${tt("gegenüber P0")}`}</p>}
              <div className="v2z-zeile"><span>{tt("Std. möglich, wenn bestätigt")}</span><b>{tt(p.stunden)}</b></div>
              <div className="v2z-zeile"><span>{tt("Teams")}</span><span>{p.teams.join(" · ")}</span></div>
              <div className="v2z-zeile"><span>{tt("Fahrzeuge")}</span><span>{p.fahrzeuge.join(" · ")}</span></div>
              <div className="v2z-zeile"><span>{tt("Noch zu bestätigen")}</span><span>{p.offen.map((x) => tt(x)).join(", ")}</span></div>
            </> : <p className="v2z-wert v2e-ng">{tt("nicht anwendbar")}</p>}
          </div>
        ))}
      </div>
      <div className="v2e-stapel" data-lesung="">{(zu ? b.lesung.filter((l) => !/€/.test(l)) : b.lesung).map((l) => <p key={l}><b>{euroImText(tt(l))}</b></p>)}</div>
      {b.doppelt.map((d) => <p key={d} className="v2e-leise" data-doppelt="">{tt(d)}</p>)}
    </div>
  );
}

function Antwort({ f, zuTab, hier }) {
  if (f.id === "plaene") return <PlaeneNebeneinander />;
  if (f.id === "buero" && v2ZwillingEchtAn()) return <BueroEcht />;
  if (f.id === "strategie" && v2ZwillingEchtAn()) return <StrategieEcht />;
  if (f.id === "krise") {
    if (!v2KriseAn()) return <p className="v2e-leise" data-aus="">{tt("Dieser Bildschirm ist noch ausgeschaltet.")}</p>;
    return hier ? <V2Krise /> : <p className="v2e-leise">{tt("Die Krise steht direkt darunter.")}</p>;
  }
  if (f.id === "vergleich") {
    if (typeof zuTab === "function") return <div className="v2e-reihe"><button type="button" className="v2e-knopf" data-geste="v2-szenarien-vergleich" onClick={() => zuTab(f.tab)}>{tt("Vergleich öffnen")}</button></div>;
    return v2VergleichAn() ? <V2Vergleich /> : <p className="v2e-leise" data-aus="">{tt("Dieser Bildschirm ist noch ausgeschaltet.")}</p>;
  }
  if (f.id === "neu") return <NeueBaustelle />;
  if (f.art === "krise-teil") {
    if (!kriseVollAn()) return <p className="v2e-leise" data-aus="">{tt("Dieser Bildschirm ist noch ausgeschaltet.")}</p>;
    return f.id === "belastung" ? <><style>{V2K_CSS}</style><KriseBelastung /></> : betragVerborgen() ? <Krise1640OhneGeld /> : <Krise1640 />;   /* RECETTE 19.12 (b) */
  }
  if (f.id === "ziel" && f.art === "hier") return <ZielSuchen />;
  return <div className="v2e-karte" data-offen={f.id}><p className="v2e-leise">{tt(OFFEN_SATZ)}</p><p className="v2e-id">{f.kern}</p></div>;
}

function SzenarienInhalt({ zuTab = null, hier = false }) {
  const fragen = fragenMitAudit(fragenListe(v2ZwillingSuiteAn()), v2AuditZwillingAn());
  const [wahl, setWahlRoh] = useState(() => startAusAdresse(FRAGE_PARAM, fragen.map((x) => x.id)));
  const setWahl = (id) => { setWahlRoh(id); adresseMerken(FRAGE_PARAM, id); };
  const f = fragen.find((x) => x.id === wahl) || null;
  return (
    <section className="v2e" aria-label={tt("Szenarien")} data-anker="v2.szenarien">
      <Stil />
      <div className="v2e-karte v2e-neu" data-held="">
        <NeuMarke />
        <p className="v2e-ueber">{tt("Szenarien")}</p>
        <h2>{tt("Was willst du wissen?")}</h2>
        <UebungBand />
        <div className="v2z-fragen" role="group" aria-label={tt("Fragen")}>
          {fragen.map((x) => <button key={x.id} type="button" aria-pressed={wahl === x.id} data-frage={x.id} onClick={() => setWahl(wahl === x.id ? null : x.id)}>{tt(x.frage)}</button>)}
        </div>
      </div>
      {f ? <Antwort f={f} zuTab={zuTab} hier={hier} /> : null}
      {f && v2KontinuitaetAn() && f.id !== "buero" && f.id !== "strategie" ? <Fachleute id={f.id} schluessel={zwillingSchluessel()} /> : null}
    </section>
  );
}

/** `zuTab` : ouvre un onglet de l'hôte (Vergleich) ; `hier` : l'écran Krise est rendu ici (il n'est pas déjà dessous). */
export function V2Szenarien({ zuTab = null, hier = false }) {
  if (v2SzenarienEchtAn()) return bueroFrageDazu(<SzenarienEcht zuTab={zuTab} />, BueroEcht);   // c3 K-SZENARIEN-ECHT : la semaine réelle, sans les clés d'exercice ; AUS → la suite, à l'octet
  if (!v2SzenarienAn()) return null; if (kopieGesperrt()) return echtZugangDazu(<section className="v2e" data-anker="v2.szenarien"><V2Stil />{szenarienKnopfStilAn() ? <style>{V2Z_CSS}</style> : null}<OhneKopie was="Szenarien" /></section>, { Strategie: StrategieEcht, Buero: BueroEcht });   /* C2-ZWILLING-ECHT-ZUGANG (I167b) : fix:v2_zwilling_echt_zugang_1219 ; AUS : l'élément lui-même */
  return <SzenarienInhalt zuTab={zuTab} hier={hier} />;
}

// ---------------------------------------------------------------- Digitaler Zwilling : 4 modes
const ZUSTAND_WORT = { bereit: "bereit", zu_bestaetigen: "zu bestätigen", nicht_moeglich: "nicht möglich" };

/** → { ok: false } si le navigateur ne garde rien (navigation privée, stockage bloqué) ; sinon { ok: true, wert }. */
function besuchLesen(k) { try { const t = window.localStorage.getItem(k); return { ok: true, wert: t ? JSON.parse(t) : null }; } catch { return { ok: false, wert: null }; } }
function besuchSchreiben(k, v) { try { window.localStorage.setItem(k, JSON.stringify(v)); } catch { /* stockage indisponible : rien */ } }

function Unternehmen({ profil }) {
  const u = useMemo(() => unternehmenBild(), []);
  const k = besuchSchluessel(profil);
  const [vorher] = useState(() => besuchLesen(k));
  useEffect(() => { besuchSchreiben(k, { abdruck: u.abdruck }); }, [k, u]);
  const neu = vorher.ok ? seitBesuch(vorher.wert && vorher.wert.abdruck, u.abdruck) : null;
  return (
    <div className="v2e-stapel" data-modus="unternehmen">
      <div className="v2e-karte" data-anker="v2.modi.dienste">
        <h3>{tt("Dienste")}</h3>
        {u.dienste.map((d) => (
          <div key={d.id} className="v2z-zeile"><span><b>{tt(`Baustelle ${d.baustelle}`)}</b> · {tt(d.zeit)} · {d.bereit} {tt("von")} {d.gefordert} {tt("bereit")}</span><Chip z={d.zustand} /></div>
        ))}
      </div>
      <div className="v2e-karte" data-anker="v2.modi.einzelpunkte">
        <h3>{tt("Einzelne Ausfallpunkte")}</h3>
        <p className="v2e-leise">{tt("Fällt nur diese eine Person oder dieses eine Fahrzeug weg, wird ein Einsatz schlechter.")}</p>
        {u.einzelpunkte.length ? u.einzelpunkte.map((p) => (
          <div key={p.id} className="v2z-zeile"><span><b>{p.id}</b> ({tt(p.art)})</span><span>{tt("betrifft")} {p.faellt.map((x) => `Baustelle ${x}`).join(", ")}</span></div>
        )) : <p className="v2e-leise">{tt("Kein einzelner Ausfallpunkt.")}</p>}
      </div>
      <div className="v2e-karte" data-anker="v2.modi.fristen">
        <h3>{tt("Optionen, die bald verfallen")}</h3>
        <p className="v2z-wert v2e-ng">{tt(NICHT_GEMESSEN)}</p>
        <p className="v2e-leise">{tt(u.fristen.satz)}</p>
      </div>
      <div className="v2e-karte" data-anker="v2.modi.seit">
        <h3>{tt("Seit deinem letzten Besuch")}</h3>
        {!vorher.ok ? <p className="v2e-leise" data-seit="kein-speicher">{tt("Dieser Browser speichert nichts: kein Vergleich mit deinem letzten Besuch möglich.")}</p>
          : neu == null ? <p className="v2e-leise" data-seit="erst">{tt("Erster Besuch auf diesem Gerät: ab jetzt wird verglichen.")}</p>
          : neu.length ? neu.map((x) => <div key={x.id} className="v2z-zeile"><span><b>{tt(`Baustelle ${x.id}`)}</b></span><span>{tt(ZUSTAND_WORT[x.vorher] || x.vorher)} → {tt(ZUSTAND_WORT[x.jetzt] || x.jetzt)}</span></div>)
            : <p className="v2e-leise" data-seit="gleich">{tt("Nichts hat sich geändert.")}</p>}
      </div>
    </div>
  );
}

function Karte() {
  const l = useMemo(() => karteListe(), []);
  return (
    <div className="v2e-karte" data-modus="karte">
      <h3>{tt("Orte und Abhängigkeiten")}</h3>
      <p className="v2e-leise">{tt("Als Liste: kein GPS, keine Ortsdaten, darum keine Fahrzeiten.")}</p>
      {l.map((x) => (
        <div key={x.id} className="v2z-zeile" data-ort={x.id}>
          <span><b>{tt(x.ort)}</b> · {tt("hängt an")} {x.haengtAn.length ? x.haengtAn.join(", ") : "—"}{x.fahrzeug ? ` · ${x.fahrzeug}` : ""} · {tt("Fahrt")}: {tt(x.trasse)}</span>
          <Chip z={x.zustand} />
        </div>
      ))}
    </div>
  );
}

function ModiInhalt() {
  const [modus, setModusRoh] = useState(() => startAusAdresse(MODUS_PARAM, MODI.map((x) => x.id)) || "unternehmen");
  const setModus = (m) => { setModusRoh(m); adresseMerken(MODUS_PARAM, m); };
  const profil = String((verlaufAkteur() || {}).drole || "");
  const m = MODI.find((x) => x.id === modus);
  const reel = v2ZwillingReelAn(); const org = kopieGesperrt() && v2Profile15EcranAn() && organisationErlaubt(); const sichtbar = kopieGesperrt() ? MODI.filter((x) => x.id === "unternehmen" || x.id === "karte" || (org && x.id === "organisation")) : MODI;   // echte AN : seulement les modes réels (F28 reel.js), jamais la copie
  return (
    <section className="v2e" aria-label={tt("Digitaler Zwilling")} data-anker="v2.modi">
      <Stil />
      <div className="v2e-karte v2e-neu" data-held="">
        <NeuMarke />
        <p className="v2e-ueber">{tt("Digitaler Zwilling")}</p>
        <div className="v2e-wahl" role="group" aria-label={tt("Ansicht")}>
          {sichtbar.map((x) => <button key={x.id} type="button" aria-pressed={modus === x.id} data-modus-wahl={x.id} onClick={() => setModus(x.id)}>{tt(x.titel)}</button>)}
        </div>
        <p className="v2e-leise">{tt(m.satz)}</p>
        {modus !== "organisation" && !(reel && (modus === "unternehmen" || modus === "karte")) ? <UebungBand /> : null}
      </div>
      {modus === "unternehmen" ? (reel ? <UnternehmenEcht profil={profil} /> : <Unternehmen profil={profil} />) : null}
      {modus === "karte" ? (reel ? <KarteEcht /> : <Karte />) : null}
      {modus === "organisation" && org ? <OrganisationEcht /> : null}
      {v2KontinuitaetAn() && !reel && (modus === "unternehmen" || modus === "karte") ? <Fachleute id={`modus-${modus}`} schluessel={zwillingSchluessel()} /> : null}
      {modus === "szenarien" && !kopieGesperrt() ? (v2SzenarienAn() ? <SzenarienInhalt hier /> : <p className="v2e-leise" data-aus="">{tt("Dieser Bildschirm ist noch ausgeschaltet.")}</p>) : null}
    </section>
  );
}

export function V2Modi() {
  if (!v2ModiAn()) return null; if (kopieGesperrt() && !v2ZwillingReelAn()) return null;
  return <ModiInhalt />;
}
