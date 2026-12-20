// ============================================================
//  ZWILLING · SCÈNE DU BANC NAVIGATEUR « Schwelle eines Signals » (zwilling-signal-schwelle-1204-browser.test.js ; M10 04.12, lot S).
//  Le VRAI onglet « Abläufe » (AblaufVerwaltung, Cockpit) sous la VRAIE feuille, clés zwilling:rejeu_reglage_1203 et
//  zwilling:signal_schwelle_1204 « an », Leitung. Client Supabase simulé (aucun réseau) : netz_zwilling_verlauf rend 4 semaines
//  INVENTÉES (des propositions « starten » d'une Glocke, certaines fermées « signal weg ») ; les appels sont comptés (window.__rufe).
//  ?dark=1 html[data-theme=dark] · window.__entwurf(e) : tend un brouillon (zwillingEntwurf.js), comme le lot L. DONNÉES INVENTÉES.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _bancNetzClientSetzen } from "../../netzVorschlaege.js";
import { _bancReglageClientSetzen } from "../../rejeuReglageDienst.js";
import { _bancSchwelleClientSetzen } from "../../zwillingSignalSchwelle.js";
import { entwurfNeu, entwurfOeffnen } from "../../zwillingEntwurf.js";
import { schwelleAenderung, schwelleVergleich } from "../../signalSchwelle.js";
import { STANDARD } from "../../../../lib/zwilling/reglerSimulation.js";
import AblaufVerwaltung from "../../components/AblaufVerwaltung.jsx";
import { M, F, LAUFEND, VORSCHLAEGE, LEITUNG, VERSIONEN, ECHT, KARTE_NETZ, JETZT } from "../_netz-cockpit-daten.js";
import { WAS_SPEICHER } from "../../components/NetzCockpit.jsx";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
try { localStorage.clear(); localStorage.setItem(WAS_SPEICHER, "zu"); } catch { /* */ }
schalterLeserSetzen(() => ({ ...KARTE_NETZ, "netz:cockpit_1202": "an", "zwilling:rejeu_reglage_1203": "an", "zwilling:signal_schwelle_1204": "an" }));
const pt = (n) => `pt_${String(n).padStart(12, "0")}`;
const SIG = "glocke:krank_gemeldet";
const tag = (i) => `2026-11-${String(5 + i).padStart(2, "0")}`;
const VERLAUF = {
  format: 2, stichtag: "2026-12-02", von: "2026-11-04", tage: 28, schalter: { stufen_an: true, testmodus: false },
  einstellungen: { version: 7, werte: { ...STANDARD, testmodus: false, stufe_max: 3 } },
  stufen: [{ art: "ablauf", element: "krankmeldung", aktion: "alle", stufe: 2 }, { art: "ablauf", element: "tankbeleg", aktion: "alle", stufe: 2 }],
  ablaeufe: M.map((m) => ({ id: m.id, schritte: m.schritte.map((s) => ({ nr: s.nr, funktion_id: s.funktion_id, frist_werktage: s.frist_werktage })) })),
  schutz: Object.fromEntries(M.flatMap((m) => [[`ablauf:${m.id}`, null], ...m.schritte.map((s) => [`schritt:${m.id}#${s.nr}`, s.funktion_id === "lohn_buchhaltung" ? "paie" : null])])),
  stand: "0123456789abcdef0123456789abcdef", feiertage: [],
  funktionen: F.map((f) => ({ id: f.id, ohne_traeger: [], ohne_vertretung: [] })), gf_anzahl: 1, dossiers: [], vorgaenge: [],
  vorschlaege: [
    ...Array.from({ length: 12 }, (_, i) => ({ id: pt(i + 1), tun: "starten", ablauf_id: "krankmeldung", nr: null, anlass: `k:${pt(100 + i)}`, quelle: SIG,
      stand: "offen", erstellt_am: `${tag(i)}T08:00:00Z`, entschieden_am: null })),
    ...Array.from({ length: 5 }, (_, i) => ({ id: pt(i + 40), tun: "starten", ablauf_id: "tankbeleg", nr: null, anlass: `t:${pt(140 + i)}`, quelle: "ereignis:beleg_eingang",
      stand: "offen", erstellt_am: `${tag(i)}T10:00:00Z`, entschieden_am: null })),
  ],
  aktionen: Array.from({ length: 12 }, (_, i) => ({ id: pt(200 + i), schluessel: `starten:vorschlag:${pt(i + 1)}`, aktion: "starten", vorschlag_id: pt(i + 1),
    ablauf_id: "krankmeldung", nr: 1, signal: SIG, stufe: 2, simuliert: false, zustand: "ausgefuehrt", erstellt_am: `${tag(i)}T08:00:00Z` }))
    .concat(Array.from({ length: 5 }, (_, i) => ({ id: pt(300 + i), schluessel: `schliessen:vorschlag:${pt(2 * i + 1)}`, aktion: "schliessen", vorschlag_id: pt(2 * i + 1),
      ablauf_id: "krankmeldung", nr: 1, signal: SIG, stufe: 1, simuliert: false, zustand: "ausgefuehrt", erstellt_am: `${tag(2 * i)}T09:30:00Z` }))),
};
const REGLAGE = { liste: [], ablaeufe: M.map((m) => ({ id: m.id, version: m.version })) };
const SCHWELLEN = { max_stunden: 168, schwellen: [{ signal: "ereignis:beleg_eingang", stunden: 2, version: 1 }],
  liste: [{ version: 1, art: "anwenden", signal: "ereignis:beleg_eingang", alt: 0, neu: 2, zurueck_auf: null, quelle: "hand", grund: "Belege kommen doppelt", geaendert_am: "2026-12-01T10:00:00Z", von_ich: true, gilt: true }] };
window.__rufe = [];
const DATEN = { tagesbericht_netz_vorschlaege_lesen: VORSCHLAEGE, netz_leitung_lesen: LEITUNG, netz_echt_status: ECHT, netz_steuerung_versionen: VERSIONEN,
  netz_schutz_einstufung: { an: true, anzahl_offen: 0, anzahl_frei: 0, offen: [], klassen: {} }, netz_zwilling_verlauf: VERLAUF, netz_reglage_versionen: REGLAGE,
  netz_signal_schwellen_lesen: SCHWELLEN, netz_signal_schwelle_anwenden: { version: 2, signal: SIG, stunden: 4 } };
const client = { rpc: async (n) => { window.__rufe.push(n); return { data: n in DATEN ? DATEN[n] : null, error: null }; } };
_bancNetzClientSetzen(client); _bancReglageClientSetzen(client); _bancSchwelleClientSetzen(client);
window.__entwurf = (e) => entwurfOeffnen(entwurfNeu(e));
// le pire cas du verlauf (le serveur plafonne chaque liste à 5 000 lignes) : 5 000 propositions d'UN signal, 5 000 gestes —
// le rejeu d'une Schwelle sur le fil principal, meilleur de 3 (ms)
window.__schwelleMessen = () => {
  const n = 5000; const t0 = Date.parse("2026-11-05T00:00:00Z");
  const v = { ...VERLAUF,
    vorschlaege: Array.from({ length: n }, (_, i) => ({ id: pt(10000 + i), tun: "starten", ablauf_id: "krankmeldung", nr: null, anlass: `k:${pt(20000 + i)}`, quelle: SIG,
      stand: "offen", erstellt_am: new Date(t0 + i * 7 * 60_000).toISOString(), entschieden_am: null })),
    aktionen: Array.from({ length: n }, (_, i) => ({ id: pt(30000 + i), schluessel: `x:${i}`, aktion: i % 3 ? "starten" : "schliessen", vorschlag_id: pt(10000 + i),
      ablauf_id: "krankmeldung", nr: 1, signal: SIG, stufe: 2, simuliert: false, zustand: "ausgefuehrt", erstellt_am: new Date(t0 + i * 7 * 60_000 + 3_600_000).toISOString() })) };
  const a = schwelleAenderung({ art: "signal_schwelle", signal: SIG, wert: 4 }, SCHWELLEN);
  let best = Infinity; let r = null;
  for (let k = 0; k < 3; k += 1) { const t = performance.now(); r = schwelleVergleich(v, a); best = Math.min(best, performance.now() - t); }
  return { ms: Math.round(best * 10) / 10, vorschlaege: r.vorschlaege, starts: r.starts };
};
const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);
const repo = { lesen: async () => M };
const stamm = { stammLesen: async () => ({ funktionen: F }) };
const gesten = { liste: async () => ({ ketten: LAUFEND }) };
createRoot(document.getElementById("root")).render(
  <main className="content">
    <div className="tb-modul" data-anker="tagesbericht.team">
      <AblaufVerwaltung repo={repo} stamm={stamm} gesten={gesten} ich={{ name: "Leitung", drole: "chefin" }} jetzt={JETZT} />
    </div>
  </main>
);
