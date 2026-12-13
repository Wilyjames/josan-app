// ============================================================
//  Z1 · t7 (13.12) — SCÈNE « Mein digitaler Zwilling » servi par la file PAR PROFIL (banc t7-mein-zwilling-profil-1213-browser).
//  Le VRAI écran sous la VRAIE feuille de l'app, coque .shell > .content, DONNÉES INVENTÉES, aucun réseau.
//  ?an=1 : clé zwilling:q2_konzept_1213 + ein_zustand (la réponse de zwilling_mein_zwilling_profil_lesen, mise en forme par
//  profilAntwort) ; sans : la réponse d'hier · ?v=std|premium|d1 · ?dark=1.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import MeinZwilling from "../../components/MeinZwilling.jsx";
import { profilAntwort } from "../../../zwillingRegler/q2/meinZwillingProfil.js";

const q = new URLSearchParams(location.search);
const an = q.get("an") === "1";
const v = q.get("v") || "std";
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
schalterLeserSetzen(() => ({ "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an", "tagesbericht:ablauf": "an",
  ...(v !== "std" ? { "ui:mein_zwilling_premium_1205": "an" } : {}),
  ...(v === "d1" ? { "zwilling:premium_ueberall_1213": "an" } : {}),
  ...(an ? { "zwilling:q2_konzept_1213": "an", "zwilling:ein_zustand_1213": "an" } : {}) }));
const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);

const FP = { kette_id: "funktion_folge:fuhrpark_check:a1", aufgabe_id: "kette:funktion_folge:fuhrpark_check:a1:folge_1", ablauf_id: "fuhrpark_check",
  name: "Fuhrpark-Check vor der Baustellenwoche", nr: 1, anzahl: 3, titel: "Fahrzeug prüfen und Mängel im Fahrtenbuch vermerken", funktion_id: "fp", funktion: "Fuhrpark",
  frist: "2026-12-11", naechster: { nr: 2, funktion_id: "fp", name: "Fuhrpark" } };
const AKTE = { kette_id: "funktion_folge:akte:b1", aufgabe_id: "kette:funktion_folge:akte:b1:folge_1", ablauf_id: "akte", name: "Akte", nr: 1, anzahl: 2,
  titel: "Akte anlegen", funktion_id: "vw", funktion: "Verwaltung", frist: null, naechster: null };
const A1 = { id: "tba-aaaaaaaa-0001", titel: "Reifen bestellen", funktion: "Fuhrpark", als: "haupt", frist: "2026-12-11T10:00:00Z", empfang: null };
const A3 = { id: "tba-bbbbbbbb-0001", titel: "Akte nachreichen", funktion: "Verwaltung", als: "vertretung", frist: null, empfang: null };
const HIER = { heute: "2026-12-09", funktionen: [{ funktion_id: "fp", name: "Fuhrpark", als: "haupt" }, { funktion_id: "vw", name: "Verwaltung", als: "vertretung" }],
  schritte: [FP, AKTE], schritte_gelesen: true, auftraege: [A1, A3], signale: [{ typ: "fahrzeug_bedarf", funktion_id: "fp", funktion: "Fuhrpark" }],
  vertretung: { ich_vertrete: [{ funktion_id: "vw", funktion: "Verwaltung", datum: "2026-12-09", titular: "Titular Verwaltung" }],
    mich_vertreten: [{ funktion_id: "fp", funktion: "Fuhrpark", rang: 1, name: "Vertreter Fuhrpark", heute: false }] } };
const SERVER = { ...HIER,
  schritte: [{ ...FP, profil: "fuhrpark", aus_schlange: true }, { ...AKTE, ueber_funktion: true }],
  auftraege: [{ ...A1, profil: "fuhrpark", aus_schlange: true, nur_traeger: false },
    { id: "tba-cccccccc-0001", titel: "Prüfbericht der Qualitätsprüfung ansehen und gegenzeichnen", funktion: "Qualitätsprüfung", als: "haupt", frist: "2026-12-14T10:00:00Z",
      empfang: null, profil: "fuhrpark", aus_schlange: true, nur_traeger: true },
    { ...A3, ueber_funktion: true }],
  vertretung: { art: "profil", ich_vertrete: [{ profil: "verwaltung", durch: "fuhrpark", datum: "2026-12-09" }],
    mich_vertreten: [{ profil: "fuhrpark", durch: "material", heute: true }] } };
const lesen = async () => (an ? profilAntwort(SERVER) : HIER);
const gesten = { weitergeben: async () => ({ erledigt: "x" }) };

createRoot(document.getElementById("root")).render(
  <div className="shell">
    <main className="content" style={{ gridColumn: "1 / -1" }}>
      <MeinZwilling lesen={lesen} gesten={gesten} uebernehmen={async () => ({})} ich={{ kontoId: "k", name: "", drole: "fuhrpark" }} heute="2026-12-09" />
    </main>
  </div>,
);
