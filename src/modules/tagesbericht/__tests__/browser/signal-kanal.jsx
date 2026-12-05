// ============================================================
//  M10-A14 (04.12) lot t6b · SCÈNE DU BANC NAVIGATEUR « Kanal und Ruhezeiten » (netz-signal-kanal-1204-browser.test.js).
//  Le VRAI onglet « Abläufe » (AblaufVerwaltung, Cockpit) sous la VRAIE feuille et la carte des clés de PROD (+ porte visuelle :
//  ui:entete_alle_1123, ui:entete_modell_1123, ln:struktur_1203, ui:zentrale_kopf « an »), clé netz:signal_kanal_1204 « an »,
//  Leitung, sous .app-bg comme dans l'app (police var(--jf)). Client Supabase simulé (aucun réseau) : 4 semaines INVENTÉES de gestes du Netz qui ont sonné ; appels comptés
//  (window.__rufe). ?dark=1 → html[data-theme=dark]. DONNÉES INVENTÉES, aucun nom.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _bancNetzClientSetzen } from "../../netzVorschlaege.js";
import { _bancReglageClientSetzen } from "../../rejeuReglageDienst.js";
import { _bancSchwelleClientSetzen } from "../../zwillingSignalSchwelle.js";
import { _bancKanalClientSetzen } from "../../zwillingSignalKanal.js";
import { STANDARD } from "../../../../lib/zwilling/reglerSimulation.js";
import AblaufVerwaltung from "../../components/AblaufVerwaltung.jsx";
import { M, F, LAUFEND, VORSCHLAEGE, LEITUNG, VERSIONEN, ECHT, JETZT, KARTE_NETZ } from "../_netz-cockpit-daten.js";
import { WAS_SPEICHER } from "../../components/NetzCockpit.jsx";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
try { localStorage.clear(); localStorage.setItem(WAS_SPEICHER, "zu"); } catch { /* */ }
// la carte de PROD des clés du jumeau (= KARTE_PROD de _signal-kanal-aus-szenen.js, sans le rendu serveur)
const KARTE_PROD = { ...KARTE_NETZ, "netz:cockpit_1202": "an", "zwilling:messung_1203": "an", "zwilling:was_waere_1203": "an", "zwilling:steuerung_1201": "an",
  "zwilling:rejeu_reglage_1203": "an", "zwilling:lernen_1203": "an", "zwilling:qv2_entlastung_1203": "an", "zwilling:signal_schwelle_1204": "an", "zwilling:steuerung_tempo_1204": "an" };
schalterLeserSetzen(() => ({ ...KARTE_PROD, "ui:entete_alle_1123": "an", "ui:entete_modell_1123": "an", "ln:struktur_1203": "an", "ui:zentrale_kopf": "an",
  "netz:signal_kanal_1204": "an" }));
const pt = (n) => `pt_${String(n).padStart(12, "0")}`;
const SIGS = ["glocke:au_eingegangen", "ereignis:fuhrpark:tuev_faellig", "ereignis:beleg_eingang"];
const AKT = ["starten", "weitergeben", "erinnern"];
const t0 = Date.parse("2026-11-05T05:00:00Z");
const VERLAUF = {
  format: 2, stichtag: "2026-12-02", von: "2026-11-04", tage: 28, schalter: { stufen_an: true, testmodus: false },
  einstellungen: { version: 7, werte: { ...STANDARD, testmodus: false, stufe_max: 3 } }, stufen: [],
  ablaeufe: M.map((m) => ({ id: m.id, schritte: m.schritte.map((s) => ({ nr: s.nr, funktion_id: s.funktion_id, frist_werktage: s.frist_werktage })) })),
  schutz: {}, stand: "0123456789abcdef0123456789abcdef", feiertage: [], funktionen: F.map((f) => ({ id: f.id, ohne_traeger: [], ohne_vertretung: [] })),
  gf_anzahl: 1, dossiers: [], vorgaenge: [], vorschlaege: [],
  // 84 gestes du Netz qui ont sonné, toutes les 8 h (dont la nuit)
  aktionen: Array.from({ length: 84 }, (_, i) => {
    const iso = new Date(t0 + i * 8 * 3_600_000).toISOString();
    return { id: pt(500 + i), schluessel: `x:${i}`, aktion: AKT[i % 3], vorschlag_id: null, ablauf_id: "krankmeldung", nr: 1 + (i % 2), signal: SIGS[i % 3],
      palier: i % 3 === 2 ? 1 + (i % 4) : null, stufe: 3, simuliert: false, zustand: "ausgefuehrt", erstellt_am: iso, erledigt_am: iso, durch_motor: true, empfaenger_n: 1 + (i % 2) };
  }),
};
const KANAELE = {
  kanaele: [{ signal: "*", kanal: "glocke", ruhe: "keine", ruhe_von: null, ruhe_bis: null, digest_stunde: 7, wochenende: false, version: 2 },
    { signal: "ereignis:beleg_eingang", kanal: "digest", ruhe: "standard", ruhe_von: null, ruhe_bis: null, digest_stunde: null, wochenende: null, version: 1 }],
  liste: [
    { version: 2, art: "anwenden", signal: "*", alt: { kanal: "glocke", ruhe: "fenster", ruhe_von: 21, ruhe_bis: 6, digest_stunde: 7, wochenende: false },
      neu: { kanal: "glocke", ruhe: "keine", ruhe_von: null, ruhe_bis: null, digest_stunde: 7, wochenende: false }, zurueck_auf: null, grund: "Test der Nachtruhe beendet", geaendert_am: "2026-12-01T10:00:00Z", von_ich: true, gilt: true },
    { version: 1, art: "anwenden", signal: "ereignis:beleg_eingang", alt: { kanal: "standard", ruhe: "standard" }, neu: { kanal: "digest", ruhe: "standard" },
      zurueck_auf: null, grund: "Belege morgens gesammelt", geaendert_am: "2026-11-28T09:00:00Z", von_ich: false, gilt: true }],
  digest: { stunde: 7, bereit: true, offen: 3 }, grenzen: { max_glocken_pro_empfaenger_tag: 3, max_glocken_pro_lauf: 10 } };
const REGLAGE = { liste: [], ablaeufe: M.map((m) => ({ id: m.id, version: m.version })) };
window.__rufe = [];
const DATEN = { tagesbericht_netz_vorschlaege_lesen: VORSCHLAEGE, netz_leitung_lesen: LEITUNG, netz_echt_status: ECHT, netz_steuerung_versionen: VERSIONEN,
  netz_schutz_einstufung: { an: true, anzahl_offen: 0, anzahl_frei: 0, offen: [], klassen: {} }, netz_zwilling_verlauf: VERLAUF, netz_reglage_versionen: REGLAGE,
  netz_signal_schwellen_lesen: { max_stunden: 168, schwellen: [], liste: [] }, netz_signal_kanal_lesen: KANAELE, netz_signal_kanal_anwenden: { version: 3, signal: "*" } };
const client = { rpc: async (n) => { window.__rufe.push(n); return { data: n in DATEN ? DATEN[n] : null, error: null }; } };
_bancNetzClientSetzen(client); _bancReglageClientSetzen(client); _bancSchwelleClientSetzen(client); _bancKanalClientSetzen(client);
const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);
const repo = { lesen: async () => M };
const stamm = { stammLesen: async () => ({ funktionen: F }) };
const gesten = { liste: async () => ({ ketten: LAUFEND }) };
createRoot(document.getElementById("root")).render(
  <div className="app-bg">
    <main className="content">
      <div className="tb-modul" data-anker="tagesbericht.team">
        <AblaufVerwaltung repo={repo} stamm={stamm} gesten={gesten} ich={{ name: "Leitung", drole: "chefin" }} jetzt={JETZT} />
      </div>
    </main>
  </div>
);
