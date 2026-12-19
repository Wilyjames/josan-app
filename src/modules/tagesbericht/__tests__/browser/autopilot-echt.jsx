// ============================================================
//  AUTO-1214 · SCÈNE DE CAPTURE « ce que l'autopilote montre » (DOK 14.12, avant l'allumage de la POSE 3), dans la VRAIE police.
//  Trois écrans RÉELS, empilés dans .app-bg : l'onglet « Abläufe » (AblaufVerwaltung → NetzCockpit, carte Autopilot), la page
//  « Wie selbstständig arbeitet dein Zwilling? » (SelbstWahl, Stufe je Bereich) et « Mein Zwilling » (MeinZwilling).
//  Clés de prod toujours AN (tagesbericht, netz, regler, mein_zwilling, q2, ein_zustand, premium_ueberall) ; ?an=1 ajoute les 7 clés
//  autopilote (zwilling:autopilot_1214 + autopilot:plan/terrain/geld/res/verw/komm_1214). ?profil=chefin|teamleiter. ?dark=1.
//  Réponses du serveur : RELEVÉES en PGlite (_autopilot-server-1214.js) ; le Cockpit et Mein Zwilling reprennent les données de
//  leurs scènes de banc + l'exemple ci-dessous (DONNÉES INVENTÉES, aucun nom, aucune paie chiffrée).
// ============================================================
import { createRoot } from "react-dom/client";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { _bancNetzClientSetzen } from "../../netzVorschlaege.js";
import AblaufVerwaltung from "../../components/AblaufVerwaltung.jsx";
import MeinZwilling from "../../components/MeinZwilling.jsx";
import SelbstWahl from "../../../zwillingRegler/selbst/SelbstWahl.jsx";
import { profilAntwort } from "../../../zwillingRegler/q2/meinZwillingProfil.js";
import { M, F, LAUFEND, VORSCHLAEGE, LEITUNG, VERSIONEN, ECHT, KARTE_NETZ, JETZT } from "../_netz-cockpit-daten.js";
import { selbstChefin, selbstTeam, automatikChefin, automatikTeam, automatikAus } from "./_autopilot-server-1214.js";
import { echteSchrift, bereitMelden } from "./_echteSchrift.js";

const q = new URLSearchParams(location.search);
const an = q.get("an") === "1";
const gf = (q.get("profil") || "chefin") === "chefin";
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
try { localStorage.clear(); } catch { /* */ }
setDemo(true);
const PROD = { ...KARTE_NETZ, "netz:cockpit_1202": "an", "zwilling:regler_1213": "an", "zwilling:mein_zwilling_1205": "an", "ui:mein_zwilling_premium_1205": "an",
  "zwilling:q2_konzept_1213": "an", "zwilling:ein_zustand_1213": "an", "zwilling:premium_ueberall_1213": "an" };
const AUTOPILOT = { "zwilling:autopilot_1214": "an", ...Object.fromEntries(["plan", "terrain", "geld", "res", "verw", "komm"].map((d) => [`autopilot:${d}_1214`, "an"])) };
const karte = { ...PROD, ...(an ? AUTOPILOT : {}) };
schalterLeserSetzen(() => karte);
_readFromFuerBank(karte);

// Le Cockpit : la réponse relevée, avec une journée d'exemple (sous la clé : 12 faits seuls, un Einspruch en cours, deux étapes qui attendent un humain).
const automatik = !an ? { fehler: automatikAus } : !gf ? { fehler: automatikTeam }
  : { ...automatikChefin, automatisch_heute: 12, einspruch: 1, mensch: [{ id: VORSCHLAEGE[0].id, grund: "neu" }, { id: VORSCHLAEGE[1].id, grund: "einspruch" }] };
const DATEN = { tagesbericht_netz_vorschlaege_lesen: VORSCHLAEGE, netz_leitung_lesen: LEITUNG, netz_echt_status: ECHT, netz_steuerung_versionen: VERSIONEN,
  netz_schutz_einstufung: { an: true, anzahl_offen: 2, anzahl_frei: 0, offen: [], klassen: {} } };
_bancNetzClientSetzen({ rpc: async (n) => {
  if (n === "netz_automatik_heute") return automatik.fehler ? { data: null, error: automatik.fehler } : { data: automatik, error: null };
  return { data: n in DATEN ? DATEN[n] : null, error: null };
} });
const repo = { lesen: async () => M };
const stamm = { stammLesen: async () => ({ funktionen: F }) };
const gesten = { liste: async () => ({ ketten: LAUFEND }) };

// Mein Zwilling : la forme relevée (clé AN : autopilot:true, schritte_nur_titel) ; l'exemple : une étape paie, une étape geld, en titre seul.
const MZ = { heute: "2026-12-14", funktionen: [{ funktion_id: "fp", name: "Fuhrpark", als: "haupt" }], schritte_gelesen: true, auftraege: [], schritte: [],
  signale: [{ typ: "fahrzeug_bedarf", funktion_id: "fp", funktion: "Fuhrpark" }],
  schlange: { ich: [gf ? "chefin" : "teamleiter"], vertreten: [] }, vertretung: { art: "profil", ich_vertrete: [], mich_vertreten: [] } };
const NUR_TITEL = [
  { schluessel: "a1", name: "Urlaubsantrag", nr: 3, anzahl: 3, titel: "Lohn vormerken", klasse: "paie" },
  { schluessel: "a3", name: "Kraftstoff", nr: 2, anzahl: 3, titel: "Rückzahlung freigeben", klasse: "geld" },
];
const mzLesen = async () => profilAntwort(an ? { ...MZ, autopilot: true, schritte_nur_titel: NUR_TITEL } : MZ);
const selbst = { lesen: async () => (gf ? selbstChefin : selbstTeam), setzen: async () => ({ ok: true }) };

(async () => {
  await echteSchrift();
  const wurzel = document.getElementById("root");
  createRoot(wurzel).render(
    <div className="app-bg">
      <main className="content">
        <div className="tb-modul" data-anker="szene.ablaeufe">
          <AblaufVerwaltung repo={repo} stamm={stamm} gesten={gesten} ich={{ name: gf ? "Leitung" : "Teamleitung", drole: gf ? "chefin" : "teamleiter" }} jetzt={JETZT} />
        </div>
        <div className="tb-modul" data-anker="szene.selbst"><SelbstWahl porten={selbst} /></div>
        <div className="tb-modul" data-anker="szene.mein-zwilling">
          <MeinZwilling lesen={mzLesen} ich={{ name: gf ? "Leitung" : "Teamleitung", drole: gf ? "chefin" : "teamleiter" }} heute="2026-12-14" />
        </div>
      </main>
    </div>
  );
  await new Promise((r) => setTimeout(r, 900));
  await bereitMelden(wurzel);
})();
