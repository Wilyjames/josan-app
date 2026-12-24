// ============================================================
//  Z1 · Konzept Zeile 201 (13.12.2026) — LE PANNEAU « WAS WÄRE WENN? » DE LA BANDE (clé zwilling:was_waere_ueberall_1213 ;
//  AUS : jamais monté, la bande d'hier).
//
//  Ouvert par « Was wäre wenn? » de la bande, sur l'écran même : la sorte (wasWaereJeAnsicht.js), les entrées pré-remplies
//  de ce que l'écran sait, et le simulateur COMMUN (../leitstand/simulator.js) joué sur une COPIE — rien n'est écrit, jamais.
//   · « Personal fällt aus », « Baustelle fällt aus » : la semaine du plan (diese / nächste), lue une fois pour tous les
//     écrans par la lecture partagée de ../conceptReste/laden.js (au clic seulement) ;
//   · « Funktion im Ablauf fehlt » : les Abläufe et le Stamm du Tagesbericht, lus au choix de la sorte (Leitung) ;
//   · « Büro fehlt » : la vorschau du serveur (zwilling_szenario_vorschau, etape7/stand.js reglerPorten), au clic.
//  Une lecture tombée ou refusée : « nicht gelesen », jamais le message brut, jamais un zéro. Deux colonnes heute /
//  simuliert et l'écart (WasWaereVergleich). Aucune liste déroulante, aucun champ date : des boutons et des pas (− / +).
//  Le lien vers le simulateur propre du module (Planungsassistent, Netz) reste, en second.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js"; import { chiffresEinsatzAn, STD } from "../../../lib/hotfixChiffresEinsatz1215.js";
import { DROLE_LABEL, istAdmin } from "../../../lib/roles.js"; import { kontoProfile } from "../../../lib/lohnKontoProfile.js";
import { berlinTag } from "../../../lib/dates.js";
import { BUERO_PROFILE } from "../stand.js";
import { SIM_ARTEN, simulieren, delta } from "../leitstand/simulator.js";
import { ketteVoll } from "../leitstand/kette.js";
import { WAS_WAERE_MAX_TAGE } from "../../tagesbericht/wasWaere.js";
import { AP, PB, VT, AA, NUR_SIMULIERT, wasWaereFuer, wocheFuer, optionenAusEinsaetzen, eingabenFuer, bereit } from "./wasWaereJeAnsicht.js";
import { grenzenL7An } from "../grenzenL7/schalter.js";
import { vertretungErgebnis, vertretungRechnen } from "./wasWaereRechnen.js"; import { zwillingSchnell1216An } from "../perfVitesse1216.js";   // FIX-VITESSE 1216 (AUS : rien)

const kopie = (x) => JSON.parse(JSON.stringify(x));
const zahl = (x) => (x == null ? "—" : new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 }).format(x));
const profilName = (p) => DROLE_LABEL[p] || p;

/** Les lectures réelles (au clic). Bancs et scènes : `quellen` les remplace. */
const ECHT = Object.freeze({
  async plan(heute) {
    const { conceptPlanHolen, conceptPlanCache } = await import("../conceptReste/laden.js");
    const c = conceptPlanCache();
    const d = c && Array.isArray(c.weeks) ? c : await conceptPlanHolen(heute);
    if (!d || !Array.isArray(d.weeks)) return null;
    // S5 24.12 : krank ou en congé accordé = pas « bestätigt », comme dans la Lage (397,5 ici, 375 là-bas pour la même semaine) ; lecture tombée : la semaine telle quelle
    try { const [m, { sGet }] = await Promise.all([import("../../abwesenheit/ketteAbwesend1224.js"), import("../../../lib/storage.js")]); return m.wochenMitAbwesenden(d.weeks, await m.abwesendeLesen(sGet)); } catch { return d.weeks; }
  },
  async netz() {
    const [{ ablaufRepository, ablaufGesten }, { tagesberichtRepository, istFehler }] = await Promise.all([import("../../tagesbericht/ablaufRepository.js"), import("../../tagesbericht/repository.js")]);
    const sicher = (f) => Promise.resolve().then(f).catch(() => ({ fehler: "x" }));
    const [m, s, l] = await Promise.all([sicher(() => ablaufRepository.lesen()), sicher(() => tagesberichtRepository.stammLesen()), sicher(() => ablaufGesten.liste())]);
    if (istFehler(m) || !Array.isArray(m)) return null;
    return { modelle: m, funktionen: !istFehler(s) && s && Array.isArray(s.funktionen) ? s.funktionen : null,
      zuordnungen: !istFehler(s) && s && Array.isArray(s.zuordnungen) ? s.zuordnungen : null,
      laufend: l && !istFehler(l) && Array.isArray(l.ketten) ? l.ketten : null };
  },
  async vorschau(art, eingaben) {
    const { reglerPorten } = await import("../etape7/stand.js");
    return reglerPorten().vorschau(art, eingaben);
  },
});

const CSS = `
.zww{display:flex;flex-direction:column;gap:12px;padding:14px 0 2px;border-top:1px solid var(--linie-weich);min-width:0}
.zww-kopf{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px;min-width:0}
.zww-kopf b{font-size:var(--fs-md);font-weight:700;color:var(--tinte)}
.zww-nur{display:inline-flex;align-items:center;gap:6px;font-size:var(--fs-sm);color:var(--tx-muted)}
.zww-nur::before{content:"";width:7px;height:7px;border-radius:999px;background:var(--st-info);flex:none}
.zww-seg{display:flex;flex-wrap:wrap;gap:4px;margin:0;padding:3px;list-style:none;border:1px solid var(--linie-weich);border-radius:12px;background:var(--grund);align-self:flex-start;max-width:100%;box-sizing:border-box}
.zww-seg button{min-height:32px;padding:0 12px;border:0;border-radius:9px;background:transparent;color:var(--tx-body);font:inherit;font-size:var(--fs-sm);font-weight:600;cursor:pointer}
.zww-seg button[aria-pressed=true]{background:var(--flaeche);color:var(--tinte);box-shadow:0 1px 2px color-mix(in srgb,var(--tinte) 12%,transparent)}
.zww-seg button:focus-visible,.zww-chip:focus-visible,.zww-pas button:focus-visible,.zww-los:focus-visible,.zww-link:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.zww-satz{margin:0;max-width:72ch;font-size:var(--fs-sm);line-height:1.5;color:var(--tx-body)}
.zww-koerper{display:grid;grid-template-columns:minmax(0,1fr);gap:14px 32px;align-items:start;min-width:0}
@media(min-width:1100px){.zww-koerper{grid-template-columns:minmax(16rem,24rem) minmax(0,40rem);justify-content:start}}@container (max-width:760px){.zww-koerper{grid-template-columns:minmax(0,1fr)}}
.zww-eingaben{display:flex;flex-direction:column;gap:12px;min-width:0}
.zww-felder{display:flex;flex-direction:column;gap:12px;min-width:0}
.zww-feld{display:flex;flex-direction:column;gap:6px;min-width:0}
.zww-feld>span{font-size:var(--fs-xs);font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--tx-muted)}
.zww-chips{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none}
.zww-chip{min-height:30px;padding:0 11px;border:1px solid var(--linie);border-radius:999px;background:var(--flaeche);color:var(--tx-body);font:inherit;font-size:var(--fs-sm);font-weight:600;cursor:pointer;text-align:left}
.zww-chip[aria-pressed=true]{border-color:var(--akzent);background:var(--akzent-weich);color:var(--akzent-tx)}
.zww-pas{display:inline-flex;align-items:center;gap:0;align-self:flex-start;border:1px solid var(--linie);border-radius:999px;overflow:hidden;background:var(--flaeche)}
.zww-pas button{width:34px;min-height:32px;border:0;background:transparent;color:var(--tinte);font:inherit;font-size:var(--fs-md);font-weight:700;cursor:pointer}
.zww-pas button:disabled{color:var(--tx-muted);cursor:not-allowed}
.zww-pas output{min-width:4.5rem;padding:0 6px;text-align:center;font-size:var(--fs-sm);font-weight:650;font-variant-numeric:tabular-nums;color:var(--tinte);white-space:nowrap}
.zww-reihe{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px}
.zww-los{min-height:34px;padding:0 14px;border:0;border-radius:999px;background:var(--tinte);color:var(--flaeche);font:inherit;font-size:var(--fs-sm);font-weight:650;cursor:pointer}
.zww-los:disabled{opacity:.55;cursor:not-allowed}
.zww-link{min-height:30px;padding:0 2px;border:0;background:transparent;color:var(--akzent-tx);font:inherit;font-size:var(--fs-sm);font-weight:600;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.zww-leer{margin:0;font-size:var(--fs-sm);color:var(--tx-muted)}
.zww-ergebnis{display:flex;flex-direction:column;gap:8px;padding:12px 14px;border:1px solid var(--linie-weich);border-radius:12px;background:var(--flaeche);min-width:0}
.zww-tab{display:grid;grid-template-columns:minmax(0,1fr) auto auto auto;column-gap:0;min-width:0}
.zww-tab>*{padding:8px 0;border-top:1px solid var(--linie-weich);font-size:var(--fs-sm);line-height:1.4}
.zww-tab>[role=columnheader]{border-top:0;padding-top:0;font-size:var(--fs-xs);font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--tx-muted)}
.zww-tab>[data-zahl]{padding-left:clamp(12px,2.4vw,32px);text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.zww-tab>[data-sim]{font-weight:700;color:var(--tinte)}
.zww-d{display:inline-flex;align-items:center;justify-content:flex-end;min-width:3.2rem;padding:0 7px;border-radius:999px;font-size:var(--fs-xs);font-weight:700}
.zww-d[data-ton=gut]{background:var(--st-ok-fl);color:var(--st-ok)}
.zww-d[data-ton=schlecht]{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
.zww-d[data-ton=gleich]{color:var(--tx-muted)}
.zww-meta{margin:0;font-size:var(--fs-sm);line-height:1.5;color:var(--tx-body)}
@media(pointer:coarse){.zww-seg button,.zww-chip,.zww-pas button,.zww-los{min-height:40px}}
`;

/** Deux colonnes heute / simuliert et l'écart, pour un résultat de `simulieren` / `vorschauZeilen`. */
export function WasWaereVergleich({ ergebnis }) {
  const zeilen = (ergebnis && Array.isArray(ergebnis.zeilen) ? ergebnis.zeilen : []);
  if (!zeilen.length) return <p className="zww-leer">{tt("Keine Messgröße für dieses Szenario.")}</p>;
  return (
    <div className="zww-tab" role="table" aria-label={tt("Heute und simuliert")}>
      {["Messgröße", "Heute", "Simuliert", "Δ"].map((x, i) => <span key={x} role="columnheader" data-zahl={i ? "" : undefined}>{tt(x)}</span>)}
      {zeilen.map((z) => {
        const d = delta(z);
        const ton = d == null || z.hoeherBesser == null ? "" : d === 0 ? "gleich" : (z.hoeherBesser ? d > 0 : d < 0) ? "gut" : "schlecht";
        const e = z.einheit === "h" ? (chiffresEinsatzAn() ? ` ${tt(STD)}` : " h") : "";   // hotfix:chiffres_einsatz_1215 : « Std. » (AUS : « h »)
        return [
          <span key={`${z.key}:l`} role="cell">{tt(z.profil ? profilName(z.label) : z.label)}</span>,
          <span key={`${z.key}:h`} role="cell" data-zahl="">{zahl(z.heute)}{z.heute != null ? e : ""}</span>,
          <span key={`${z.key}:s`} role="cell" data-zahl="" data-sim="">{zahl(z.simuliert)}{z.simuliert != null ? e : ""}</span>,
          <span key={`${z.key}:d`} role="cell" data-zahl=""><span className="zww-d" data-ton={ton}>{d == null ? "—" : `${d > 0 ? "+" : d < 0 ? "−" : "±"}${zahl(Math.abs(d))}`}</span></span>,
        ];
      })}
    </div>
  );
}

function Pas({ label, wert, min, max, onWert, text }) {
  return (
    <div className="zww-pas" role="group" aria-label={tt(label)}>
      <button type="button" aria-label={`${tt(label)} −1`} disabled={wert <= min} onClick={() => onWert(Math.max(min, wert - 1))}>−</button>
      <output aria-live="polite">{text(wert)}</output>
      <button type="button" aria-label={`${tt(label)} +1`} disabled={wert >= max} onClick={() => onWert(Math.min(max, wert + 1))}>+</button>
    </div>
  );
}
const Chips = ({ label, liste, an, onWahl, name = (x) => x }) => (
  <ul className="zww-chips" aria-label={tt(label)}>
    {liste.map((x) => <li key={x}><button type="button" className="zww-chip" aria-pressed={an(x)} onClick={() => onWahl(x)}>{name(x)}</button></li>)}
  </ul>
);

/**
 * @param {{ view: string, drole?: string, s?: object, go?: Function, jetzt?: string, quellen?: { plan?, netz?, vorschau?, start? } }} p
 * `quellen.start` (bancs, scènes) : { art?, woche?, weeks?, netz?, vorschau? } — l'état d'ouverture, sans attendre une lecture.
 */
export default function WasWaerePanel({ view, drole = "", s = null, go = null, jetzt = undefined, quellen = null }) {
  const eintrag = wasWaereFuer(view, { grenzen: grenzenL7An() });   // L7 (13.12) : Notation, Verlauf, Papierkorb ; AUS : hier
  const Q = { ...ECHT, ...(quellen || {}) };
  const heute = berlinTag(jetzt ? new Date(jetzt) : new Date());
  // C2-ROLLEN16 23.12. : die Abläufe liest am Server nur die Leitung (tagesbericht_ablauf_konto) — den anderen wird diese Sorte nicht angeboten
  const arten = eintrag ? eintrag.arten.filter((a) => a !== AA || !drole || !!(quellen && quellen.netz) || kontoProfile(drole).some(istAdmin)) : [];
  const st = (quellen && quellen.start) || {};
  const [art, setArt] = useState(st.art && arten.includes(st.art) ? st.art : arten[0] || null);
  const [woche, setWoche] = useState(st.woche || (eintrag && eintrag.woche) || "naechste");
  const [wahl, setWahl] = useState({});   // art → entrées modifiées
  const [weeks, setWeeks] = useState("weeks" in st ? st.weeks : undefined);   // undefined : pas lu ; null : nicht gelesen
  const [netz, setNetz] = useState("netz" in st ? st.netz : undefined);
  const [vt, setVt] = useState("vorschau" in st ? vertretungErgebnis(st.vorschau) : null);
  const [laeuft, setLaeuft] = useState(false);
  const planNoetig = art === AP || art === PB;
  useEffect(() => {
    if (!planNoetig || weeks !== undefined) return undefined;
    let lebt = true;
    Promise.resolve().then(() => Q.plan(heute)).then((w) => { if (lebt) setWeeks(Array.isArray(w) ? w : null); }, () => { if (lebt) setWeeks(null); });
    return () => { lebt = false; };
  }, [planNoetig, weeks]);   // eslint-disable-line react-hooks/exhaustive-deps -- lu une fois
  useEffect(() => {
    if (art !== AA || netz !== undefined) return undefined;
    let lebt = true;
    Promise.resolve().then(() => Q.netz()).then((n) => { if (lebt) setNetz(n && Array.isArray(n.modelle) ? n : null); }, () => { if (lebt) setNetz(null); });
    return () => { lebt = false; };
  }, [art, netz]);   // eslint-disable-line react-hooks/exhaustive-deps -- lu une fois
  const week = useMemo(() => (Array.isArray(weeks) ? wocheFuer(weeks, heute, woche) : null), [weeks, heute, woche]);
  const optionen = useMemo(() => (week ? optionenAusEinsaetzen(ketteVoll([kopie(week)], { vorschau: true }).einsaetze) : { funktionen: [], baustellen: [] }), [week]);
  const netzFunktionen = useMemo(() => (netz && Array.isArray(netz.funktionen) ? netz.funktionen.filter((f) => f && f.id && !f.archiviert && !f.archiviert_am) : []), [netz]);
  const w = eingabenFuer(art, wahl[art], { optionen, beste: s && s.beste, drole, eintrag, funktionenNetz: netzFunktionen });
  const setW = (x) => { setWahl({ ...wahl, [art]: { ...(wahl[art] || {}), ...x } }); if (art === VT) setVt(null); };
  // le simulateur commun, sur une COPIE (une semaine, quelques millisecondes) : rien de ce que l'écran tient n'est touché
  const rechnen = () => ((art === AP || art === PB) ? (week && bereit(w) ? simulieren(art, w, { week: kopie(week) }) : null) : art === AA ? (netz && bereit(w) ? simulieren(AA, w, { netz: { ...kopie(netz), heute } }) : null) : null); const schnell1216 = zwillingSchnell1216An(); const wSig1216 = schnell1216 ? JSON.stringify(w === undefined ? null : w) : "";   // FIX-VITESSE 1216 (perf:zwilling_schnell_1216) : la simulation (copie profonde de la semaine) une fois par entrée, pas à chaque rendu de la bande ; la clé de mémo = la sorte, la semaine, le réseau, le jour et les entrées (au contenu). AUS : chaque rendu.
  const lokal1216 = useMemo(() => (schnell1216 ? rechnen() : undefined), [schnell1216, art, week, netz, heute, wSig1216]); const lokal = schnell1216 ? lokal1216 : rechnen();   // eslint-disable-line react-hooks/exhaustive-deps -- w au contenu (wSig1216)
  const ergebnis = art === VT ? vt : lokal;
  const betroffen = !ergebnis ? [] : Array.isArray(ergebnis.betroffen) && ergebnis.betroffen.length ? ergebnis.betroffen : art === VT ? (w.abwesend || []) : [];
  if (!eintrag || !arten.length) return null;
  const vtRechnen = async () => {
    setLaeuft(true);
    try { setVt(await vertretungRechnen(Q.vorschau, w.abwesend)); } finally { setLaeuft(false); }
  };
  const maxAnzahl = Math.max(1, Math.min(20, ((optionen.funktionen.find((f) => f.name === w.funktion) || {}).personen) || 1));
  const satzArt = (SIM_ARTEN.find((a) => a.key === art) || {}).satz;
  const lohn = s && s.schutz === "lohn";
  let leer = null;
  if (planNoetig && weeks === undefined) leer = "Der Wochenplan wird gelesen …";
  else if (planNoetig && weeks === null) leer = "Der Wochenplan ist nicht gelesen — nichts simuliert.";
  else if (planNoetig && !week) leer = woche === "diese" ? "Für diese Woche ist kein Plan angelegt." : "Für die nächste Woche ist kein Plan angelegt.";
  else if (art === AP && !optionen.funktionen.length) leer = "In dieser Woche ist niemand mit Funktion geplant.";
  else if (art === PB && !optionen.baustellen.length) leer = "In dieser Woche ist keine Baustelle geplant.";
  else if (art === AA && netz === undefined) leer = "Die Abläufe werden gelesen …";
  else if (art === AA && netz === null) leer = "Die Abläufe sind nicht gelesen — nichts simuliert.";
  else if (art === AA && !netzFunktionen.length) leer = "Die Funktionen des Netzes sind nicht gelesen — nichts simuliert.";
  return (
    <div className="zww" data-anker="zwilling.was-waere" data-geste="was-waere-panel" data-view={view} role="region" aria-label={tt("Was wäre wenn?")}>
      <style>{CSS}</style>
      <div className="zww-kopf"><b>{tt("Was wäre wenn?")}</b><span className="zww-nur" data-nur-simuliert="">{tt(NUR_SIMULIERT)}</span></div>
      {arten.length > 1 ? (
        <div className="zww-seg" role="group" aria-label={tt("Szenario")}>
          {arten.map((a) => <button key={a} type="button" aria-pressed={art === a} data-art={a} onClick={() => setArt(a)}>{tt((SIM_ARTEN.find((x) => x.key === a) || { label: a }).label)}</button>)}
        </div>
      ) : null}
      <p className="zww-satz">{tt(satzArt)} {tt(eintrag.warum)}</p>
      <div className="zww-koerper">
      <div className="zww-eingaben">
      <div className="zww-felder">
        {planNoetig ? (
          <div className="zww-feld"><span>{tt("Woche")}</span>
            <div className="zww-seg" role="group" aria-label={tt("Woche")}>
              {[["diese", "Diese Woche"], ["naechste", "Nächste Woche"]].map(([k, l]) => <button key={k} type="button" aria-pressed={woche === k} data-woche={k} onClick={() => setWoche(k)}>{tt(l)}</button>)}
            </div>
          </div>
        ) : null}
        {art === AP && !leer ? (
          <>
            <div className="zww-feld"><span>{tt("Funktion")}</span><Chips label="Funktion" liste={optionen.funktionen.map((f) => f.name)} an={(x) => x === w.funktion} onWahl={(x) => setW({ funktion: x, anzahl: 1 })} /></div>
            <div className="zww-feld"><span>{tt("Wie viele fallen aus")}</span><Pas label="Anzahl" wert={Math.min(Number(w.anzahl) || 1, maxAnzahl)} min={1} max={maxAnzahl} onWert={(n) => setW({ anzahl: n })} text={(n) => `${n} ${tt(n === 1 ? "Person" : "Personen")}`} /></div>
          </>
        ) : null}
        {art === PB && !leer ? <div className="zww-feld"><span>{tt("Baustelle ruht")}</span><Chips label="Baustelle" liste={optionen.baustellen} an={(x) => x === w.baustelle} onWahl={(x) => setW({ baustelle: x })} /></div> : null}
        {art === VT ? <div className="zww-feld"><span>{tt("Wer fehlt")}</span><Chips label="Abwesend" liste={BUERO_PROFILE} name={(p) => tt(profilName(p))} an={(p) => (w.abwesend || []).includes(p)} onWahl={(p) => setW({ abwesend: (w.abwesend || []).includes(p) ? w.abwesend.filter((x) => x !== p) : [...(w.abwesend || []), p] })} /></div> : null}
        {art === AA && !leer ? (
          <>
            <div className="zww-feld"><span>{tt("Funktion fehlt")}</span><Chips label="Funktion" liste={netzFunktionen.map((f) => f.id)} name={(id) => (netzFunktionen.find((f) => f.id === id) || {}).name || id} an={(x) => x === w.funktionId} onWahl={(x) => setW({ funktionId: x })} /></div>
            <div className="zww-feld"><span>{tt("Ab wann")}</span><Pas label="Ab Tag" wert={Number(w.abTag) || 0} min={0} max={30} onWert={(n) => setW({ abTag: n })} text={(n) => (n === 0 ? tt("ab heute") : `${tt("in")} ${n} ${tt(n === 1 ? "Tag" : "Tagen")}`)} /></div>
            <div className="zww-feld"><span>{tt("Wie lange")}</span><Pas label="Dauer" wert={Number(w.tage) || 5} min={1} max={Math.min(30, WAS_WAERE_MAX_TAGE)} onWert={(n) => setW({ tage: n })} text={(n) => `${n} ${tt(n === 1 ? "Tag" : "Tage")}`} /></div>
          </>
        ) : null}
      </div>
      {art === VT ? <div className="zww-reihe"><button type="button" className="zww-los" data-geste="was-waere-rechnen" disabled={laeuft || !bereit(w)} title={!bereit(w) ? tt("Zuerst wählen, wer fehlt.") : undefined} onClick={vtRechnen}>{tt(laeuft ? "Wird gelesen …" : "Durchspielen")}</button></div> : null}
      {leer ? <p className="zww-leer" role="status">{tt(leer)}</p> : null}
      </div>
      {!leer && ergebnis ? (
        <section className="zww-ergebnis" data-anker="zwilling.was-waere.ergebnis" data-art={art} aria-label={tt("Ergebnis")}>
          {ergebnis.fehler ? <p className="zww-leer" role="status">{tt(ergebnis.grund || "Nicht gelesen — nichts simuliert.")}</p> : (
            <>
              <WasWaereVergleich ergebnis={ergebnis} />
              {ergebnis.satz ? <p className="zww-meta">{tt(ergebnis.satz)}</p> : null}
              {!lohn && betroffen.length ? <p className="zww-meta">{tt(art === VT ? "Fehlt" : "Betroffen")}: {betroffen.map((b) => (art === VT ? tt(profilName(b)) : b)).join(", ")}</p> : null}
            </>
          )}
        </section>
      ) : null}
      </div>
      {eintrag.hinweis ? <p className="zww-meta">{tt(eintrag.hinweis)}</p> : null}
      {s && s.simulator ? <div className="zww-reihe"><button type="button" className="zww-link" data-geste="was-waere-wenn" onClick={() => { if (typeof go === "function") go(s.simulator.view); }}>{tt(s.simulator.text)}</button></div> : null}
    </div>
  );
}
