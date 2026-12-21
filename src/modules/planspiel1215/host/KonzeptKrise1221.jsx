// ============================================================
//  PLANSPIEL · C2-PS-KONZEPT-KRISE P1 (21.12.2026) — la section « Krise durchspielen » du lieu « Störungen » (concept V2 ch. 9).
//  Chargée à la demande par le pied host/pied1221/konzeptKrise.js (clé planspiel:konzept_krise_1221 AUS : jamais chargée).
//  Le geste « Krise durchspielen » calcule (host/konzeptKriseModell1221.js, moteurs existants, sur une COPIE de la semaine lue
//  par l'app) ; le résultat s'affiche ici ET sur la ville : le lieu « Störungen » et les maisons des Baustellen de la nuit la plus
//  tendue reçoivent une marque (attribut data-krise-1221 + un style posé une fois), « nur durchgespielt », retirée par
//  « Markierung entfernen ». Rien n'est écrit en base, rien n'est envoyé. Aucune liste déroulante.
// ============================================================
import { useState } from "react";
import { appStand } from "../../v2/anschluss/appStand.js";
import { betragRolle } from "../../v2/ansicht/inverse/reelSchalter.js";
import { kriseDurchspielen, BAND, NICHT_GELESEN } from "./konzeptKriseModell1221.js";
import { stadtHalten, stadtLeeren, stadtMarke, stadtZeigen } from "./krisenStadt1221.js";

const CSS = `
.ps1215 .pkk,.pkk{display:flex;flex-direction:column;gap:.75rem;margin-top:1rem;padding:.75rem;border:1px solid var(--ps-rand,#1D3549);border-radius:1rem;background:var(--pl-glas,rgba(7,16,24,.72));color:var(--tinte,#F2F7FA)}
.pkk h2{margin:0;font-size:var(--fs-lg,0.9375rem);font-weight:700}
.pkk h3{margin:0;font-size:var(--fs-md,0.875rem);font-weight:700}
.pkk p{margin:0;font-size:var(--fs-md,0.875rem);line-height:1.4;color:var(--tx-body,#B9CEDC)}
.pkk .pkk-band{font-weight:600;color:#F2A33A}
.pkk .pkk-knoepfe{display:flex;flex-wrap:wrap;gap:.5rem}
.pkk .pkk-knoepfe button,.pkk button{min-height:2.75rem;padding:0 1rem;border:1px solid var(--ps-rand,#1D3549);border-radius:62.5rem;background:transparent;color:var(--tinte,#F2F7FA);font:inherit;font-size:var(--fs-md,0.875rem);cursor:pointer}
.pkk button[data-geste="krise-1221"]{border-color:#F2A33A;font-weight:700}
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

export function KonzeptKrise({ stand: standVon = undefined, heute: heuteVon = undefined, rolle: rolleVon = undefined, rechnen = kriseDurchspielen, start = null, zurStadt = null }) {
  const [r, setR] = useState(start);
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
        {r && r.gelesen ? <Ergebnis r={r} markiert={markiert} /> : null}
      </div>
    </section>
  );
}

export function Ergebnis({ r, markiert }) {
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
