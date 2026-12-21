// ============================================================
//  M3 hotfix (08.12) — SCÈNE « Mein digitaler Zwilling · Fokus » (banc mein-fokus-1208-browser, captures).
//  Le VRAI écran sous la VRAIE feuille de l'app, coque de l'app (.shell > aside.side + main.main > .content), DONNÉES INVENTÉES (aucune personne), aucun réseau.
//  ?p=buchhaltung : le cas de la capture (fonction « Buchhaltung & Digitalisierung » ; AVANT : 7 étapes du moteur d'autres
//  fonctions, porteur figé ; APRÈS (?an=1) : le serveur ne rend que les étapes de SES fonctions du jour)
//  | fuhrpark : le porteur du jour de Lager & Fuhrpark (qui les reçoit après) | leer : rien en cours.
//  ?an=1 : clé zwilling:mein_fokus_1208 · sans : la prod (premium + profil-schritte + schritt_ende AN) · ?dark=1.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import MeinZwilling from "../../components/MeinZwilling.jsx";

const q = new URLSearchParams(location.search);
const AN = q.get("an") === "1";
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
schalterLeserSetzen(() => ({ "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an",
  "zwilling:schritt_ende_1204": "an", "ui:mein_zwilling_premium_1205": "an", "zwilling:mein_profil_schritte_1208": "an",
  ...(AN ? { "zwilling:mein_fokus_1208": "an" } : {}) }));
const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);

const H = "2026-12-08";
const n = (vorgang, name, nr, anzahl, titel, frist, funktion, extra = {}) => ({ vorgang, ablauf: vorgang, name, nr, anzahl, titel, frist, funktion, via: "funktion", ...extra });
// les 7 étapes de la capture (catalogue : leur fonction d'étape n'est PAS « buchhaltung »)
const FREMD = [
  n("v-fs", "Führerschein: Kontrolle und Erneuerung", 1, 3, "Führerscheine der Fahrer kontrollieren (Ablauf, Klasse)", "2026-12-04", "Fuhrpark-Übergabe"),
  n("v-ust", "Monatliche Umsatzsteuer und BWA", 1, 4, "Tankbelege des Monats für Lexoffice bereitstellen", "2026-12-04", "Tank & LN"),
  n("v-audit", "Audit-Probe und Nachweis-Paket", 1, 1, "Fehlende LN zur Audit-Probe nachreichen", "2026-12-07", "LN & Ausgangsrechnung", { via: "profil" }),
  n("v-tank", "Monatliche Tankkontrolle: Verbrauch und Fahrtkosten", 1, 5, "Tankverlauf und Verbrauch je Fahrzeug kontrollieren", "2026-12-07", "Tank & LN"),
  n("v-nehmen", "Fahrzeug nehmen: Übernahme durch einen Mitarbeiter", 1, 4, "Fahrzeuganfrage des Mitarbeiters bearbeiten und Fahrzeug zuordnen", "2026-12-07", "Fuhrpark-Übergabe"),
  n("v-ja", "Jahresabschluss und Bilanz", 1, 6, "Inventur: Lagerbestand erfassen", "2026-12-09", "Material & Logistik"),
  n("v-fz", "Fahrzeug: Anmeldung, TÜV, Wartung, Versicherung", 1, 6, "Fuhrpark: Anmeldung, TÜV oder Wartung terminieren", "2026-12-09", "Lager & Fuhrpark"),
];
// ce que la fonction « buchhaltung » porte vraiment (étapes du catalogue à funktion_id = buchhaltung)
const EIGEN = [
  n("v-ust3", "Monatliche Umsatzsteuer und BWA", 3, 4, "Ausgangsrechnungen des Monats in Lexoffice zuordnen", "2026-12-08", "Buchhaltung & Digitalisierung"),
  n("v-ja4", "Jahresabschluss und Bilanz", 4, 6, "Konten abstimmen und offene Posten klären (Steuerberater)", "2026-12-15", "Buchhaltung & Digitalisierung"),
];
const BH = { heute: H, funktionen: [{ funktion_id: "buchhaltung", name: "Buchhaltung & Digitalisierung", als: "haupt" }], schritte: [], schritte_gelesen: true,
  auftraege: [], signale: [], vertretung: { ich_vertrete: [], mich_vertreten: [] } };
const FP = { heute: H, funktionen: [{ funktion_id: "lager_fuhrpark", name: "Lager & Fuhrpark", als: "haupt" }, { funktion_id: "fuhrpark_uebergabe", name: "Fuhrpark-Übergabe", als: "vertretung" }],
  schritte: [{ kette_id: "k1", aufgabe_id: "kette:k1:folge_2", ablauf_id: "fahrzeug", name: "Fahrzeug: Anmeldung, TÜV, Wartung, Versicherung", nr: 2, anzahl: 6,
    titel: "Autoversicherung prüfen und aktualisieren", funktion_id: "lager_fuhrpark", funktion: "Lager & Fuhrpark", frist: "2026-12-10",
    naechster: { nr: 3, funktion_id: "lager_fuhrpark", name: "Lager & Fuhrpark" } }],
  schritte_gelesen: true,
  auftraege: [{ id: "tba-0001", titel: "Winterreifen für drei Transporter bestellen", funktion: "Lager & Fuhrpark", als: "haupt", frist: "2026-12-11T10:00:00Z", empfang: null }],
  signale: [{ typ: "fahrzeug_bedarf", funktion_id: "lager_fuhrpark", funktion: "Lager & Fuhrpark" }],
  vertretung: { ich_vertrete: [{ funktion_id: "fuhrpark_uebergabe", funktion: "Fuhrpark-Übergabe", datum: H, titular: "Kollege A." }], mich_vertreten: [{ funktion_id: "lager_fuhrpark", funktion: "Lager & Fuhrpark", rang: 1, name: "Kollegin B.", heute: false }] } };
const p = q.get("p") || "buchhaltung";
const DATEN = { buchhaltung: BH, fuhrpark: FP, leer: BH };
const NETZ = {
  buchhaltung: AN ? EIGEN : FREMD,   // le serveur : AVANT porteur figé ; APRÈS les fonctions du jour
  fuhrpark: AN ? FREMD.filter((z) => /Fuhrpark|Material/.test(z.funktion)) : [],
  leer: [],
};
const lesen = async () => DATEN[p];
const netzLesen = async () => ({ schritte: NETZ[p] });
const gesten = { weitergeben: async () => ({ erledigt: "x" }) };

createRoot(document.getElementById("root")).render(
  <div className="shell">
    <aside className="side no-print" aria-label="Menü (Attrappe)" />
    <main className="main">
      <div className="content">
        <MeinZwilling lesen={lesen} gesten={gesten} uebernehmen={async () => ({})} ich={{ kontoId: "k", name: "", drole: "master" }} heute={H} netzLesen={netzLesen} />
      </div>
    </main>
  </div>,
);
