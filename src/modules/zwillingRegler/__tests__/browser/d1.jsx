// ============================================================
//  Z1 · D1 (13.12.2026) — SCÈNE « Zwilling premium überall » (captures AVANT/APRÈS). DONNÉES INVENTÉES, aucun réseau.
//  Les VRAIS composants sous la VRAIE feuille de l'app. ?p=0 : clé zwilling:premium_ueberall_1213 éteinte (l'écran d'hier).
//  ?v=ma|ma-tiroir|ma-leer|ma-platz|kompass|kompass-leer|kompass-stumm|mz|mz-leer|mz-fehler|bilanz   ?dark=1
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { MaZwillingDarstellung } from "../../raccord7/MaZwilling.jsx";
import MeinZwillingPlatz from "../../../maHeute/components/MeinZwillingPlatz.jsx";
import Kompass from "../../../../components/Kompass.jsx";
import MeinZwilling from "../../../tagesbericht/components/MeinZwilling.jsx";
import BilanzSchirm from "../../../smart/components/BilanzSchirm.jsx";
import BilanzStunden from "../../r36/BilanzStunden.jsx";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const P = q.get("p") !== "0";
const karte = { "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an", "zwilling:mein_zwilling_ma_1205": "an", "zwilling:raccord_7_1213": "an",
  "tagesbericht:design": "an", ...(P ? { "zwilling:premium_ueberall_1213": "an" } : {}) };
schalterLeserSetzen(() => karte);
_readFromFuerBank(karte);
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

const v = q.get("v") || "ma";
const F = (id, bereich, titel, detail, zustand, ton, am, wer, seit) => ({ id, bereich, titel, detail, zustand, ton, am, wer, seit });
const SCH = F("schicht:1", "schichten", "Schicht bestätigen", "15.12.2026 · Baustelle Nord", "zu bestätigen", "orange", "ma", "Du", "2026-12-12");
const MA_S = { schicht: [SCH],
  aufgaben: [SCH, F("dok:1", "dokumente", "Unterweisung Baustelle Nord", "", "zu unterschreiben", "orange", "ma", "Du", "2026-12-11"),
    F("stunden:1", "stunden", "Stunden KW 50 prüfen", "07.12. – 11.12.2026", "zu prüfen", "rot", "ma", "Du", "2026-12-12")],
  betrifft: [F("antrag:u1", "antraege", "Urlaub", "28.12.2026 – 30.12.2026", "wartet auf Entscheidung", "blau", "buero", "Geschäftsführung", "2026-12-10"),
    F("kf:1", "kraftstoff", "Tankbeleg", "09.12.2026", "in Prüfung", "blau", "buero", "Kraftstoff", "2026-12-09")],
  naechste: SCH, nichtLesbar: ["Abläufe"], laedt: 0 };
const LEER_S = { schicht: [], aufgaben: [], betrifft: [], naechste: null, nichtLesbar: [], laedt: 0 };
const NAECHSTE = { datum: "2026-12-15", baustelle: "Baustelle Nord", uhrzeit: "07:00-15:30" };

let inhalt;
if (v === "ma" || v === "ma-tiroir") inhalt = <div className="maapp" style={{ maxWidth: 720, padding: 12 }}><MaZwillingDarstellung s={MA_S} naechste={NAECHSTE} offen={v === "ma-tiroir"} /></div>;
else if (v === "ma-leer") inhalt = <div className="maapp" style={{ maxWidth: 720, padding: 12 }}><MaZwillingDarstellung s={LEER_S} naechste={null} /></div>;
else if (v === "ma-platz") inhalt = <div className="maapp" style={{ maxWidth: 720, padding: 12 }}><MeinZwillingPlatz /></div>;

const KA = (id, regel, text, schwere, extra = {}) => ({ id, regel, text, schwere, ic: "•", aktion: { view: "plan", anker: null }, verantwortlichLabel: "Einsatzleitung", frist: "2026-12-15", abschluss: "Die Schicht ist besetzt und bestätigt.", ...extra });
const KOMPASS = { gelesen: true, ohneVerantwortlichen: 1, ohneFrist: 2, aufschuebeGelesen: true,
  aufgaben: [KA("e1", "schicht_problem", "Schicht ohne Besetzung", "rot", { anzahl: 2, baustelle: "Baustelle Nord", tag: "2026-12-14" }),
    KA("e2", "einweisung_fehlt", "Einweisung fehlt", "orange", { baustelle: "Baustelle Ost", person: "Testperson C", fristFehlt: true }),
    KA("e3", "schicht_unbestaetigt", "Schicht unbestätigt", "orange", { anzahl: 3, verantwortlichFehlt: true, fristFehlt: true }),
    KA("e4", "rechnung_fehlt", "Rechnung fehlt", "info", { baustelle: "Baustelle West", aufschub: { abgelehnt: { grund: "Kunde zahlt nach Abnahme" }, ablehnungen: [{}, {}] } })],
  vertagt: [KA("e5", "lv_alarm", "LV-Hülle läuft aus", "info", { aufschub: { vertagt: { bis: "2026-12-20", grund: "Nachtrag in Prüfung" } } })],
  stumm: [{ id: "s1", regel: "ln_fehlt", text: "Leistungsnachweis fehlt" }] };
if (v === "kompass") inhalt = <section className="lage start-seite sx"><Kompass kompass={KOMPASS} onGehZu={() => {}} onVertagen={() => {}} onAblehnen={() => {}} /></section>;
else if (v === "kompass-leer") inhalt = <section className="lage start-seite sx"><Kompass kompass={{ gelesen: true, aufgaben: [], vertagt: [], stumm: [], ohneVerantwortlichen: 0, ohneFrist: 0 }} onGehZu={() => {}} /></section>;
else if (v === "kompass-stumm") inhalt = <section className="lage start-seite sx"><Kompass kompass={{ gelesen: false }} /></section>;
const MZ_D = { heute: "2026-12-13", schritte_gelesen: true,
  funktionen: [{ funktion_id: "f1", name: "Disposition Nord", als: "titular" }, { funktion_id: "f2", name: "Einsatzplanung Ost", als: "vertretung" }],
  schritte: [{ aufgabe_id: "s1", name: "Neue Baustelle", nr: 2, anzahl: 5, titel: "Team für Baustelle Ost einplanen", funktion: "Disposition Nord", frist: "2026-12-12", naechster: { name: "Einsatzplanung Ost", funktion_id: "f2" } },
    { aufgabe_id: "s2", name: "Ersatz", nr: 1, anzahl: 3, titel: "Ersatz für Schicht Mi 16.12. finden", funktion: "Einsatzplanung Ost", frist: "2026-12-14" }],
  auftraege: [{ id: "a1", titel: "Fahrgemeinschaft Baustelle Nord prüfen", funktion: "Disposition Nord", frist: "2026-12-16" }],
  signale: [{ typ: "schicht_unbestaetigt", funktion: "Disposition Nord" }],
  vertretung: { ich_vertrete: [{ funktion_id: "f2", funktion: "Einsatzplanung Ost", datum: "2026-12-13", titular: "Testperson D" }], mich_vertreten: [{ funktion_id: "f1", funktion: "Disposition Nord", rang: 1, name: "Testperson E" }] } };
const MZ_P = { ich: { kontoId: "k1", name: "Testperson F", drole: "einsatzleiter" }, heute: "2026-12-13", gesten: { weitergeben: async () => ({}) }, uebernehmen: async () => ({}) };
if (v === "mz") inhalt = <MeinZwilling {...MZ_P} start={MZ_D} lesen={async () => MZ_D} />;
else if (v === "mz-leer") inhalt = <MeinZwilling {...MZ_P} start={{ heute: "2026-12-13", funktionen: [], schritte: [], auftraege: [], signale: [], vertretung: {} }} lesen={async () => ({})} />;
else if (v === "mz-fehler") inhalt = <MeinZwilling {...MZ_P} lesen={async () => ({ fehler: "PGRST116 permission denied" })} />;
const BE = (id, text, extra = {}) => ({ id, text, wer: "Einsatzleitung", zeit: "2026-12-10T09:00:00Z", quelle: "verlauf", ...extra });
const BILANZ = { stand: "gemessen", vollstaendig: false, zeitraum: { von: "2026-12-07", bis: "2026-12-13" },
  angenommen: { gelesen: true, liste: [BE("a1", "Schicht ohne Besetzung"), BE("a2", "Einweisung fehlt"), BE("a3", "Tankbeleg prüfen")] },
  verschwunden: { gelesen: true, liste: [BE("v1", "Rechnung fehlt", { grund: "quelle_stumm" })] },
  vertagt: { gelesen: true, liste: [BE("t1", "LV-Hülle läuft aus", { danach: "noch_vertagt", grund: "Nachtrag in Prüfung" })] },
  abgelehnt: { gelesen: true, liste: [] }, geschlossen: { gelesen: false, liste: [] } };
if (v === "bilanz") inhalt = <section className="lage start-seite sx"><BilanzStunden an bilanz={BILANZ} vorher={[{ id: "a1" }]} /><div style={{ height: 12 }} /><BilanzSchirm bilanz={BILANZ} /></section>;
const MA = v.startsWith("ma");
createRoot(document.getElementById("root")).render(MA ? inhalt : (
  <div className="shell">
    <aside className="side no-print" aria-label="Menü (Attrappe)" />
    <main className="main"><div className="content">{inhalt}</div></main>
  </div>
));
