// ============================================================
//  ZWILLING · SCÈNE DU BANC NAVIGATEUR « Apprendre complet » (zwilling-lernen-komplett-1204-browser.test.js ; M10, 04.12, lot T10).
//  Le VRAI onglet « Abläufe » (AblaufVerwaltung) sous la VRAIE feuille de l'app, cadre de l'équipe (.tb-modul), clés du Cockpit,
//  de la mesure, du lot L et zwilling:lernen_komplett_1204 « an ». Client Supabase simulé (aucun réseau) : netz_schutz_einstufung
//  rend quelques étapes « frei ». Deux goulots, assez de délais pour paginer. ?dark=1 thème sombre. ?hoerer=1 : un écouteur du
//  lot R simulé (entwurfAbonnieren). DONNÉES INVENTÉES (fonctions et Abläufe génériques, aucun nom de personne, aucune paie).
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _bancNetzClientSetzen } from "../../netzVorschlaege.js";
import { entwurfAbonnieren, entwurfAktuell } from "../../zwillingEntwurf.js";
import AblaufVerwaltung from "../../components/AblaufVerwaltung.jsx";
import { VORSCHLAEGE, LEITUNG, VERSIONEN, ECHT, KARTE_NETZ, JETZT } from "../_netz-cockpit-daten.js";
import { LM, LF, LMESS } from "../_zwilling-lernen-daten.js";
import { WAS_SPEICHER } from "../../components/NetzCockpit.jsx";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
try { localStorage.clear(); localStorage.setItem(WAS_SPEICHER, "zu"); } catch { /* */ }
schalterLeserSetzen(() => ({ ...KARTE_NETZ, "netz:cockpit_1202": "an", "zwilling:messung_1203": "an", "zwilling:lernen_1203": "an",
  "zwilling:lernen_komplett_1204": "an" }));
window.__rufe = [];
window.__entwuerfe = [];
if (q.get("hoerer") === "1") entwurfAbonnieren(() => { const e = entwurfAktuell(); if (e) window.__entwuerfe.push(JSON.parse(JSON.stringify(e))); });

// des Abläufe de la Verwaltung en plus : assez de délais mesurés pour paginer (« Weitere anzeigen »)
const EXTRA = Array.from({ length: 7 }, (_, k) => ({ id: `pruefablauf_${k + 1}`, name: `Prüfablauf ${k + 1}`, version: 1,
  schritte: [{ nr: 1, funktion_id: "verwaltung", titel: `Unterlagen prüfen und weitergeben (Teil ${k + 1})`, frist_werktage: 1 }] }));
const MODELLE = [...LM, ...EXTRA];
const MESSUNG = { ...LMESS,
  schritte: [...LMESS.schritte, ...EXTRA.map((m, k) => ({ ablauf_id: m.id, nr: 1, funktion_id: "verwaltung", n: 8 - (k % 3), median_wt: 3, mittel_wt: 3, mit_frist: 8 - (k % 3), im_soll: 2 }))],
  funktionen: [...LMESS.funktionen, { funktion_id: "verwaltung", n: 40, median_wt: 3, mittel_wt: 3, mit_frist: 40, im_soll: 12, offen: 9, ueberfaellig: 4 }],
  engpaesse: [...LMESS.engpaesse, { funktion_id: "verwaltung", ueberfaellig: 4, median_wt: 3 }] };
const frei = (art, element) => ({ art, element, version: 1, kategorie: "frei", vorher: null, schutz_jetzt: null });
const EINSTUFUNG = { an: true, anzahl_offen: 0, anzahl_frei: 5, klassen: { frei: 5 },
  offen: [frei("ablauf", "baustelle_vorbereiten"), frei("schritt", "baustelle_vorbereiten#1"), frei("schritt", "baustelle_vorbereiten#2"),
    frei("ablauf", "fahrzeugwechsel"), frei("schritt", "fahrzeugwechsel#1")] };

const DATEN = { tagesbericht_netz_vorschlaege_lesen: VORSCHLAEGE, netz_leitung_lesen: LEITUNG, netz_echt_status: ECHT, netz_steuerung_versionen: VERSIONEN,
  netz_schutz_einstufung: EINSTUFUNG, netz_messung: MESSUNG };
_bancNetzClientSetzen({ rpc: async (n) => { window.__rufe.push(n); return { data: n in DATEN ? DATEN[n] : null, error: null }; } });
const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);
const repo = { lesen: async () => MODELLE };
const stamm = { stammLesen: async () => ({ funktionen: LF }) };
const gesten = { liste: async () => ({ ketten: [] }) };
createRoot(document.getElementById("root")).render(
  <main className="content">
    <div className="tb-modul" data-anker="tagesbericht.team">
      <AblaufVerwaltung repo={repo} stamm={stamm} gesten={gesten} ich={{ name: "Leitung", drole: "chefin" }} jetzt={JETZT} />
    </div>
  </main>
);
