// ============================================================
//  PLANSPIEL · C2-PS-KONZEPT-KRISE P1 (21.12.2026) — la section « Krise durchspielen » du lieu « Störungen » (concept V2 ch. 9).
//  Chargée à la demande par le pied host/pied1221/konzeptKrise.js (clé planspiel:konzept_krise_1221 AUS : jamais chargée).
//  Le geste « Krise durchspielen » calcule (host/konzeptKriseModell1221.js, moteurs existants, sur une COPIE de la semaine lue
//  par l'app) ; le résultat s'affiche ici ET sur la ville : le lieu « Störungen » et les maisons des Baustellen de la nuit la plus
//  tendue reçoivent une marque (attribut data-krise-1221 + un style posé une fois), « nur durchgespielt », retirée par
//  « Markierung entfernen ». Rien n'est écrit en base, rien n'est envoyé. Aucune liste déroulante.
// ============================================================
import { useEffect, useState } from "react";
import { appStand } from "../../v2/anschluss/appStand.js";
import { betragRolle } from "../../v2/ansicht/inverse/reelSchalter.js";
import { kriseDurchspielen, BAND, NICHT_GELESEN } from "./konzeptKriseModell1221.js";
import { stadtHalten, stadtLeeren, stadtMarke, stadtZeigen } from "./krisenStadt1221.js";
import { krise1640An, durchgespieltEreignis, wahlEreignis, probeBild1640 } from "./kriseProbe1640.js";
import { kriseFinanzendeAn } from "./kriseFinanzende1222.js";   // C2-KONZEPT · ch. 9 fin financière (planspiel:krise_finanzende_1222 ; AUS : rien de plus)
import { neuAbAn } from "./konzeptNeuAB1221.js";   // P4 · §7.7 (planspiel:konzept_neu_ab_1221 ; AUS : rien de plus)   // P2 · §9.5 §9.6 (planspiel:konzept_krise_1640_1221 ; AUS : rien de plus)

const CSS = `
.ps1215 .pkk,.pkk{display:flex;flex-direction:column;gap:.75rem;margin-top:1rem;padding:.75rem;border:1px solid var(--ps-rand,#1D3549);border-radius:1rem;background:var(--pl-glas,rgba(7,16,24,.72));color:var(--tinte,#F2F7FA)}
.pkk h2{margin:0;font-size:var(--fs-lg,0.9375rem);font-weight:700}
.pkk h3{margin:0;font-size:var(--fs-md,0.875rem);font-weight:700}
.pkk p{margin:0;font-size:var(--fs-md,0.875rem);line-height:1.4;color:var(--tx-body,#B9CEDC)}
.pkk .pkk-band{font-weight:600;color:#F2A33A}
.pkk .pkk-knoepfe{display:flex;flex-wrap:wrap;gap:.5rem}
.pkk .pkk-knoepfe button,.pkk button{min-height:2.75rem;padding:0 1rem;border:1px solid var(--ps-rand,#1D3549);border-radius:62.5rem;background:transparent;color:var(--tinte,#F2F7FA);font:inherit;font-size:var(--fs-md,0.875rem);cursor:pointer}
.pkk button[data-geste="krise-1221"],.pkk button[aria-pressed=true]{border-color:#F2A33A;font-weight:700}
.pkk button:focus-visible{outline:.125rem solid var(--akzent,#5BC0EB);outline-offset:.125rem}
.pkk ul{margin:0;padding-left:1.25rem;font-size:var(--fs-md,0.875rem);color:var(--tx-body,#B9CEDC)}
.pkk .pkk-plaene{display:grid;grid-template-columns:repeat(auto-fit,minmax(13rem,1fr));gap:.5rem}
.pkk .pkk-plan{display:flex;flex-direction:column;gap:.25rem;padding:.625rem;border:1px solid var(--ps-rand,#1D3549);border-radius:.75rem}
.pkk .pkk-plan b,.pkk .pkk-plan span{font-size:var(--fs-md,0.875rem);line-height:1.35}
.pkk .pkk-plan b{color:var(--tinte,#F2F7FA)}
.pkk .pkk-plan[data-haelt="nein"]{border-color:#E5484D}
.pkk .pkk-plan[data-haelt="ja"]{border-color:#3FB37F}
.pkk [data-nicht-gelesen]{font-style:italic}
`;
const heuteBerlin = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

export function KonzeptKrise({ stand: standVon = undefined, heute: heuteVon = undefined, rolle: rolleVon = undefined, rechnen = kriseDurchspielen, start = null, zurStadt = null, uhr = () => Date.now() }) {
  const [r, setR] = useState(start);
  const an1640 = krise1640An();
  const [chronik, setChronik] = useState([]);
  const [wahl, setWahl] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const [markiert, setMarkiert] = useState(() => (stadtMarke() ? -1 : 0));
  const los = () => {
    setLaeuft(true);
    setTimeout(() => {
      let x;
      try {
        const stand = standVon === undefined ? appStand() : standVon;
        x = rechnen(stand, { heute: heuteVon || heuteBerlin(), rolle: rolleVon === undefined ? betragRolle() : rolleVon });
      } catch { x = { gelesen: false, grund: `${NICHT_GELESEN}: die Simulation konnte nicht rechnen.` }; }
      setR(x); setLaeuft(false);
      setMarkiert(x && x.gelesen ? stadtHalten(x.stadt.baustellen) : 0);
      if (an1640) { setWahl(null); setChronik((c) => [...c, durchgespieltEreignis(x, uhr())]); }
    }, 0);
  };
  const leeren = () => { stadtLeeren(); setMarkiert(0); };
  return (
    <section className="pkk" data-planspiel-krise-1221="" aria-label="Krise durchspielen">
      <style>{CSS}</style>
      <h2>Krise durchspielen · drei Pläne</h2>
      <p>Die engste Nacht der Woche wird als Krise genommen: Was fehlt, was der Plan verstehen muss, drei Pläne zum Vergleich und welcher Plan eine Absage aushält. Gerechnet wird mit einer Kopie der gelesenen Woche.</p>
      <p className="pkk-band" data-band="">{BAND}</p>
      <div className="pkk-knoepfe">
        <button type="button" data-geste="krise-1221" onClick={los} disabled={laeuft}>{laeuft ? "rechnet …" : r ? "Neu durchspielen" : "Krise durchspielen"}</button>
        {markiert !== 0 && typeof zurStadt === "function" ? <button type="button" data-geste="krise-1221-karte" onClick={() => { zurStadt(); setTimeout(() => stadtZeigen(), 300); }}>Auf der Karte zeigen</button> : null}
        {markiert !== 0 ? <button type="button" data-geste="krise-1221-leeren" onClick={leeren}>Markierung auf der Karte entfernen</button> : null}
      </div>
      <div aria-live="polite">
        {r && !r.gelesen ? <p data-nicht-gelesen="" data-ergebnis="nicht-gelesen">{r.grund}</p> : null}
        {r && r.gelesen ? (an1640 ? <Ergebnis r={r} markiert={markiert} wahl={wahl} onWahl={(p) => {
          const vorher = (r.plaene.find((x) => x.key === wahl) || {}).titel || null;
          setWahl(p.key); setChronik((c) => [...c, wahlEreignis(p, vorher, uhr())]);
          if (stadtMarke()) setMarkiert(stadtHalten(r.stadt.baustellen, { etikett: `Plan „${p.titel}“ · Probe` }));
        }} /> : <Ergebnis r={r} markiert={markiert} />) : null}
        {an1640 && r && r.gelesen ? <Probe1640 bild={probeBild1640(r, wahl, chronik)} chronik={chronik} /> : null}
        {an1640 ? <EchtesDossier /> : null}
        {neuAbAn() ? <NeuAB /> : null}
        {kriseFinanzendeAn() ? <Finanzende baustellen={r && r.gelesen ? r.stadt.baustellen : []} rolle={rolleVon === undefined ? betragRolle() : rolleVon} /> : null}
      </div>
    </section>
  );
}

export function Ergebnis({ r, markiert, wahl = null, onWahl = null }) {
  return (
    <div className="pkk" data-ergebnis="gelesen" style={{ marginTop: 0 }}>
      <h3>1 · Ausgangslage</h3>
      <p data-ausgang={r.ausgang.datum || ""}>{r.ausgang.text}</p>
      <h3>2 · Was der Plan verstehen muss</h3>
      {r.verstehen.length ? <ul data-verstehen="">{r.verstehen.map((v) => <li key={v.funktion}>{v.text}</li>)}</ul> : <p data-nicht-gelesen="">{NICHT_GELESEN}</p>}
      {r.goulot ? <p>{r.goulot}</p> : null}
      <h3>3 · Drei Pläne im Vergleich</h3>
      {r.satz ? <p>{r.satz}</p> : null}
      {r.plaene.length ? (
        <div className="pkk-plaene" data-plaene={r.plaene.length}>
          {r.plaene.map((p) => (
            <div key={p.key} className="pkk-plan" data-plan={p.key} data-fehlt={p.fehlt ? "" : undefined} data-haelt={p.haelt == null ? "offen" : p.haelt ? "ja" : "nein"}>
              <b>{p.titel}</b>
              <span>Stand: {p.zustandText}</span>
              {p.fehlt ? <span data-nicht-gelesen="">{p.text}</span> : <>
                <span>{p.stunden} möglich, wenn bestätigt</span>
                <span>Kosten: <span data-kosten="">{p.kosten}</span>{p.mehr && p.mehr !== "Referenz" ? ` · ${p.mehr}` : ""}</span>
                {p.haelt != null ? <span>{p.haelt ? "Hält die Absage aus" : "Hält die Absage nicht aus"}</span> : null}
                {typeof onWahl === "function" ? <button type="button" data-geste="krise-1640-wahl" data-wahl={p.key} aria-pressed={wahl === p.key} onClick={() => onWahl(p)}>{wahl === p.key ? "Gewählt (nur Probe)" : "Diesen Plan wählen (Probe)"}</button> : null}
              </>}
            </div>
          ))}
        </div>
      ) : <p data-nicht-gelesen="">{NICHT_GELESEN}: keine Schicht in dieser Woche</p>}
      {r.betraegeVerborgen ? <p>Beträge nur für die Geschäftsführung sichtbar.</p> : null}
      <h3>4 · Belastungsprobe</h3>
      <p data-stoerung="">{r.stoerung ? `${r.stoerung} Jeder Plan ist oben markiert: hält er die Absage aus oder nicht.` : "Keine Störung vorzuschlagen: nichts geprüft."}</p>
      {r.hinweise.map((h) => <p key={h}>{h}</p>)}
      <p data-nicht-gelesen="">{NICHT_GELESEN}: {r.nichtGelesen.length ? r.nichtGelesen.join(", ") : "—"}</p>
      <p data-stadt-marke={markiert}>{markiert > 0 ? `Auf der Karte markiert: „Störungen“${r.stadt.baustellen.length ? ` und die Baustellen der Nacht (${r.stadt.baustellen.join(", ")})` : ""}.` : "Auf der Karte: keine Markierung gesetzt."}</p>
    </div>
  );
}

// ---- P2 · §9.5 §9.6 (planspiel:konzept_krise_1640_1221) ----
export function Probe1640({ bild, chronik = [] }) {
  return (
    <div className="pkk" data-krise-1640="" style={{ marginTop: 0 }}>
      <h3>5 · Entscheidung um 16:40 (Probe)</h3>
      {!bild ? <p data-nicht-gewaehlt="">Wähle oben einen Plan: dann steht hier, was schon erreicht ist, was offen ist und was ein Rückzug jetzt kostet.</p> : <>
        <p><b>{bild.kopf}</b></p>
        <p>{bild.unter}</p>
        <div className="pkk-plaene">
          <div className="pkk-plan" data-spalte="erreicht"><b>Schon erreicht</b>{bild.erreicht.map((t) => <span key={t}>{t}</span>)}</div>
          <div className="pkk-plan" data-spalte="offen"><b>Offen</b>{bild.offen.map((t) => <span key={t}>{t}</span>)}</div>
          <div className="pkk-plan" data-spalte="rueckzug"><b>Rückzug jetzt</b><span>{bild.rueckzug}</span></div>
        </div>
        <p data-kosten-1640="">Seit der ersten Entscheidung: {bild.kosten.seitErster} · jetzt noch vermeidbar: {bild.kosten.vermeidbar}.</p>
        <p>{bild.kosten.satz}</p>
      </>}
      <h3>6 · Chronik dieser Probe</h3>
      {chronik.length ? <ul data-chronik="">{chronik.map((e, i) => <li key={i} data-art={e.art}><b>{e.zeit}</b> · {e.text}</li>)}</ul> : <p>Noch nichts geschehen.</p>}
    </div>
  );
}

let ECHT = null;
/** Le vrai écran de 16:40 (v2/ansicht/kriseEcht/KriseEcht1640.jsx) : chargé seulement au geste, monté tel quel (lecture seule). */
export function EchtesDossier({ laden = () => import("../../v2/ansicht/kriseEcht/KriseEcht1640.jsx") }) {
  const [K, setK] = useState(() => ECHT);
  const [fehler, setFehler] = useState(false);
  const holen = () => { laden().then((m) => { ECHT = m.KriseEcht1640; setK(() => ECHT); }, () => setFehler(true)); };
  return (
    <div className="pkk" data-krise-echt-1221="" style={{ marginTop: 0 }}>
      <h3>7 · Ein echtes Entscheidungsdossier</h3>
      <p>Dieselbe Ansicht für eine Entscheidung, die wirklich getroffen wurde: Chronik, Offenes, Rückzug, Belastungsprobe. Nur lesen.</p>
      {K ? <K /> : fehler ? <p data-nicht-gelesen="">nicht gelesen: die Ansicht konnte nicht geladen werden.</p>
        : <div className="pkk-knoepfe"><button type="button" data-geste="krise-1640-echt" onClick={holen}>Echte Dossiers lesen</button></div>}
    </div>
  );
}

// ---- P4 · §7.7 (planspiel:konzept_neu_ab_1221) ----
let NEU = null;
/** Les variantes A et B (host/NeuAB1221.jsx : chargé au geste, modèle existant de la carte « Neue Baustelle »). */
export function NeuAB({ laden = () => import("./NeuAB1221.jsx") }) {
  const [K, setK] = useState(() => NEU);
  const [fehler, setFehler] = useState(false);
  const holen = () => { laden().then((m) => { NEU = m.default; setK(() => NEU); }, () => setFehler(true)); };
  return (
    <div className="pkk" data-neu-ab-1221="" style={{ marginTop: 0 }}>
      <h3>8 · Neuer Auftrag: Variante A und B</h3>
      <p>Eine neue Baustelle in dieser Woche, zweimal durchgespielt: links Variante A, rechts Variante B (anderes Team, fester oder verhandelbarer Termin, mehr Tage). Jede Spalte zeigt, wie viele Stunden wirklich bereit wären. Der Wochenplan bleibt unverändert.</p>
      {K ? <K /> : fehler ? <p data-nicht-gelesen="">nicht gelesen: die Ansicht konnte nicht geladen werden.</p>
        : <div className="pkk-knoepfe"><button type="button" data-geste="neu-ab" onClick={holen}>Variante A und B vergleichen</button></div>}
    </div>
  );
}

// ---- C2-KONZEPT · ch. 9 fin financière (planspiel:krise_finanzende_1222) ----
let FIN = null;
/** La partie 9 (host/KriseFinanzende1222.jsx) : chargée à l'affichage, seulement clé AN. */
export function Finanzende({ baustellen = [], rolle = null, laden = () => import("./KriseFinanzende1222.jsx") }) {
  const [K, setK] = useState(() => FIN);
  const [fehler, setFehler] = useState(false);
  useEffect(() => { if (!K) laden().then((m) => { FIN = m.default; setK(() => FIN); }, () => setFehler(true)); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  if (fehler) return <div className="pkk" data-krise-finanzende-1222="" style={{ marginTop: 0 }}><p data-nicht-gelesen="">nicht gelesen: die Ansicht konnte nicht geladen werden.</p></div>;
  return K ? <K baustellen={baustellen} rolle={rolle} /> : null;
}
