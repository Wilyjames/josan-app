// ============================================================
//  Z1 · N3 « reste Q2 », contre-audit 6.A1 (13.12.2026) — SCÈNE « Engpass je Träger » (captures). DONNÉES INVENTÉES, aucun réseau.
//  La Lage : l'Ablauf-Kontrolle (premium) puis, clé n3:q2_reste_1213 allumée et profil principal Geschäftsführung, la carte
//  « Engpass je Träger » lue par une porte en mémoire.
//  ?dark=1 · ?leer=1 (aucun Schritt ouvert) · ?fehler=1 (la lecture refuse) · ?aus=1 (clé éteinte : la Kontrolle d'hier)
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import AblaufKontrolle from "../../etape6/components/AblaufKontrolle.jsx";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { "zwilling:ablauf_kontrolle_1213": "an", "zwilling:premium_ueberall_1213": "an", "tagesbericht:design": "an",
  ...(q.get("aus") === "1" ? {} : { "n3:q2_reste_1213": "an" }) };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const HEUTE = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
const tag = (n) => { const d = new Date(`${HEUTE}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const tr = (k, art, name, profil, offen, verspaetet, max_tage, faelle, folgeschritte, wartestunden, aeltester, vertretung = null, abwesend = false) =>
  ({ schluessel: k, art, name, profil, offen, verspaetet, max_tage, faelle, folgeschritte, wartestunden, aeltester, vertretung, abwesend });
const alt = (name, titel, nr, anzahl, seit, frist) => ({ name, titel, nr, anzahl, seit: tag(seit), frist: frist == null ? null : tag(frist), tage: frist != null && frist < 0 ? -frist : 0 });
const TRAEGER = [
  tr("a1", "person", "Erik Probe (erfunden)", "einsatzleiter", 5, 3, 6, 4, 9, 412, alt("Abwesenheit · Ersatz", "Ersatz suchen", 2, 4, -8, -6), { art: "person", name: "Tara Beispiel (erfunden)", profil: "teamleiter" }),
  tr("a2", "person", "Fiona Test (erfunden)", "fuhrpark", 3, 2, 4, 3, 5, 188, alt("Neuer Auftrag", "Fahrzeuge zuteilen", 3, 5, -6, -4), { art: "profil", profil: "einsatzleiter" }, true),
  tr("a3", "person", "Quirin Muster (erfunden)", "qm", 2, 1, 1, 2, 3, 61, alt("Baustellenende", "Abnahme dokumentieren", 2, 4, -3, -1)),
  tr("a4", "profil", null, "verwaltung", 2, 0, 0, 2, 2, 40, alt("Aufnahme", "Unterlagen prüfen", 1, 3, -2, 3)),
  tr("a5", "person", "Lena Erfunden", "projektmanager", 1, 0, 0, 1, 2, 20, alt("Neuer Auftrag", "Kalkulation freigeben", 2, 5, -1, 2), { art: "person", name: "Max Platzhalter (erfunden)", profil: "chefin" }),
  tr("a6", "ohne", null, null, 1, 0, 0, 1, 0, 9, alt("Abwesenheit · Ersatz", "Abschluss", 4, 4, 0, null)),
];
const D = q.get("leer") === "1" ? { gelesen: true, tag: HEUTE, schritte: 0, traeger: [] }
  : { gelesen: true, tag: HEUTE, schritte: TRAEGER.reduce((n, t) => n + t.offen, 0), traeger: TRAEGER };
const lesen = async () => (q.get("fehler") === "1" ? { fehler: true, code: "42501" } : D);
const AKD = { gelesen: true, tag: HEUTE, alles: true, befunde: [
  { art: "verspaetet", kette_id: "funktion_folge:abwesenheit_ersatz:k1", ablauf_id: "abwesenheit_ersatz", name: "Abwesenheit · Ersatz", nr: 2, anzahl: 4, titel: "Ersatz suchen",
    frist: tag(-6), tage: 6, traeger: { art: "person", profil: "einsatzleiter" }, ursachen: [{ art: "frist", am: tag(-6) }, { art: "start", am: `${tag(-8)}T07:00:00Z` }] },
  { art: "ohne_vertretung", kette_id: "funktion_folge:neuer_auftrag:k2", ablauf_id: "neuer_auftrag", name: "Neuer Auftrag", nr: 3, anzahl: 5, titel: "Fahrzeuge zuteilen",
    frist: tag(-4), traeger: { art: "person", profil: "fuhrpark" }, ursachen: [{ art: "abwesend", am: tag(-2) }, { art: "keine_vertretung" }] },
] };

createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content">
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <AblaufKontrolle start={AKD} engpass={{ lesen, drole: "chefin" }} />
    </div>
  </div></main></div>,
);
