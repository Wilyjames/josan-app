// ============================================================
//  Z1 HOTFIX 2 (13.12) — SCÈNE « Was bei dir liegt » (banc hotfix-profil-1213-browser, captures AVANT / APRÈS).
//  Le VRAI écran (MeinZwilling → MeinZwillingFokus) sous la VRAIE feuille de l'app, coque de l'app, DONNÉES INVENTÉES, aucun réseau.
//  ?p=master   : le compte de la propriétaire (principal Administrator, 15 profils en secondaire).
//                AVANT : le serveur d'hier lui donne « aus dem Katalog » les 6 étapes de la capture (Fuhrpark, Lohn, Verwaltung,
//                Projekt-Controlling) ; APRÈS (?an=1, fix:nur_hauptprofil_1213) : plus aucune — il reste SES étapes.
//  ?p=material : un compte Materialwirtschaft avec Fuhrpark en secondaire (Träger Fuhrpark) : APRÈS, il reçoit les étapes Fuhrpark.
//  ?p=leer     : rien en cours (état vide).
//  ?an=1 : clé serveur simulée (catalogue filtré) + zwilling:fokus_premium_1213 · ?dark=1 : sombre.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import MeinZwilling from "../../components/MeinZwilling.jsx";

const q = new URLSearchParams(location.search);
const AN = q.get("an") === "1";
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const KARTE = { "tagesbericht:modul": "an", "tagesbericht:design": "an", "zwilling:mein_zwilling_1205": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an",
  "zwilling:schritt_ende_1204": "an", "ui:mein_zwilling_premium_1205": "an", "zwilling:mein_profil_schritte_1208": "an", "zwilling:mein_fokus_1208": "an",
  "zwilling:katalog_verteilung_1213": "an",
  ...(AN ? { "zwilling:fokus_premium_1213": "an", "fix:nur_hauptprofil_1213": "an" } : {}) };
schalterLeserSetzen(() => KARTE);
_readFromFuerBank(KARTE);
const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);

const H = "2026-12-10";
const k = (modell, name, nr, anzahl, titel, frist, profil, extra = {}) => ({ kette_id: `funktion_folge:${modell}:p1`, aufgabe_id: `kette:funktion_folge:${modell}:p1:folge_${nr}`,
  ablauf_id: modell, name, nr, anzahl, titel, frist, funktion: null, via: "katalog", profil, vertretung: false, ...extra });
// les 6 étapes de la capture (ce que le serveur d'hier donnait au compte master par ses 15 profils)
const KATALOG_ALT = [
  k("fahrzeug_schaden", "Panne, Schaden oder Unfall mit einem Fahrzeug", 1, 4, "Schaden aufnehmen und Fotos sichern", "2026-12-04", "fuhrpark"),
  k("fahrzeug_nehmen", "Fahrzeug nehmen", 1, 2, "Fahrzeuganfrage bearbeiten und Fahrzeug zuordnen", "2026-12-07", "fuhrpark"),
  k("fahrzeug_nehmen", "Fahrzeug nehmen", 2, 2, "Übergabeprotokoll prüfen", "2026-12-08", "fuhrpark"),
  k("monatsabschluss_lohn", "Monatsabschluss Stunden und Lohn", 1, 5, "Einsatztabelle abschließen", "2026-12-10", "lohn"),
  k("abwesenheit_ersatz", "Krankmeldung oder Absage", 1, 3, "Krankmeldung erfassen und Ersatz suchen", "2026-12-11", "verwaltung"),
  k("projekt_controlling", "Projekt-Controlling", 1, 4, "Soll/Ist je Projekt prüfen", "2026-12-16", "statistiker"),
];
// ce que le compte Materialwirtschaft (Fuhrpark en secondaire) reçoit APRÈS
const KATALOG_MATERIAL = [
  k("fahrzeug_schaden", "Panne, Schaden oder Unfall mit einem Fahrzeug", 1, 4, "Schaden aufnehmen und Fotos sichern", "2026-12-04", "fuhrpark", { traeger_quelle: "neben" }),
  k("fahrzeug_nehmen", "Fahrzeug nehmen", 1, 2, "Fahrzeuganfrage bearbeiten und Fahrzeug zuordnen", "2026-12-07", "fuhrpark", { traeger_quelle: "neben" }),
  k("kraftstoff_monat", "Monatliche Tankkontrolle", 2, 5, "Tankbelege mit den Fahrtenbüchern abgleichen", "2026-12-12", "kraftstoff", { traeger_quelle: "inhaberin" }),
  k("inventur", "Inventur Lager", 1, 3, "Bestand der Schutzausrüstung zählen", "2026-12-10", "material", { vertretung: true }),
];
const n = (vorgang, name, nr, anzahl, titel, frist, funktion, extra = {}) => ({ vorgang, ablauf: vorgang, name, nr, anzahl, titel, frist, funktion, via: "funktion", ...extra });
const NETZ_MASTER = [
  n("v-rechte", "Neue Konten und Rechte", 2, 3, "Zugang für die neue Einsatzleitung freigeben", "2026-12-09", "Administration"),
  n("v-backup", "Monatliche Datensicherung", 1, 2, "Sicherung des Monats prüfen und bestätigen", "2026-12-10", "Administration"),
  n("v-geraet", "Geräte und Lizenzen", 3, 4, "Lizenzen der Tablets für 2027 verlängern", "2026-12-18", "Administration"),
];
const NETZ_MATERIAL = [
  n("v-bestellung", "Materialbestellung", 2, 3, "Lieferschein der Schienenklemmen prüfen", "2026-12-11", "Material & Logistik"),
];
const basis = (funktionen, auftraege = []) => ({ heute: H, funktionen, schritte: [], schritte_gelesen: true, auftraege, signale: [],
  vertretung: { ich_vertrete: [], mich_vertreten: [] } });
const p = q.get("p") || "master";
const DATEN = {
  master: basis([{ funktion_id: "administration", name: "Administration", als: "haupt" }],
    [{ id: "tba-0001", titel: "Jahresplanung 2027 der Büroprofile vorbereiten", funktion: "Administration", als: "haupt", frist: "2026-12-15T10:00:00Z", empfang: null }]),
  material: basis([{ funktion_id: "material", name: "Material & Logistik", als: "haupt" }]),
  leer: basis([{ funktion_id: "administration", name: "Administration", als: "haupt" }]),
};
const NETZ = { master: NETZ_MASTER, material: NETZ_MATERIAL, leer: [] };
const KAT = { master: AN ? [] : KATALOG_ALT, material: AN ? KATALOG_MATERIAL : KATALOG_ALT.slice(0, 3), leer: [] };

createRoot(document.getElementById("root")).render(
  <div className="shell">
    <aside className="side no-print" aria-label="Menü (Attrappe)" />
    <main className="main">
      <div className="content">
        <MeinZwilling lesen={async () => DATEN[p]} gesten={{ weitergeben: async () => ({ erledigt: "x" }) }} uebernehmen={async () => ({})}
          ich={{ kontoId: "k", name: "", drole: p === "material" ? "material" : "master" }} heute={H} netzLesen={async () => ({ schritte: NETZ[p] })}
          katalogLesen={async () => ({ gelesen: true, schritte: KAT[p] })} reglerPorten={null} />
      </div>
    </main>
  </div>,
);
