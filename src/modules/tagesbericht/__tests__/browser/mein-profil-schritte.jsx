// ============================================================
//  M3-DF (08.12) — SCÈNE « Mein digitaler Zwilling » + étapes de PROFIL (banc mein-profil-schritte-1208-browser).
//  Le VRAI écran sous la VRAIE feuille de l'app, coque .shell > .content, DONNÉES INVENTÉES, aucun réseau.
//  ?p=ohne (membre sans fonction, une étape de profil + une partie) | voll (porteur + profil) · ?an=1 : clé
//  zwilling:mein_profil_schritte_1208 (+ schritt_ende : le bloc du moteur, une étape) · ?premium=1 · ?dark=1.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import MeinZwilling from "../../components/MeinZwilling.jsx";
import { ZUSTAENDE } from "../mein-zwilling-premium-daten.js";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
schalterLeserSetzen(() => ({ "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an",
  "zwilling:schritt_ende_1204": "an",
  ...(q.get("premium") === "1" ? { "ui:mein_zwilling_premium_1205": "an" } : {}),
  ...(q.get("an") === "1" ? { "zwilling:mein_profil_schritte_1208": "an" } : {}) }));
const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);

const PROFIL = { kette_id: "funktion_folge:fahrzeug_nehmen:s01", aufgabe_id: "kette:funktion_folge:fahrzeug_nehmen:s01:folge_1", ablauf_id: "fahrzeug_nehmen",
  name: "Fahrzeug nehmen: Übernahme durch einen Mitarbeiter", nr: 1, anzahl: 4, titel: "Fahrzeuganfrage des Mitarbeiters bearbeiten und Fahrzeug zuordnen",
  funktion_id: "fp", funktion: "Fuhrpark", frist: "2026-12-20", naechster: { nr: 2, funktion_id: "fp", name: "Fuhrpark" }, via: "profil", profil: "fuhrpark" };
const TEIL = { ...PROFIL, aufgabe_id: "kette:funktion_folge:baustellenende:s03:folge_3:teil_2", ablauf_id: "baustellenende", name: "Baustellenende", nr: 3, anzahl: 4,
  titel: "Schlussrechnung der Baustelle vorbereiten", funktion: "Projektmanager", via: "teil", teil: 2, teile_anzahl: 2, naechster: null };
const DATEN = {
  ohne: { heute: "2026-12-09", funktionen: [], schritte: [PROFIL, TEIL], schritte_gelesen: true, auftraege: [], signale: [], vertretung: { ich_vertrete: [], mich_vertreten: [] } },
  voll: { ...ZUSTAENDE.fuhrpark, schritte: [...ZUSTAENDE.fuhrpark.schritte, PROFIL, TEIL] },
};
const p = q.get("p") || "ohne";
// clé AUS : le serveur ne rend pas les étapes de profil (la réponse d'hier)
const lesen = async () => (q.get("an") === "1" ? DATEN[p] : { ...DATEN[p], schritte: DATEN[p].schritte.filter((z) => !z.via) });
const netzLesen = async () => ({ schritte: [{ vorgang: "v-1", ablauf: "fahrzeug_nehmen", name: "Fahrzeug nehmen: Übernahme durch einen Mitarbeiter", nr: 2, anzahl: 4,
  titel: "Fahrzeugübernahme prüfen (Protokoll, km, Tank, Fotos, Vorschäden)", frist: "2026-12-20" }] });
const gesten = { weitergeben: async () => ({ erledigt: "x" }) };

createRoot(document.getElementById("root")).render(
  <div className="shell">
    <main className="content" style={{ gridColumn: "1 / -1" }}>
      <MeinZwilling lesen={lesen} gesten={gesten} uebernehmen={async () => ({})} ich={{ kontoId: "k", name: "", drole: "fuhrpark" }} heute="2026-12-09" netzLesen={netzLesen} />
    </main>
  </div>,
);
