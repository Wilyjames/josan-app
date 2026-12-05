// ============================================================
//  « MEIN DIGITALER ZWILLING » — SCÈNE DU BANC NAVIGATEUR (mein-zwilling-browser.test.js).
//  Le VRAI écran MeinZwilling sous la VRAIE feuille de l'app, dans la coque .shell > .content, avec la réponse du serveur
//  telle que tagesbericht_mein_zwilling_lesen la rend pour trois profils (DONNÉES INVENTÉES, aucun réseau) :
//  ?p=fuhrpark (titulaire + remplaçant du jour) · ?p=material (remplaçant de la Verwaltung) · ?p=leer (sans fonction).
//  ?dark=1 html[data-theme=dark]. Les gestes vont dans window.__aufrufe (les portes d'aujourd'hui, simulées).
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../styles.js";
import { setDemo } from "../../../lib/storage.js";
import MeinZwilling from "../../../modules/tagesbericht/components/MeinZwilling.jsx";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);

const H = "2026-12-09";
const vertretung = (ich, mich) => ({ ich_vertrete: ich, mich_vertreten: mich });
const DATEN = {
  fuhrpark: {
    heute: H,
    funktionen: [{ funktion_id: "fp", name: "Fuhrpark", als: "haupt" }, { funktion_id: "lager", name: "Lager & Material", als: "vertretung" }],
    schritte: [
      { kette_id: "funktion_folge:fuhrpark_check:a1", aufgabe_id: "kette:funktion_folge:fuhrpark_check:a1:folge_1", ablauf_id: "fuhrpark_check",
        name: "Fahrzeugwechsel", nr: 1, anzahl: 3, titel: "Fahrzeug prüfen und Schäden melden", funktion_id: "fp", funktion: "Fuhrpark", frist: "2026-12-10",
        naechster: { nr: 2, funktion_id: "vw", name: "Verwaltung" } },
      { kette_id: "funktion_folge:neue_baustelle:b4", aufgabe_id: "kette:funktion_folge:neue_baustelle:b4:folge_3", ablauf_id: "neue_baustelle",
        name: "Neue Baustelle", nr: 3, anzahl: 3, titel: "Material für die erste Woche bereitstellen", funktion_id: "lager", funktion: "Lager & Material", frist: "2026-12-11",
        naechster: null },
    ],
    schritte_gelesen: true,
    auftraege: [
      { id: "tba-aaaaaaaa-0001", titel: "Winterreifen für drei Transporter bestellen", funktion: "Fuhrpark", als: "haupt", frist: "2026-12-11T10:00:00Z", empfang: null },
      { id: "tba-bbbbbbbb-0002", titel: "Ladungssicherung nachkaufen", funktion: "Lager & Material", als: "vertretung", frist: "2026-12-12T10:00:00Z", empfang: { art: "uebernommen", von_mir: true } },
    ],
    signale: [{ typ: "fahrzeug_bedarf", funktion_id: "fp", funktion: "Fuhrpark" }, { typ: "bestand_niedrig", funktion_id: "lager", funktion: "Lager & Material" }],
    vertretung: vertretung([{ funktion_id: "lager", funktion: "Lager & Material", datum: H, rang: 1, titular: "Lena Lager" }, { funktion_id: "lager", funktion: "Lager & Material", datum: "2026-12-10", rang: 1, titular: "Lena Lager" }],
      [{ funktion_id: "fp", funktion: "Fuhrpark", rang: 1, name: "Quentin Qualität", heute: false }]),
  },
  material: {
    heute: H,
    funktionen: [{ funktion_id: "vw", name: "Verwaltung", als: "vertretung" }],
    schritte: [{ kette_id: "funktion_folge:akte:b1", aufgabe_id: "kette:funktion_folge:akte:b1:folge_1", ablauf_id: "akte", name: "Personalakte", nr: 1, anzahl: 2,
      titel: "Akte anlegen", funktion_id: "vw", funktion: "Verwaltung", frist: "2026-12-09", naechster: { nr: 2, funktion_id: "fp", name: "Fuhrpark" } }],
    schritte_gelesen: true,
    auftraege: [{ id: "tba-cccccccc-0003", titel: "Unterlagen für die Prüfung nachreichen", funktion: "Verwaltung", als: "vertretung", frist: "2026-12-10T10:00:00Z", empfang: null }],
    signale: [],
    vertretung: vertretung([{ funktion_id: "vw", funktion: "Verwaltung", datum: H, rang: 1, titular: "Vera Verwaltung" }], []),
  },
  leer: { heute: H, funktionen: [], schritte: [], schritte_gelesen: true, auftraege: [], signale: [], vertretung: vertretung([], []) },
};
window.__aufrufe = [];
const p = q.get("p") || "fuhrpark";
const lesen = async () => { window.__aufrufe.push({ lesen: p }); return DATEN[p]; };
const gesten = { weitergeben: async (a) => { window.__aufrufe.push({ weitergeben: a.aufgabeId, mit: a.mitWeitergabe }); return { erledigt: a.aufgabeId, weitergegeben: a.mitWeitergabe ? "x" : null }; } };
const uebernehmen = async (a) => { window.__aufrufe.push({ uebernehmen: a.id }); return { id: a.id }; };

createRoot(document.getElementById("root")).render(
  <div className="shell">
    <main className="content" style={{ gridColumn: "1 / -1" }}>
      <MeinZwilling lesen={lesen} gesten={gesten} uebernehmen={uebernehmen} ich={{ kontoId: "k", name: "", drole: p }} heute={H} />
    </main>
  </div>,
);
