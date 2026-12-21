// ============================================================
//  ZWILLING · SCÈNE DU BANC NAVIGATEUR « rejeu global » (zwilling-rejeu-global-1204-browser.test.js ; M10 04.12, lot G1).
//  La scène du lot R (netz-regel-test.jsx) — le VRAI onglet « Abläufe » (AblaufVerwaltung, Cockpit) sous la VRAIE feuille,
//  Leitung, clé zwilling:rejeu_reglage_1203 « an » — avec la clé du lot G1 lue dans l'URL :
//  ?global=<valeur> pose `zwilling:rejeu_global_1204` (absent : clé absente) ; ?gross=1 : le volume réel (_regel-volumen.js) ;
//  ?dark=1 : html[data-theme=dark]. Client Supabase simulé (aucun réseau), appels comptés (window.__rufe).
//  window.__entwurf(e) : tend un brouillon (zwillingEntwurf.js), comme les lots L / QV-2. DONNÉES INVENTÉES.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _bancNetzClientSetzen } from "../../netzVorschlaege.js";
import { _bancReglageClientSetzen } from "../../rejeuReglageDienst.js";
import { entwurfNeu, entwurfOeffnen } from "../../zwillingEntwurf.js";
import { STANDARD } from "../../../../lib/zwilling/reglerSimulation.js";
import AblaufVerwaltung from "../../components/AblaufVerwaltung.jsx";
import { M, F, LAUFEND, VORSCHLAEGE, LEITUNG, VERSIONEN, ECHT, KARTE_NETZ, JETZT } from "../_netz-cockpit-daten.js";
import { WAS_SPEICHER } from "../../components/NetzCockpit.jsx";
import { regelVolumen } from "./_regel-volumen.js";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
try { localStorage.clear(); localStorage.setItem(WAS_SPEICHER, "zu"); } catch { /* */ }
const KARTE = { ...KARTE_NETZ, "netz:cockpit_1202": "an", "zwilling:rejeu_reglage_1203": "an" };
if (q.has("global")) KARTE["zwilling:rejeu_global_1204"] = q.get("global");
schalterLeserSetzen(() => KARTE);
const uid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const vorgang = (i, ablauf, nr, funktion, tag, stand) => ({ id: uid(i), ablauf_id: ablauf, nr, anlass: `pt_${String(i).padStart(12, "0")}`, signal: null, herkunft: "dossier",
  funktion_id: funktion, traeger_da: true, frist: tag, eroeffnet_am: "2026-11-10T08:00:00Z", stand, geschlossen_am: stand === "geschlossen" ? "2026-11-13T09:00:00Z" : null,
  durch_motor: false, grund: null, vorschlag_id: null });
const VERLAUF0 = {
  format: 2, stichtag: "2026-12-02", von: "2026-11-04", tage: 28, schalter: { stufen_an: false, testmodus: false },
  einstellungen: { version: 7, werte: { ...STANDARD, testmodus: false } }, stufen: [],
  ablaeufe: M.map((m) => ({ id: m.id, schritte: m.schritte.map((s) => ({ nr: s.nr, funktion_id: s.funktion_id, frist_werktage: s.frist_werktage })) })),
  schutz: Object.fromEntries(M.flatMap((m) => [[`ablauf:${m.id}`, null], ...m.schritte.map((s) => [`schritt:${m.id}#${s.nr}`, s.funktion_id === "lohn_buchhaltung" ? "paie" : null])])),
  stand: "0123456789abcdef0123456789abcdef", feiertage: [],
  funktionen: F.map((f) => ({ id: f.id, ohne_traeger: [], ohne_vertretung: [] })), gf_anzahl: 1, vorschlaege: [], aktionen: [], dossiers: [],
  vorgaenge: [...Array.from({ length: 6 }, (_, i) => vorgang(100 + i, "urlaubsantrag", 2, "disposition_el", "2026-11-12", "offen")),
    ...Array.from({ length: 3 }, (_, i) => vorgang(200 + i, "urlaubsantrag", 1, "personal_buero", "2026-11-12", "geschlossen")),
    ...Array.from({ length: 4 }, (_, i) => vorgang(300 + i, "krankmeldung", 2, "disposition_el", "2026-11-11", "offen"))],
};
const VERLAUF = q.get("gross") === "1" ? regelVolumen(VERLAUF0) : VERLAUF0;
window.__verlauf = VERLAUF;
const REGLAGE = { liste: [{ version: 3, art: "anwenden", feld: "frist", ablauf_id: "krankmeldung", nr: 1, alt: { nr: 1, frist_werktage: 2 }, neu: { nr: 1, frist_werktage: 1 },
  grund: "Messung: Median 1 Werktag", geaendert_am: "2026-12-01T10:00:00Z", von_ich: true, gilt: true }], ablaeufe: M.map((m) => ({ id: m.id, version: m.version })) };
window.__rufe = [];
const DATEN = { tagesbericht_netz_vorschlaege_lesen: VORSCHLAEGE, netz_leitung_lesen: LEITUNG, netz_echt_status: ECHT, netz_steuerung_versionen: VERSIONEN,
  netz_schutz_einstufung: { an: true, anzahl_offen: 0, anzahl_frei: 0, offen: [], klassen: {} }, netz_zwilling_verlauf: VERLAUF, netz_reglage_versionen: REGLAGE,
  netz_reglage_anwenden: { version: 4, ablauf_id: "urlaubsantrag", ablauf_version: 2 } };
const client = { rpc: async (n) => { window.__rufe.push(n); return { data: n in DATEN ? DATEN[n] : null, error: null }; } };
_bancNetzClientSetzen(client); _bancReglageClientSetzen(client);
window.__entwurf = (e) => entwurfOeffnen(entwurfNeu(e));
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
