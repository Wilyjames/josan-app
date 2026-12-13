// ============================================================
//  Z1 · N3 « reste Q2 », point 4 (13.12.2026) — SCÈNE « Prognose gegen Ist » (captures). DONNÉES INVENTÉES, aucun réseau.
//  Le Vorausblick de la Lage (premium), clé n3:q2_reste_1213 allumée : la vraie chaîne de calcul (vorausblickRechnen →
//  prognoseIstNachziehen → prognoseGegenIst) sur une fabrique de Bedarfsprognose inventée et une porte RPC en mémoire.
//  ?dark=1 · ?leer=1 (aucune photographie encore) · ?fehler=1 (la lecture refuse) · ?aus=1 (clé éteinte : la carte d'hier)
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import Vorausblick from "../../etape6/components/Vorausblick.jsx";
import { kwVon } from "../../etape6/vorausblick.js";
import { montagVon, isoJahrVon } from "../../q2rest/prognoseIst.js";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { "zwilling:ablauf_kontrolle_1213": "an", "zwilling:premium_ueberall_1213": "an", "tagesbericht:design": "an",
  ...(q.get("aus") === "1" ? {} : { "n3:q2_reste_1213": "an" }) };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
try { localStorage.removeItem("n3pi:gemerkt"); } catch { /* rien */ }
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const HEUTE = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const MO = montagVon(HEUTE);
const isoVon = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// ce que le plan dit, semaine par semaine (passé : l'Ist ; à venir : la prévision du jour)
const PLAN = new Map();
const setze = (k, bedarf, kapazitaet, f = "SAKRA") => PLAN.set(plus(MO, 7 * k), { bedarf, kapazitaet, f });
[[-6, 38, 38], [-5, 41, 37], [-4, 44, 44], [-3, 40, 35, "Sipo"], [-2, 46, 46], [-1, 42, 39], [0, 40, 37], [1, 45, 41], [2, 39, 39], [3, 43, 38, "BÜP"], [4, 41, 41]]
  .forEach(([k, b, c, f]) => setze(k, b, c, f));
// la fabrique : les KW de la fenêtre [jetzt, jetzt + 7·n − 1]
function prognose({ jetzt, horizontKW }) {
  const n = horizontKW || 4;
  const von = isoVon(jetzt);
  const zeilen = [];
  for (let i = 0; i <= n; i += 1) {
    const mo = plus(montagVon(von), 7 * i);
    if (mo > plus(von, 7 * n - 1)) break;
    const p = PLAN.get(mo); if (!p) continue;
    zeilen.push({ kw: kwVon(mo), isoJahr: isoJahrVon(mo), funktionKurz: p.f, bedarf: p.bedarf, kapazitaet: p.kapazitaet, defizit: Math.max(0, p.bedarf - p.kapazitaet), unsicher: [] });
  }
  return { zeilen, stand: { fehlendeQuellen: [] } };
}
const fabriken = async () => ({ prognose, vorschau: () => ({ dossiers: [] }) });

// les Anträge (accordés) des semaines passées et à venir — noms inventés, motif jamais rendu
const A = (id, von, bis, status = "genehmigt", typ = "urlaub") => ({ id, typ, status, name: `Person ${id} (erfunden)`, von, bis });
const ANTR = [A("a", plus(MO, -42), plus(MO, -38)), A("b", plus(MO, -35), plus(MO, -33)), A("c", plus(MO, -34), plus(MO, -31)),
  A("d", plus(MO, -21), plus(MO, -17)), A("e", plus(MO, -20), plus(MO, -19), "genehmigt", "abwesend"), A("f", plus(MO, -14), plus(MO, -12)),
  A("g", plus(MO, -7), plus(MO, -3)), A("h", plus(MO, -6), plus(MO, -5)), A("i", plus(MO, 8), plus(MO, 11)), A("j", plus(MO, 14), plus(MO, 15), "beantragt")];
const quellen = () => ({ weeks: [], sd: { mitarbeiter: [] }, verf: {}, antraege: ANTR, qualis: [], vw: { schulungen: [], maDokumente: [], dokumentTypen: [] } });

// les photographies déjà gardées (prises 9 à 12 jours avant chaque lundi) ; KW −4 : aucune
const FOTO = [];
const foto = (k, art, werte, vor = 9) => { const mo = plus(MO, -7 * k); FOTO.push({ iso_jahr: isoJahrVon(mo), kw: kwVon(mo), art, genommen_am: plus(mo, -vor), montag: mo, werte }); };
if (q.get("leer") !== "1") {
  foto(6, "abdeckung", { bedarf: 36, kapazitaet: 36, defizit: 0 }); foto(5, "abdeckung", { bedarf: 40, kapazitaet: 38, defizit: 2 }, 12);
  foto(3, "abdeckung", { bedarf: 38, kapazitaet: 38, defizit: 0 }); foto(2, "abdeckung", { bedarf: 45, kapazitaet: 43, defizit: 2 });
  foto(1, "abdeckung", { bedarf: 42, kapazitaet: 38, defizit: 4 }, 10);
  foto(6, "abwesenheit", { sicher: { personen: 1, tage: 5 }, moeglich: { personen: 0, tage: 0 }, schichten: 3 });
  foto(5, "abwesenheit", { sicher: { personen: 1, tage: 3 }, moeglich: { personen: 1, tage: 4 }, schichten: 2 }, 12);
  foto(3, "abwesenheit", { sicher: { personen: 2, tage: 7 }, moeglich: { personen: 0, tage: 0 }, schichten: 4 });
  foto(2, "abwesenheit", { sicher: { personen: 0, tage: 0 }, moeglich: { personen: 1, tage: 3 }, schichten: 0 });
  foto(1, "abwesenheit", { sicher: { personen: 2, tage: 7 }, moeglich: { personen: 0, tage: 0 }, schichten: 5 }, 10);
}
const rpc = async (name, args) => {
  if (name === "n3_prognose_ist_merken") return { tag: HEUTE, neu: args.p_zeilen.length };
  if (q.get("fehler") === "1") throw Object.assign(new Error("Nur für das Büro"), { code: "42501" });
  return { heute: HEUTE, zeilen: FOTO };
};

createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content">
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Vorausblick quellen={quellen} fabriken={fabriken} prognoseIstPorte={{ rpc }} />
    </div>
  </div></main></div>,
);
