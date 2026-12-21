// ============================================================
//  PUPITRE 1217 (clé planspiel:pupitre_1217) — le « Steuerpult » sous la ville du Planspiel.
//  P1 SEHEN : par domaine de la Vernetzung, chaque Ablauf avec sa Stufe, son plafond (le code), ce qui tourne seul (ordres,
//  suites, trous comblés, Rückgängig, attente d'un Ja) et son signal avec les destinataires. Lohn : « Lohn: manuell ».
//  Nuit de l'Entwurf (jetons --ps-* posés par PlanspielTor sous .ps1215-tor), rem seulement, aucun <select>.
//  `lesen` : la porte des bancs (sinon pultLesen) ; `start` : un Steuerpult déjà lu (bancs) ; `profil` : drole de la connexion.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../../i18n.js";
import { pultLesen } from "./pupitreDaten.js";
import { STUFE_NAME, STATUS_TEXT, reglerDeckel } from "../../lesen/pupitre.js";
import { pupitreRegelnAn, pupitreMotorAn, pupitreStoppAn, maxOhneProjekteAn, kettenEinzelnAn, v2PilotPultAn } from "../schalter.js";
import PilotPultPlatz from "./PilotPultPlatz.jsx";   // L11 P-V2-PILOT-PULT (planspiel:v2_pilot_pult_1221) : AUS → null, rien chargé
import StoppLeiste from "./StoppLeiste.jsx";   // LOT 4 STOPP JE BEREICH (planspiel:pupitre_stopp_1217)
import MotorPult from "./MotorPult.jsx";   // P3 MOTEUR (planspiel:pupitre_motor_1217)
import { useRegler, ReglerLeiste, StufenKnoepfe } from "./PultRegler.jsx"; import { lageOrtDazu } from "../lage1221/lageOrtTor.jsx"; import RundgangPlatz from "./RundgangPlatz.jsx";   // P2 RÉGLER (planspiel:pupitre_regeln_1217) · PLANSPIEL · LAGE 1221 (planspiel:v2_lage_1221 ; AUS : null, rien chargé) · L12 P-RUNDGANG-RECETTE (planspiel:rundgang_recette_1221 ; AUS : null, rien chargé)

export const PULT_CSS = `.ps-pult{margin-top:.75rem;background:var(--ps-nacht2,#0B1722);border:1px solid #16293A;border-radius:1rem;padding:1rem;color:var(--tinte,#F2F7FA)}
.ps-pult h3{margin:0;font-size:var(--fs-lg,1.125rem);letter-spacing:.01em}
.ps-pult .pp-unter{margin:.25rem 0 .75rem;color:var(--tx-body,#B9CEDC);font-size:var(--fs-sm,.875rem)}
.ps-pult .pp-chips{display:flex;flex-wrap:wrap;gap:.375rem;margin:0 0 .75rem}
.ps-pult .pp-motorchip{white-space:nowrap;flex:0 0 auto;width:auto;max-width:none;display:inline-flex;align-items:center;gap:.375rem;border:1px solid #25435A;background:var(--ps-kn,#13283A);color:#E8F0F6;border-radius:999rem;padding:.25rem .625rem;font-size:var(--fs-xs,.75rem);line-height:1.4}
.ps-pult .pp-motorchip[data-an="ja"]{border-color:rgba(61,220,151,.5);color:var(--st-ok,#3DDC97)}
.ps-pult .pp-motorchip[data-an="nein"]{color:var(--tx-muted,#8FA6B8)}
.ps-pult .pp-kacheln{display:grid;grid-template-columns:repeat(auto-fit,minmax(9rem,1fr));gap:.5rem;margin-bottom:.875rem}
.ps-pult .pp-kachel{background:var(--ps-kn,#13283A);border:1px solid #1D3549;border-radius:.75rem;padding:.625rem .75rem}
.ps-pult .pp-kachel b{display:block;font-size:var(--fs-xl,1.25rem);color:var(--ps-gold,#FFD27A)}
.ps-pult .pp-kachel span{font-size:var(--fs-xs,.75rem);color:var(--tx-body,#B9CEDC)}
.ps-pult .pp-reiter{display:flex;flex-wrap:wrap;gap:.375rem;margin-bottom:.75rem}
.ps-pult .pp-reiter button,.ps-pult .pp-filter button,.ps-pult .pp-mehr{border:1px solid #25435A;background:var(--ps-kn,#13283A);color:#E8F0F6;border-radius:.625rem;padding:.375rem .625rem;font:inherit;font-size:var(--fs-sm,.875rem);cursor:pointer}
.ps-pult .pp-reiter button[aria-pressed="true"],.ps-pult .pp-filter button[aria-pressed="true"]{background:var(--ps-hell,#E9FBFF);color:var(--ps-hell-tx,#06141D);border-color:var(--ps-hell,#E9FBFF)}
.ps-pult .pp-reiter em{font-style:normal;opacity:.75;margin-left:.25rem}
.ps-pult .pp-filter{display:flex;flex-wrap:wrap;gap:.375rem;margin:.5rem 0}
.ps-pult .pp-liste{list-style:none;margin:0;padding:0;display:grid;gap:.375rem}
.ps-pult .pp-zeile{background:#101F2B;border:1px solid #1C3345;border-radius:.75rem;padding:.625rem .75rem}
.ps-pult .pp-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem;justify-content:space-between}
.ps-pult .pp-titel{font-weight:600;background:none;border:0;color:inherit;font:inherit;text-align:left;padding:0;cursor:pointer;flex:1 1 14rem}
.ps-pult .pp-leiter{display:inline-flex;gap:.1875rem;align-items:center}
.ps-pult .pp-leiter i{display:block;width:1.125rem;height:.5rem;border-radius:.25rem;background:#1D3549}
.ps-pult .pp-leiter i[data-st="an"]{background:var(--ps-cyan,#9FEAFF)}
.ps-pult .pp-leiter i[data-st="zu"]{background:repeating-linear-gradient(45deg,#1D3549 0 .1875rem,#2A4A61 .1875rem .375rem)}
.ps-pult .pp-meta{display:flex;flex-wrap:wrap;gap:.375rem .75rem;margin-top:.375rem;font-size:var(--fs-xs,.75rem);color:var(--tx-body,#B9CEDC)}
.ps-pult .pp-meta b{color:var(--tinte,#F2F7FA);font-weight:600}
.ps-pult .pp-warn{color:var(--st-warn,#FFB547)}
.ps-pult .pp-ok{color:var(--st-ok,#3DDC97)}
.ps-pult .pp-schritte{list-style:none;margin:.5rem 0 0;padding:.5rem 0 0;border-top:1px solid #1C3345;display:grid;gap:.25rem;font-size:var(--fs-xs,.75rem);color:var(--tx-body,#B9CEDC)}
.ps-pult .pp-hinweis{font-size:var(--fs-xs,.75rem);color:var(--tx-muted,#8FA6B8);margin:.5rem 0 0}
@media (max-width:30rem){.ps-pult{padding:.75rem;border-radius:.875rem}.ps-pult .pp-kacheln{grid-template-columns:repeat(2,minmax(0,1fr))}.ps-pult .pp-titel{flex-basis:100%}}`;

function stilSetzen() {
  if (typeof document === "undefined" || document.getElementById("ps-pult-stil")) return;
  const s = document.createElement("style"); s.id = "ps-pult-stil"; s.textContent = PULT_CSS; document.head.appendChild(s);
}

const zahl = (n) => (Number.isInteger(n) ? String(n) : tt("nicht gemessen"));
const SEITE = 40;

/** La petite échelle 0–5 : rempli jusqu'à la Stufe wirksam, hachuré au-dessus du plafond. */
function Leiter({ a }) {
  const deckel = a.paie ? 0 : a.deckel;
  const w = a.wirksam;
  const label = a.paie ? tt("Lohn: manuell") : w == null ? `${tt("Stufe")}: ${tt("nicht gemessen")} · ${tt("höchstens")} ${deckel}` : `${tt("Stufe")} ${Math.min(w, deckel)} ${tt("von höchstens")} ${deckel}`;
  return (
    <span className="pp-leiter" role="img" aria-label={label} title={label}>
      {[1, 2, 3, 4, 5].map((n) => <i key={n} data-st={n > deckel ? "zu" : w != null && n <= w ? "an" : "aus"} />)}
    </span>
  );
}

function AblaufZeile({ a, offen, umschalten, knoepfe = null }) {
  const auftr = a.auftraege;
  const offeneAuftraege = auftr ? Object.entries(auftr).filter(([, n]) => n > 0) : [];
  return (
    <li className="pp-zeile" data-ablauf={a.id}>
      <div className="pp-kopf">
        <button type="button" className="pp-titel" aria-expanded={offen} onClick={umschalten}>{a.titel}</button>
        <Leiter a={a} />
      </div>
      <div className="pp-meta">
        {a.paie ? <span className="pp-warn"><b>{tt("Lohn: manuell")}</b></span> : (
          <>
            <span><b>{a.wirksam == null ? tt("nicht gemessen") : `${tt("Stufe")} ${a.stufe} · ${tt(STUFE_NAME[a.stufe] || "")}`}</b>{a.quelleText ? ` (${tt(a.quelleText)})` : ""}{a.wirksam != null && Math.min(a.wirksam, reglerDeckel(a)) < a.stufe ? <span className="pp-warn">{` · ${tt("wirkt als")} ${tt("Stufe")} ${Math.min(a.wirksam, reglerDeckel(a))}`}</span> : null}</span>
            <span>{`${tt("höchstens")} ${reglerDeckel(a)}`}{a.amMaximum === true ? <span className="pp-ok">{` · ${tt("am Maximum")}`}</span> : null}</span>
            <span>{tt(a.laeuft)}</span>
          </>
        )}
        {auftr == null ? <span>{`${tt("Aufträge")}: ${tt("nicht gemessen")}`}</span>
          : offeneAuftraege.length ? offeneAuftraege.map(([st, n]) => <span key={st} className={st === "wartet_ja" || st === "fehler" ? "pp-warn" : ""}>{`${n} × ${tt(STATUS_TEXT[st])}`}</span>) : null}
        {a.rueckgaengig ? <span>{`${a.rueckgaengig} × ${tt("Rückgängig möglich")}`}</span> : null}
        {a.folgen.length ? <span>{`${tt("löst aus")}: ${a.folgen.length} ${a.folgen.length === 1 ? tt("Ablauf") : tt("Abläufe")}${a.ereignis ? "" : ` (${tt("Ereignis aus")})`}`}</span> : null}
        {a.luecken.length ? <span>{`${tt("Lücke geschlossen")}: ${a.luecken.length}${a.luecken.some((l) => l.an) ? "" : ` (${tt("aus")})`}`}</span> : null}
        {a.kette ? <span>{tt("in einer Kette")}</span> : null}
        <span>{a.signal ? `${tt("Signal")}: ${a.signal.arten.map((x) => tt(x)).join(", ")}${a.signal.an.length || a.signal.mitarbeiter ? ` → ${[...a.signal.an, ...(a.signal.mitarbeiter ? [tt("Mitarbeiter")] : [])].join(", ")}` : ""}` : `${tt("Signal")}: ${tt("nicht gemessen")}`}</span>
      </div>
      {knoepfe}
      {offen ? (
        <ul className="pp-schritte" aria-label={tt("Schritte")}>
          {a.schritte.map((s) => (
            <li key={s.id}>{`${s.text || s.id} — ${tt("höchstens")} ${s.deckel}${s.ohneGeste ? ` · ${tt("kein Ausführer im Code: nur Signal")}` : ""}${s.grund ? ` · ${tt(s.grund)}` : ""}${s.fakt ? ` · ${tt("je nach Fall weniger")}` : ""}`}</li>
          ))}
          {a.grund ? <li>{`${tt("Herkunft")}: ${tt(a.grund)}`}</li> : null}
        </ul>
      ) : null}
    </li>
  );
}

const FILTER = [["alle", "Alle"], ["darunter", "Unter dem Maximum"], ["auftraege", "Mit Aufträgen"]]; export function stadtNachRegeln(w = typeof window !== "undefined" ? window : null) { try { const A = w && w.PL_APP; if (A && typeof A.pulsRelesen === "function") Promise.resolve(A.pulsRelesen([{ quelle: "zwilling" }])).catch(() => {}); const K = w && w.PL && w.PL.karte; if (K && typeof K.fxHand === "function") K.fxHand("org.haende"); } catch { /* ville absente */ } }   // VIVANT 21.12 (Chef : « le Steuerpult ne règle rien ») : après un réglage, la VILLE relit aussi le jumeau (PL_APP.pulsRelesen, sonnette « zwilling » : Stufen, autonomie, puis repeinture ; avant : seul le pupitre se relisait) et la main dorée agit sur les Hände

export default function Pupitre({ profil = null, lesen = null, start = null, bereich = "plan", regelnAn = pupitreRegelnAn, porten = null, motorAn = pupitreMotorAn, motorPorten = null, stoppAn = pupitreStoppAn, stoppPorten = null, maxOhneProjekteGate = maxOhneProjekteAn, kettenEinzelnGate = kettenEinzelnAn, pilotPultGate = v2PilotPultAn }) {
  const [pult, setPult] = useState(start);
  const [stand, setStand] = useState(0);   // P2 : relire après un réglage
  const [regeln] = useState(() => { try { return regelnAn() === true; } catch { return false; } });
  const [motor] = useState(() => { try { return motorAn() === true; } catch { return false; } });
  const [stopp] = useState(() => { try { return stoppAn() === true; } catch { return false; } });
  const [ohneProjekte] = useState(() => { try { return maxOhneProjekteGate() === true; } catch { return false; } });   // fix:planspiel_max_ohne_projekte_1220
  const [einzeln] = useState(() => { try { return kettenEinzelnGate() === true; } catch { return false; } });   // fix:planspiel_ketten_einzeln_1220
  const [pilotPult] = useState(() => { try { return pilotPultGate() === true; } catch { return false; } });   // planspiel:v2_pilot_pult_1221
  const [fehler, setFehler] = useState(false);
  const [wahl, setWahl] = useState(bereich);
  const [filter, setFilter] = useState("alle");
  const [offen, setOffen] = useState(null);
  const [zeigen, setZeigen] = useState(SEITE);
  useEffect(() => { stilSetzen(); }, []);
  useEffect(() => {
    if (start && !stand) return undefined;
    let lebt = true;
    Promise.resolve().then(() => (lesen ? lesen({ profil }) : pultLesen({ profil }))).then((p) => { if (lebt) setPult(p); }, () => { if (lebt) setFehler(true); });
    return () => { lebt = false; };
  }, [profil, lesen, start, stand]);
  const r = useRegler({ pult, profil, porten, neuLesen: async () => { setStand((n) => n + 1); stadtNachRegeln(); }, aktiv: regeln, ohneProjekte, einzeln });
  const gruppe = useMemo(() => (!pult ? null : wahl === "lohn" ? pult.lohn : pult.domaenen.find((d) => d.id === wahl) || pult.domaenen[0]), [pult, wahl]);
  const liste = useMemo(() => {
    if (!gruppe) return [];
    if (filter === "darunter") return gruppe.ablaeufe.filter((a) => a.amMaximum === false);
    if (filter === "auftraege") return gruppe.ablaeufe.filter((a) => a.auftraege && Object.values(a.auftraege).some((n) => n > 0));
    return gruppe.ablaeufe;
  }, [gruppe, filter]);
  if (fehler) return <><section className="ps-pult" data-anker="planspiel-pupitre"><p className="pp-unter" role="alert">{tt("Das Steuerpult lädt gerade nicht. Öffne den Reiter noch einmal.")}</p></section>{lageOrtDazu({ profil })}</>;
  if (!pult) return <><section className="ps-pult" data-anker="planspiel-pupitre"><p className="pp-unter" role="status">{tt("Das Steuerpult wird geladen …")}</p></section>{lageOrtDazu({ profil })}</>;
  const s = pult.schluessel;
  const chip = (an, text) => <span key={text} className="pp-motorchip" data-an={an == null ? "" : an ? "ja" : "nein"}>{`${tt(text)}: ${an == null ? tt("nicht gemessen") : an ? tt("an") : tt("aus")}`}</span>;
  const sm = pult.summe;
  return (<>
    <section className="ps-pult" data-anker="planspiel-pupitre" aria-label={tt("Steuerpult des Zwillings")}>
      <h3>{tt("Steuerpult des Zwillings")}</h3>
      <p className="pp-unter">{tt("Was der Zwilling in jedem Ablauf selbst macht, wie weit er darf und wem er ein Signal gibt. Lohn bleibt immer beim Menschen.")}</p>
      <div className="pp-chips" role="group" aria-label={tt("Motor")}>
        {chip(s ? s.master : null, "Vernetzung")}
        {chip(s ? s.ausfuehrer : null, "Ausführer")}
        {chip(s ? s.ereignis : null, "Folgen")}
        {chip(s ? s.kette : null, "Ketten-Regler")}
      </div>
      <div className="pp-kacheln">
        <div className="pp-kachel"><b>{sm.ablaeufe > 0 && sm.nichtGemessen === sm.ablaeufe ? tt("nicht gemessen") : `${sm.amMaximum} / ${sm.ablaeufe}${sm.nichtGemessen > 0 ? ` · ${sm.nichtGemessen} ${tt("nicht gemessen")}` : ""}`}</b><span>{tt("Abläufe am Maximum")}</span></div>
        <div className="pp-kachel"><b>{zahl(sm.wartetJa)}</b><span>{tt("warten auf Ja")}</span></div>
        <div className="pp-kachel"><b>{zahl(sm.einspruch)}</b><span>{tt("Einspruchsfrist läuft")}</span></div>
        <div className="pp-kachel"><b>{zahl(sm.ausgefuehrt)}</b><span>{tt("selbst ausgeführt")}</span></div>
        <div className="pp-kachel"><b>{zahl(sm.rueckgaengig)}</b><span>{tt("Rückgängig möglich")}</span></div>
      </div>
      {stopp ? <StoppLeiste pult={pult} profil={profil} porten={stoppPorten} neuLesen={async () => { setStand((n) => n + 1); stadtNachRegeln(); }} /> : null}
      <div className="pp-reiter" role="group" aria-label={tt("Bereich")}>
        {pult.domaenen.map((d) => (
          <button key={d.id} type="button" aria-pressed={wahl === d.id} data-bereich={d.id} onClick={() => { setWahl(d.id); setOffen(null); setZeigen(SEITE); }}>
            {tt(d.name)}<em>{d.zahl.ablaeufe > 0 && d.zahl.nichtGemessen === d.zahl.ablaeufe ? tt("nicht gemessen") : `${d.zahl.amMaximum}/${d.zahl.ablaeufe}${d.zahl.nichtGemessen > 0 ? ` · ${d.zahl.nichtGemessen} ${tt("nicht gemessen")}` : ""}`}</em>
          </button>
        ))}
        <button type="button" aria-pressed={wahl === "lohn"} data-bereich="lohn" onClick={() => { setWahl("lohn"); setOffen(null); setZeigen(SEITE); }}>{tt("Lohn")}<em>{tt("manuell")}</em></button>
      </div>
      {gruppe && wahl !== "lohn" ? (
        <div className="pp-chips" role="group" aria-label={tt(gruppe.name)}>
          {chip(gruppe.wirkungAn, "Ausführer im Bereich")}
          {chip(gruppe.lueckenAn, "Lücken geschlossen")}
          <span className="pp-motorchip">{`${tt("Selbstständigkeit des Bereichs")}: ${gruppe.autopilot == null ? tt("nicht gemessen") : `${tt("Stufe")} ${gruppe.autopilot}`}`}</span>
        </div>
      ) : null}
      {regeln ? <ReglerLeiste r={r} gruppe={wahl === "lohn" ? null : gruppe} /> : null}
      {wahl === "lohn" ? <p className="pp-unter pp-warn">{tt("Lohn: manuell. Die Lohn-Abläufe stehen hier nur zur Ansicht; eingestellt wird im Lohnbereich, von einem Menschen.")}</p> : (
        <div className="pp-filter" role="group" aria-label={tt("Filter")}>
          {FILTER.map(([k, n]) => <button key={k} type="button" aria-pressed={filter === k} onClick={() => { setFilter(k); setZeigen(SEITE); }}>{tt(n)}</button>)}
        </div>
      )}
      <ul className="pp-liste">
        {liste.slice(0, zeigen).map((a) => <AblaufZeile key={a.id} a={a} offen={offen === a.id} umschalten={() => setOffen(offen === a.id ? null : a.id)} knoepfe={regeln ? <StufenKnoepfe r={r} a={a} /> : null} />)}
      </ul>
      {!liste.length ? <p className="pp-hinweis">{tt("Keine Abläufe in dieser Auswahl.")}</p> : null}
      {liste.length > zeigen ? <button type="button" className="pp-mehr" onClick={() => setZeigen(zeigen + SEITE)}>{`${tt("Mehr zeigen")} (${liste.length - zeigen})`}</button> : null}
      {motor ? <MotorPult pult={pult} profil={profil} porten={motorPorten} neuLesen={async () => { setStand((n) => n + 1); stadtNachRegeln(); }} ohneProjekte={ohneProjekte} einzeln={einzeln} /> : null}<RundgangPlatz profil={profil} />{/* L12 (planspiel:rundgang_recette_1221 ; AUS : null) */}
      <p className="pp-hinweis">{tt("Stufen: 1 Signal · 2 Vorschlag · 3 nach Ja · 4 allein mit Einspruch und Rückgängig · 5 noch nicht gebaut. Das Maximum ist das, was der Code des Schritts erlaubt.")}</p>
      {pilotPult ? <PilotPultPlatz profil={profil} /> : null}
    </section>{lageOrtDazu({ profil })}{/* PLANSPIEL · LAGE 1221 : la section « Lage » après le Steuerpult (AUS : null) */}
  </>);
}
