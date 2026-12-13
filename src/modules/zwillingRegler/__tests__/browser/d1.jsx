// ============================================================
//  Z1 · D1 (13.12.2026) — SCÈNE « Zwilling premium überall » (captures AVANT/APRÈS). DONNÉES INVENTÉES, aucun réseau.
//  Les VRAIS composants sous la VRAIE feuille de l'app. ?p=0 : clé zwilling:premium_ueberall_1213 éteinte (l'écran d'hier).
//  ?v=ma|ma-tiroir|ma-leer|ma-platz|kompass|kompass-leer|kompass-stumm   ?dark=1
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { MaZwillingDarstellung } from "../../raccord7/MaZwilling.jsx";
import MeinZwillingPlatz from "../../../maHeute/components/MeinZwillingPlatz.jsx";
import Kompass from "../../../../components/Kompass.jsx";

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
const MA = v.startsWith("ma");
createRoot(document.getElementById("root")).render(MA ? inhalt : (
  <div className="shell">
    <aside className="side no-print" aria-label="Menü (Attrappe)" />
    <main className="main"><div className="content">{inhalt}</div></main>
  </div>
));
