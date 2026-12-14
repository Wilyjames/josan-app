// ============================================================
//  Z1 · N3 (13.12.2026) — SCÈNE « le goulot commande » (ligne 24 ; captures). DONNÉES INVENTÉES, aucun réseau.
//  La Lage : l'Ablauf-Kontrolle, « Engpass je Träger » et « Vom Ereignis gestartet », le goulot du Leitstand = maillon 2
//  (Geplant, Einsatzleitung). Ce qui le sert passe d'abord, marqué « Engpass zuerst » ; un Ablauf d'absence garde sa place.
//  ?dark=1 · ?klassisch=1 (sans la vue premium) · ?aus=1 (clé n3 éteinte : l'ordre d'hier) · ?ohne=1 (aucun goulot)
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import AblaufKontrolle from "../../etape6/components/AblaufKontrolle.jsx";
import { _engpassGliedSetzen } from "../../q2rest/engpassFuehrt.js";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { "zwilling:ablauf_kontrolle_1213": "an", "tagesbericht:design": "an", ...(q.get("klassisch") === "1" ? {} : { "zwilling:premium_ueberall_1213": "an" }),
  ...(q.get("aus") === "1" ? {} : { "n3:q2_reste_1213": "an" }) };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
_engpassGliedSetzen(q.get("ohne") === "1" ? null : 2);   // le goulot du Soll, tel que le Leitstand le publie (HF2 #47)

const HEUTE = "2026-12-13";
const tag = (n) => { const d = new Date(`${HEUTE}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const B = (art, k, name, nr, anzahl, titel, profil, tage, ursachen = []) => ({ art, kette_id: `funktion_folge:${k}`, ablauf_id: k.split(":")[0], name, nr, anzahl, titel,
  frist: tag(-tage), tage, traeger: { art: "profil", profil }, ursachen });
const AKD = { gelesen: true, tag: HEUTE, alles: true, befunde: [
  B("verspaetet", "neuer_auftrag:k1", "Neuer Auftrag", 3, 5, "Kalkulation freigeben", "projektmanager", 4, [{ art: "frist", am: tag(-4) }]),
  B("verspaetet", "abwesenheit_ersatz:k2", "Abwesenheit · Ersatz", 2, 4, "Ersatz suchen", "einsatzleiter", 3),
  B("verspaetet", "neueinstellung:k3", "Neueinstellung", 2, 4, "Erste Schicht planen", "einsatzleiter", 1, [{ art: "frist", am: tag(-1) }]),
  B("uebersprungen", "baustellenende:k4", "Baustellenende", 2, 4, "Abnahme dokumentieren", "qm", 0),
] };
const tr = (k, art, name, profil, offen, verspaetet, max_tage, faelle, folgeschritte, wartestunden) =>
  ({ schluessel: k, art, name, profil, offen, verspaetet, max_tage, faelle, folgeschritte, wartestunden, aeltester: null, vertretung: null, abwesend: false });
const TD = { gelesen: true, tag: HEUTE, schritte: 9, traeger: [
  tr("a1", "person", "Lena Erfunden", "projektmanager", 4, 2, 4, 3, 5, 160),
  tr("a2", "profil", null, "einsatzleiter", 3, 1, 1, 2, 3, 70),
  tr("a3", "person", "Quirin Muster (erfunden)", "qm", 2, 0, 0, 1, 1, 30),
] };
const st = (art, ablauf, name, stunden, gestartet = false) => ({ art, ablauf, name, nr: 1, anlass: `zwilling:${art}:x`, stufe: 1, am: `${HEUTE}T0${stunden}:00:00Z`, gestartet, stand: gestartet ? "gestartet" : "offen" });
const SD = { gelesen: true, starts: [st("neuer_auftrag", "neue_baustelle", "Neue Baustelle", 9), st("ausfall", "abwesenheit_ersatz", "Abwesenheit · Ersatz", 8),
  st("aufnahme", "neueinstellung", "Neueinstellung", 7), st("ln_abgelehnt", "ln_anforderung", "LN anfordern", 6)] };

createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content">
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <AblaufKontrolle start={AKD} engpass={{ start: TD, drole: "chefin" }} ereignisStart={{ start: SD, drole: "chefin" }} />
    </div>
  </div></main></div>,
);
