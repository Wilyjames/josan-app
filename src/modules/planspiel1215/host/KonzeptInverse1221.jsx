// ============================================================
//  PLANSPIEL · C2-PS-KONZEPT-KRISE P3 (21.12.2026) — la section « Vom Ziel her rechnen » du lieu « Der Zwilling » (concept
//  V2 ch. 8). Chargée à la demande par host/pied1221/konzeptInverse.js (clé planspiel:konzept_inverse_1221 AUS : jamais chargée).
//  Cinq parties, chacune avec SON geste (aucune liste déroulante) ; calcul sur une COPIE de la semaine lue par l'app
//  (host/konzeptInverseModell1221.js, moteurs existants). La fragilité marque la ville (host/krisenStadt1221.js : le lieu
//  « Der Zwilling » et les Baustellen qui tiennent à une seule personne, « Einzelpunkt · Probe »). Rien n'est écrit en base.
// ============================================================
import { lazy, Suspense, useState } from "react";
import { appStand } from "../../v2/anschluss/appStand.js";
import { betragRolle } from "../../v2/ansicht/inverse/reelSchalter.js";
import { fristenEchtLesen } from "../../v2/ansicht/fristen/fristenEcht.js";
import { verlaufAkteur } from "../../../lib/akteurKarte.js";
import { zielSuchen, fragilitaet, fristen, strategie, REIHENFOLGE, BAND, NICHT_GELESEN } from "./konzeptInverseModell1221.js";
import { stadtHalten, stadtLeeren, stadtMarke, stadtZeigen } from "./krisenStadt1221.js";
import { INVERSE_ORT } from "./konzeptInverse1221.js";
import { planKonzeptAn } from "./plan1222/tor.js"; import { Pruefzeile, vorschlagAus } from "../../v2/anschluss/endpruefung1222.js";   // AU-6.23 : la vérification finale commune

const Zwilling = lazy(() => import("./plan1222/optimum/Zwilling.jsx"));   // PLAN 22.12 (clé planspiel:plan_konzept_1222 ; AUS : jamais chargé)

const CSS = `
.pki{display:flex;flex-direction:column;gap:.75rem;margin-top:1rem;padding:.75rem;border:1px solid var(--ps-rand,#1D3549);border-radius:1rem;background:var(--pl-glas,rgba(7,16,24,.72));color:var(--tinte,#F2F7FA)}
.pki h2{margin:0;font-size:var(--fs-lg,0.9375rem);font-weight:700}
.pki h3{margin:0;font-size:var(--fs-md,0.875rem);font-weight:700}
.pki p,.pki li,.pki span{font-size:var(--fs-md,0.875rem);line-height:1.4;color:var(--tx-body,#B9CEDC)}
.pki p{margin:0}
.pki ul,.pki ol{margin:0;padding-left:1.25rem}
.pki .pki-band{font-weight:600;color:#F2A33A}
.pki .pki-teil{display:flex;flex-direction:column;gap:.5rem;padding:.625rem;border:1px solid var(--ps-rand,#1D3549);border-radius:.75rem}
.pki .pki-knoepfe{display:flex;flex-wrap:wrap;gap:.5rem}
.pki .pki-knoepfe button{min-height:2.75rem;padding:0 1rem;border:1px solid var(--ps-rand,#1D3549);border-radius:62.5rem;background:transparent;color:var(--tinte,#F2F7FA);font:inherit;font-size:var(--fs-md,0.875rem);cursor:pointer}
.pki .pki-knoepfe button[aria-pressed=true],.pki .pki-knoepfe button[data-haupt]{border-color:#F2A33A;font-weight:700}
.pki .pki-knoepfe button:focus-visible{outline:.125rem solid var(--akzent,#5BC0EB);outline-offset:.125rem}
.pki b{color:var(--tinte,#F2F7FA)}
.pki [data-nicht-gelesen]{font-style:italic}
`;
const heuteBerlin = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const profilVon = () => { try { const a = verlaufAkteur(); return (a && a.drole) || null; } catch { return null; } };
const spaeter = (f) => setTimeout(f, 0);

export function KonzeptInverse({ stand: standVon = undefined, heute: heuteVon = undefined, rolle: rolleVon = undefined, profil: profilIn = undefined, zurStadt = null, start = {}, fristenLesen = fristenEchtLesen, planAn = planKonzeptAn }) {
  const lies = () => (standVon === undefined ? appStand() : standVon);
  const heute = () => heuteVon || heuteBerlin();
  const rolle = () => (rolleVon === undefined ? betragRolle() : rolleVon);
  const [ziel, setZiel] = useState(start.ziel || null);
  const [mitStoerung, setMitStoerung] = useState(true);
  const [frag, setFrag] = useState(start.frag || null);
  const [fr, setFr] = useState(start.fristen || null);
  const [strat, setStrat] = useState(start.strat || null);
  const [horizont, setHorizont] = useState(30);
  const [laeuft, setLaeuft] = useState("");
  const [markiert, setMarkiert] = useState(() => (stadtMarke() ? -1 : 0));
  const zielRechnen = (m = mitStoerung) => { setLaeuft("ziel"); spaeter(() => { setZiel(zielSuchen(lies(), { heute: heute(), mitStoerung: m, rolle: rolle() })); setLaeuft(""); }); };
  const fragRechnen = () => { setLaeuft("frag"); spaeter(() => {
    const f = fragilitaet(lies(), { heute: heute(), profil: profilIn === undefined ? profilVon() : profilIn });
    setFrag(f); setLaeuft("");
    setMarkiert(f.gelesen ? stadtHalten(f.baustellen, { ort: INVERSE_ORT, etikett: f.zeilen.length ? "Einzelpunkte · Probe" : "Ziel · Probe", bauEtikett: "Einzelpunkt · Probe" }) : 0);
  }); };
  const stratRechnen = (h = horizont) => { setLaeuft("strat"); spaeter(() => { setStrat(strategie(lies(), { heute: heute(), horizontTage: h, rolle: rolle() })); setLaeuft(""); }); };
  return (
    <section className="pki" data-planspiel-inverse-1221="" aria-label="Vom Ziel her rechnen">
      <style>{CSS}</style>
      <h2>Vom Ziel her rechnen · Widerstandskraft</h2>
      <p>Nicht „was passiert, wenn ich das tue?“, sondern „was muss ich tun, damit das Ziel hält?“. Gerechnet wird mit einer Kopie der gelesenen Woche.</p>
      <p className="pki-band" data-band="">{BAND}</p>
      {planAn() ? <Suspense fallback={<p role="status">wird geladen …</p>}><Zwilling zurStadt={zurStadt} /></Suspense> : null}

      <div className="pki-teil" data-teil="8-1">
        <h3>1 · Ziel suchen (vom Ergebnis her)</h3>
        <div className="pki-knoepfe">
          <button type="button" data-haupt="" data-geste="inverse-ziel" disabled={laeuft === "ziel"} onClick={() => zielRechnen()}>{laeuft === "ziel" ? "rechnet …" : ziel ? "Neu suchen" : "Ziel suchen"}</button>
          {ziel && ziel.gelesen && ziel.stoerungMoeglich ? <>
            <button type="button" data-geste="inverse-stoerung-an" aria-pressed={mitStoerung} onClick={() => { setMitStoerung(true); zielRechnen(true); }}>mit Absage in der engsten Nacht</button>
            <button type="button" data-geste="inverse-stoerung-aus" aria-pressed={!mitStoerung} onClick={() => { setMitStoerung(false); zielRechnen(false); }}>ohne diese Störung</button>
          </> : null}
        </div>
        {ziel && !ziel.gelesen ? <p data-nicht-gelesen="">{ziel.grund}</p> : null}
        {ziel && ziel.gelesen ? <>
          <p><b>Auftrag</b></p>
          <ul data-mandat="">{ziel.mandat.map((t) => <li key={t}>{t}</li>)}</ul>
          {ziel.satz ? <p>{ziel.satz}</p> : null}
        </> : null}
      </div>

      <div className="pki-teil" data-teil="8-2">
        <h3>2 · Reihenfolge beim Abwägen</h3>
        <ol data-reihenfolge="">{REIHENFOLGE.map((t) => <li key={t}>{t}</li>)}</ol>
        {ziel && ziel.gelesen ? (ziel.varianten.length ? (
          <ul data-varianten="">{ziel.varianten.map((v) => (
            <li key={v.key} data-variante={v.key}><b>{v.platz}. {v.titel}</b> · {v.zustand} · {v.stunden} möglich, wenn bestätigt · Kosten: {v.kosten}{v.haelt == null ? "" : v.haelt ? " · hält die Absage aus" : " · hält die Absage nicht aus"}{v.zuteilungen ? <Suspense fallback={null}><Pruefzeile vorschlag={{ besetzung: vorschlagAus(v) }} /></Suspense> : null}</li>
          ))}</ul>) : <p data-nicht-gelesen="">{NICHT_GELESEN}: keine Schicht in dieser Woche</p>) : <p>Erst oben „Ziel suchen“: dann stehen die Pläne hier in dieser Reihenfolge.</p>}
        {ziel && ziel.gelesen ? ziel.hinweise.map((h) => <p key={h}>{h}</p>) : null}
        {ziel && ziel.gelesen ? <p data-nicht-gelesen="">{NICHT_GELESEN}: {ziel.nichtGelesen.length ? ziel.nichtGelesen.join(", ") : "—"}</p> : null}
      </div>

      <div className="pki-teil" data-teil="8-3">
        <h3>3 · Wie zerbrechlich ist die Woche?</h3>
        <p>Jede eingeteilte Person wird einmal weggenommen: fällt dann eine Schicht ohne Ersatz, ist sie ein Einzelpunkt.</p>
        <div className="pki-knoepfe">
          <button type="button" data-haupt="" data-geste="inverse-fragil" disabled={laeuft === "frag"} onClick={fragRechnen}>{laeuft === "frag" ? "rechnet …" : frag ? "Neu prüfen" : "Einzelpunkte suchen"}</button>
          {markiert !== 0 && typeof zurStadt === "function" ? <button type="button" data-geste="inverse-karte" onClick={() => { zurStadt(); setTimeout(() => stadtZeigen(), 300); }}>Auf der Karte zeigen</button> : null}
          {markiert !== 0 ? <button type="button" data-geste="inverse-leeren" onClick={() => { stadtLeeren(); setMarkiert(0); }}>Markierung auf der Karte entfernen</button> : null}
        </div>
        {frag && !frag.gelesen ? <p data-nicht-gelesen="">{frag.grund}</p> : null}
        {frag && frag.gelesen ? <>
          <p data-fragil={frag.zeilen.length}>{frag.text}</p>
          {frag.zeilen.length ? <ul>{frag.zeilen.map((z, i) => <li key={i}><b>{z.wer}</b>: {z.anzahl} {z.anzahl === 1 ? "Schicht" : "Schichten"} ohne Ersatz · {z.wo.join(", ")} · {z.wann.join("; ")}{z.anzahl > z.wann.length ? " …" : ""}</li>)}</ul> : null}
          <p data-stadt-marke={markiert}>{markiert > 0 ? `Auf der Karte markiert: „Der Zwilling“${frag.baustellen.length ? ` und die Baustellen mit Einzelpunkt (${frag.baustellen.join(", ")})` : ""}.` : "Auf der Karte: keine Markierung gesetzt."}</p>
        </> : null}
      </div>

      <div className="pki-teil" data-teil="8-4">
        <h3>4 · Was bald abläuft</h3>
        <div className="pki-knoepfe"><button type="button" data-haupt="" data-geste="inverse-fristen" onClick={() => setFr(fristen(fristenLesen))}>{fr ? "Neu lesen" : "Fristen lesen"}</button></div>
        {fr && !fr.gelesen ? <p data-nicht-gelesen="">{fr.grund}</p> : null}
        {fr && fr.gelesen ? (fr.zeilen.length ? <ul data-fristen="">{fr.zeilen.map((z, i) => <li key={i}><b>{z.frist}</b> · {z.rest} · {z.text} · {z.schwere}</li>)}</ul> : <p>Keine offene Frist gelesen.</p>) : null}
        {fr && fr.gelesen && (fr.mehr || fr.verborgen || fr.ohneFrist) ? <p>{[fr.mehr ? `${fr.mehr} weitere` : "", fr.verborgen ? `${fr.verborgen} geschützt (nicht gezeigt)` : "", fr.ohneFrist ? `${fr.ohneFrist} ohne Frist` : ""].filter(Boolean).join(" · ")}</p> : null}
      </div>

      <div className="pki-teil" data-teil="8-5">
        <h3>5 · Strategie in 30 oder 90 Tagen (Geschäftsführung)</h3>
        <div className="pki-knoepfe">
          {[30, 90].map((h) => <button key={h} type="button" data-geste={`inverse-strategie-${h}`} aria-pressed={!!strat && horizont === h} onClick={() => { setHorizont(h); stratRechnen(h); }}>{`${h} Tage rechnen`}</button>)}
        </div>
        {laeuft === "strat" ? <p>rechnet …</p> : null}
        {strat && !strat.gelesen ? <p data-nicht-gelesen="">{strat.grund}</p> : null}
        {strat && strat.gelesen ? <>
          <p>Funktion: <b>{strat.funktion}</b> · ohne Option: <b>{strat.basis}</b> Dienst im Zeitraum</p>
          <ul data-strategie="">{strat.optionen.map((o) => <li key={o.id}><b>{o.label}</b> · ab {o.ab} · {o.mehr} mehr · Kosten: {o.kosten}<br />{o.annahmen.join(" ")}</li>)}</ul>
          <p data-nicht-gelesen="">{NICHT_GELESEN}: {strat.nichtGelesen.join(", ") || "—"}</p>
        </> : null}
      </div>
    </section>
  );
}
