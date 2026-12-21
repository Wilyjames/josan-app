// ============================================================
//  AUTO-1214 · SCÈNE DU BANC NAVIGATEUR « Abläufe · Netz » AVANT / APRÈS l'autopilote (autopilot-cockpit-1214-browser.test.js).
//  Le VRAI onglet « Abläufe » (AblaufVerwaltung) sous la VRAIE feuille de l'app, client Supabase simulé (aucun réseau).
//  Une copie de la FORME de l'écran de prod du 14.12 : 100 propositions qui attendent, 29 Probleme, 0 erledigt, 30 Abläufe
//  qui tournent ; dont « Wochenplan senden und Bestätigungen nachhalten » (2) et « Fehlenden Tankbeleg anmahnen » (21).
//  ?ap=1 : clé zwilling:autopilot_1214 « an », niveau 4 — la réponse du serveur après un passage du moteur (netz_automatik_heute
//  avec autopilot, mensch, menschlich). ?dark=1 : sombre. DONNÉES INVENTÉES (aucun nom de personne).
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _bancNetzClientSetzen } from "../../netzVorschlaege.js";
import AblaufVerwaltung from "../../components/AblaufVerwaltung.jsx";
import { KARTE_NETZ, VERSIONEN, ECHT } from "../_netz-cockpit-daten.js";
import { WAS_SPEICHER } from "../../components/NetzCockpit.jsx";

const q = new URLSearchParams(location.search);
const ap = q.get("ap") === "1";
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
try { localStorage.clear(); localStorage.setItem(WAS_SPEICHER, "zu"); } catch { /* */ }
const JETZT = Date.parse("2026-12-14T07:40:00Z");
const HEUTE = "2026-12-14";
const F = [{ id: "dispo", name: "Disposition" }, { id: "fuhrpark", name: "Fuhrpark" }, { id: "personal", name: "Personalbüro" },
  { id: "lohn", name: "Lohnbuchhaltung" }, { id: "projekt", name: "Projektleitung" }];
const st = (nr, f, titel) => ({ nr, funktion_id: f, titel, frist_werktage: 2 });
const M = [
  { id: "wochenplan_senden", name: "Wochenplan senden und Bestätigungen nachhalten", version: 1, schritte: [st(1, "dispo", "Wochenplan senden"), st(2, "dispo", "Bestätigungen nachhalten")] },
  { id: "tankbeleg_fehlt", name: "Fehlenden Tankbeleg beim Mitarbeiter anmahnen", version: 1, schritte: [st(1, "fuhrpark", "Beleg anmahnen"), st(2, "fuhrpark", "Beleg ablegen")] },
  { id: "krankmeldung", name: "Krankmeldung", version: 1, schritte: [st(1, "personal", "AU ablegen"), st(2, "dispo", "Vertretung planen")] },
  { id: "urlaubsantrag", name: "Urlaubsantrag", version: 1, schritte: [st(1, "personal", "Antrag prüfen"), st(2, "dispo", "Einsatz planen"), st(3, "lohn", "Lohn vormerken")] },
  { id: "nachtrag", name: "Nachtrag bei einem Projekt", version: 1, schritte: [st(1, "projekt", "Mehrleistung erfassen"), st(2, "projekt", "Nachtrag einreichen")] },
  { id: "fahrzeug_tuev", name: "TÜV-Termin", version: 1, schritte: [st(1, "fuhrpark", "Termin vereinbaren"), st(2, "fuhrpark", "Bericht ablegen")] },
];
const name = (id) => (F.find((f) => f.id === id) || {}).name;
const folge = (m) => ({ modell: { id: m.id, name: m.name, version: 1 }, schritte: m.schritte.map((s) => ({ ...s, funktion_name: name(s.funktion_id) })) });
const zeile = (s, stand, aufgabe = null) => ({ nr: s.nr, funktion_id: s.funktion_id, funktion_name: name(s.funktion_id), titel: s.titel,
  frist_werktage: 2, stand, aufgabe, dossierStand: null, nachziehen: false });
const hex = (n, l = 12) => n.toString(16).padStart(l, "0");
const uuid = (n) => `${hex(n, 8)}-0000-4000-8000-${hex(n, 12)}`;

// 100 propositions : 2 Wochenplan, 21 Tankbeleg, puis TÜV, Krankmeldung ; parmi elles 3 Lohn, 4 Projekte, 2 en Einspruch
const plan = [["wochenplan_senden", "beenden", 2], ["tankbeleg_fehlt", "beenden", 21], ["fahrzeug_tuev", "starten", 30], ["krankmeldung", "beenden", 38],
  ["urlaubsantrag", "beenden", 3], ["nachtrag", "beenden", 4], ["fahrzeug_tuev", "beenden", 2]];
const VORSCHLAEGE = []; let n = 1;
for (const [ablauf, tun, k] of plan) for (let i = 0; i < k; i += 1, n += 1)
  VORSCHLAEGE.push({ id: uuid(n), tun, ablauf_id: ablauf, nr: null, anlass: `${ablauf}:pt_${hex(n)}`, quelle: `ende:${ablauf}`, draht_id: null, stufe: 1,
    erstellt_am: "2026-12-13T08:00:00Z" });
const MENSCH = [...VORSCHLAEGE.filter((v) => v.ablauf_id === "urlaubsantrag").map((v) => ({ id: v.id, grund: "lohn" })),
  ...VORSCHLAEGE.filter((v) => v.ablauf_id === "nachtrag").map((v) => ({ id: v.id, grund: "projekte" })),
  ...VORSCHLAEGE.filter((v) => v.ablauf_id === "fahrzeug_tuev" && v.tun === "beenden").map((v) => ({ id: v.id, grund: "einspruch" }))];

// 30 Abläufe en cours : 18 en retard, 10 attendent la Weitergabe, 2 en ordre ; + 1 étape refusée = 29 Probleme
const LAUFEND = [];
const art = (i) => (i < 18 ? "ueberfaellig" : i < 28 ? "wartet" : "gut");
const reihe = ["krankmeldung", "fahrzeug_tuev", "tankbeleg_fehlt", "urlaubsantrag", "wochenplan_senden", "nachtrag"];
for (let i = 0; i < 30; i += 1) {
  const m = M.find((x) => x.id === reihe[i % reihe.length]);
  const a = art(i);
  LAUFEND.push({ kette: { id: `funktion_folge:${m.id}:k${i}`, kette: "funktion_folge", abgebrochen: false, kontext: { anlass: `Fall ${i + 1}`, folge: folge(m) } },
    lage: [zeile(m.schritte[0], "erledigt", { id: `t${i}a`, status: "erledigt", erledigtAm: "2026-12-10T08:00:00Z" }),
      a === "wartet" ? zeile(m.schritte[1], "wartet")
        : zeile(m.schritte[1], "offen", { id: `t${i}b`, status: "zugewiesen", deadline: a === "ueberfaellig" ? "2026-12-11" : "2026-12-18" }),
      ...m.schritte.slice(2).map((s) => zeile(s, "spaeter"))] });
}
const LEITUNG = { testmodus: false, letzter_lauf: "2026-12-14T07:30:00Z", zaehler: { vorgeschlagen: 0, wuerde_laeuten: 0, glocken: 0 }, offen: [],
  schritte: [{ ref: "s1", aktion_ref: "pt_dddddddddddd", ablauf_id: "tankbeleg_fehlt", nr: 1, anlass: "tankbeleg_fehlt:k9", funktion_id: "fuhrpark",
    traeger: "andere", frist: "2026-12-01", abgelehnt: [{ zustand: "abgelehnt", grund: "fakt_fehlt", erledigt_am: "2026-12-01T10:00:00Z", von: "ich" }] }],
  entschieden: [] };
const AUTOMATIK = ap
  ? { motor_heute: 0, vorschlaege_heute: 0, laeuft: 30, autopilot: true, einspruch_stunden: 24, einspruch: 2,
      automatisch_heute: (VORSCHLAEGE.length - MENSCH.length) + 23, mensch: MENSCH,
      menschlich: [{ ablauf: "urlaubsantrag", grund: "lohn" }, { ablauf: "nachtrag", grund: "projekte" }] }
  : { motor_heute: 0, vorschlaege_heute: 0, laeuft: 30 };

schalterLeserSetzen(() => ({ ...KARTE_NETZ, "netz:cockpit_1202": "an", "netz:vorschlag_eindeutig_1208": "an", "netz:vorschlaege_folgen_1202": "an",
  ...(ap ? { "zwilling:autopilot_1214": "an" } : {}) }));
const DATEN = { tagesbericht_netz_vorschlaege_lesen: VORSCHLAEGE, netz_leitung_lesen: LEITUNG, netz_echt_status: ECHT, netz_steuerung_versionen: VERSIONEN,
  netz_automatik_heute: AUTOMATIK, netz_schutz_einstufung: { an: true, anzahl_offen: 0, anzahl_frei: 0, offen: [], klassen: {} } };
_bancNetzClientSetzen({ rpc: async (r) => ({ data: r in DATEN ? DATEN[r] : null, error: null }) });
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
const repo = { lesen: async () => M };
const stamm = { stammLesen: async () => ({ funktionen: F }) };
const gesten = { liste: async () => ({ ketten: LAUFEND }) };
createRoot(document.getElementById("root")).render(
  <main className="content">
    <div className="tb-modul" data-anker="tagesbericht.team">
      <AblaufVerwaltung repo={repo} stamm={stamm} gesten={gesten} ich={{ name: "Leitung", drole: "chefin" }} jetzt={JETZT} heute={HEUTE} />
    </div>
  </main>
);
