// ============================================================
//  Z1 · N3 « reste Q2 », A5 = ligne 159 de C (13.12.2026) — SCÈNE « Vom Ereignis gestartet » (captures). DONNÉES INVENTÉES,
//  aucun réseau. La Lage : l'Ablauf-Kontrolle (premium), l'Engpass je Träger, puis la carte « Vom Ereignis gestartet » lue
//  par une porte en mémoire (clé n3:q2_reste_1213 allumée, profil principal Geschäftsführung).
//  ?dark=1 · ?leer=1 (aucun événement) · ?fehler=1 (la lecture refuse) · ?aus=1 (clé éteinte : la Kontrolle d'hier)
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
const um = (tage, hhmm) => { const d = new Date(`${HEUTE}T${hhmm}:00Z`); d.setUTCDate(d.getUTCDate() + tage); return d.toISOString(); };
const st = (art, tun, ablauf, nr, stufe, name, stand, gestartet, am) => ({ art, tun, ablauf, nr, stufe, name, stand, gestartet, am });
const STARTS = [
  st("neuer_auftrag", "starten", "neue_baustelle", 1, 1, "Neue Baustelle", "offen", true, um(0, "09:41")),
  st("baustellenende", "starten", "baustellenende", 1, 1, "Baustellenende", "offen", false, um(0, "08:15")),
  st("aufnahme", "starten", "neueinstellung", 1, 1, "Neueinstellung", "angenommen", true, um(-1, "17:20")),
  st("ausfall", "starten", "abwesenheit_ersatz", 1, 0, "Abwesenheit · Ersatz", "offen", false, um(-1, "16:02")),
  st("ln_abgelehnt", "melden", "ln_anforderung", 4, 1, "LN-Anforderung", "offen", false, um(-1, "11:30")),
  st("baustellenende", "starten", "baustellenende", 1, 1, "Baustellenende", "automatisch", false, um(-2, "14:05")),
  st("neuer_auftrag", "starten", "neue_baustelle", 1, 1, "Neue Baustelle", "verworfen", false, um(-3, "10:12")),
];
const D = q.get("leer") === "1" ? { starts: [] } : { starts: STARTS };
const lesen = async () => (q.get("fehler") === "1" ? { fehler: true, code: "42501" } : D);
const AKD = { gelesen: true, tag: HEUTE, alles: true, befunde: [] };

createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content">
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <AblaufKontrolle start={AKD} engpass={{ lesen: async () => ({ gelesen: true, tag: HEUTE, schritte: 0, traeger: [] }), drole: "chefin" }} ereignisStart={{ lesen, drole: "chefin" }} />
    </div>
  </div></main></div>,
);
