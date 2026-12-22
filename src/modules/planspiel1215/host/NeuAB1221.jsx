// ============================================================
//  PLANSPIEL · C2-PS-KONZEPT-KRISE P4 (21.12.2026) — §7.7 « nouveau chantier, variante A et B » : deux variantes côte à côte,
//  chacune calculée par le MODÈLE existant de la carte « Neue Baustelle » (v2/ansicht/teamEcran1219/modell.js#teamEcranModell,
//  moteur K-R40), sur la semaine lue (appStand). Chargé au geste « Variante A und B vergleichen » (clé planspiel:konzept_neu_ab_1221).
//  La carte d'origine n'est pas montée : son moteur pose un prix de nuit « simuliert » (55 €, D3) ; ici AUCUN montant —
//  tout texte avec un montant devient « Preis je Nacht: nicht festgelegt ». Rien n'est écrit ; le Wochenplan ne change pas.
// ============================================================
import { lazy, Suspense, useMemo, useState } from "react"; import { endpruefungAn } from "../../v2/anschluss/endpruefung1222.js";   // AU-6.23
import { appStand } from "../../v2/anschluss/appStand.js";
import { aktuellerLeser } from "../../v2/anschluss/sicht.js";
import { teamEcranModell, MAX_TAGE_NOETIG } from "../../v2/ansicht/teamEcran1219/modell.js";
import { kartenLeser, ohneBetrag } from "./konzeptNeuAB1221.js"; import NeuesProjektKnopf from "./plan1222/projekt/NeuesProjektKnopf.jsx";   // C2-KONZEPT-RECHTE P3 (planspiel:wenn_neues_projekt_1222 ; AUS : null)

const NeuPruefzeile = lazy(() => import("./plan1222/simkern/Pruefzeile.jsx").then((m) => ({ default: m.NeuPruefzeile })));
const NG = "nicht gelesen";
export function Variante({ name, stand, L, an }) {
  const [auswahl, setAuswahl] = useState([]);
  const [fest, setFest] = useState(null);
  const [noetig, setNoetig] = useState(1);
  const m = useMemo(() => { try { return teamEcranModell(stand, { auswahl, festTag: fest, tageNoetig: noetig, L, an }); } catch { return null; } }, [stand, auswahl, fest, noetig, L, an]);
  if (!m) return <div className="pkk-plan" data-variante={name}><b>Variante {name}</b><span data-nicht-gelesen="">{NG}: kein Recht auf den Plan oder Plan nicht gelesen.</span></div>;
  const z = m.zeitraum;
  const um = (id) => setAuswahl((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]));
  return (
    <div className="pkk-plan" data-variante={name} data-zustand={z.zustand}>
      <b>Variante {name}</b>
      <span>{m.wocheText || "Keine Woche gelesen"}</span>
      <span>Team{m.stammdaten === "gelesen" ? "" : ` · Stammdaten: ${NG}`}</span>
      <div className="pkk-knoepfe">{m.wahl.map((p) => <button key={p.id} type="button" data-geste="neu-ab-team" aria-pressed={p.gewaehlt} onClick={() => um(p.id)}>{p.wer}</button>)}</div>
      <span>Termin</span>
      <div className="pkk-knoepfe">
        <button type="button" data-geste="neu-ab-termin" aria-pressed={!m.fest} onClick={() => setFest(null)}>verhandelbar</button>
        {m.tageDerWoche.map((t) => <button key={t.iso} type="button" data-geste="neu-ab-termin" aria-pressed={m.fest === t.iso} onClick={() => setFest(t.iso)}>fest: {t.tag}</button>)}
      </div>
      <div className="pkk-knoepfe">
        <span>Zusammenhängende Tage: <b data-tage="">{m.tageNoetig}</b></span>
        <button type="button" data-geste="neu-ab-tage-" disabled={m.tageNoetig <= 1} onClick={() => setNoetig((n) => Math.max(1, n - 1))} aria-label="ein Tag weniger">−</button>
        <button type="button" data-geste="neu-ab-tage+" disabled={m.tageNoetig >= MAX_TAGE_NOETIG} onClick={() => setNoetig((n) => Math.min(MAX_TAGE_NOETIG, n + 1))} aria-label="ein Tag mehr">+</button>
      </div>
      {z.zustand === "keine_eingabe" ? <span>Wähle das Team: dann zeigt jeder Tag, ob das ganze Team kann.</span> : <>
        <ul data-tage-liste="">{z.tage.map((t) => (
          <li key={t.iso}>{t.tag}: {t.frei != null ? (t.gemeinsam ? "ganzes Team frei" : "nicht das ganze Team") : `${z.quellen.Abwesenheiten === "gelesen" ? "Verfügbarkeit" : "Abwesenheiten"} ${NG}`}{t.frei == null ? "" : ` · ${t.frei} / ${z.personen} frei`}{t.ersterMangel ? ` · ${t.ersterMangel}` : ""}</li>
        ))}</ul>
        <span data-std-bereit="">{z.stundenBereit == null ? `Std. bereit: ${NG} (${z.stundenGefragt} Std. angefragt)` : `${z.stundenBereit} von ${z.stundenGefragt} Std. bereit`}</span>
        <span data-naechte="">Nächte: {m.naechte.length ? m.naechte.map((n) => `${n.tag} ${n.nachgewiesen == null ? NG : n.nachgewiesen} / ${n.soll}`).join(" · ") : "keine"}</span>
      </>}
      {ohneBetrag(m.texte).map((t) => <span key={t}>{t}</span>)}
      {endpruefungAn() ? <Suspense fallback={null}><NeuPruefzeile modell={m} name={name} stand={stand} /></Suspense> : null}<NeuesProjektKnopf modell={m} name={name} />
    </div>
  );
}

/** Les deux variantes. `stand` / `L` / `an` : injectables (bancs). */
export default function NeuAB1221({ stand = appStand(), L: Lvon = undefined, an = kartenLeser() }) {
  let L = Lvon; if (L === undefined) { try { L = aktuellerLeser(); } catch { L = null; } }
  if (!stand || !Array.isArray(stand.weeks) || !stand.weeks.length) return <p data-nicht-gelesen="">{NG}: der Wochenplan ist nicht geladen.</p>;
  return <div className="pkk-plaene" data-varianten-ab="">{["A", "B"].map((v) => <Variante key={v} name={v} stand={stand} L={L} an={an} />)}</div>;
}
