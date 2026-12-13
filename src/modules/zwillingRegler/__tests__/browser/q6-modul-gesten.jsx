// ============================================================
//  Z1 · Q6 l.166, reste (13.12.2026) — SCÈNE des deux gestes « übernehmen » dans les VRAIS écrans des équipes :
//   ?g=fg    la VRAIE carte « Szenarien vergleichen » (FgSzenarien) : A–D comparés, puis « Szenario B … » → Rückfrage ;
//   ?g=netz  le VRAI onglet « Abläufe » (AblaufVerwaltung) : « Was wäre, wenn? » → « Jemand fällt aus » → Durchrechnen →
//            « Vertretung dafür regeln … » → Rückfrage.
//  ?g=netz : la capture est cadrée sur la carte « Was wäre, wenn? » (les autres cartes masquées).
//  ?schritt=0 avant le geste · ?schritt=fertig après « Ja » · ?an=0 clé zwilling:q6_konzept_1213 éteinte (l'écran d'hier) ·
//  ?dark=1. Le serveur est simulé (supabase.rpc remplacé ici seulement). DONNÉES INVENTÉES, aucun réseau.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { supabase } from "../../../../supabase.js";
import FgSzenarien from "../../../fahrgemeinschaft/components/FgSzenarien.jsx";
import { _bancNetzClientSetzen } from "../../../tagesbericht/netzVorschlaege.js";
import AblaufVerwaltung from "../../../tagesbericht/components/AblaufVerwaltung.jsx";
import { M, F, LAUFEND, VORSCHLAEGE, LEITUNG, VERSIONEN, ECHT, KARTE_NETZ, JETZT } from "../../../tagesbericht/__tests__/_netz-cockpit-daten.js";

const q = new URLSearchParams(location.search);
const g = q.get("g") || "fg";
const schritt = q.get("schritt") || "rueck";
const an = q.get("an") !== "0";
setDemo(true);
const karte = { ...KARTE_NETZ, "netz:cockpit_1202": "an", "zwilling:was_waere_1203": "an", ...(an ? { "zwilling:q6_konzept_1213": "an" } : {}) };
schalterLeserSetzen(() => karte);
_readFromFuerBank(karte);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
try { localStorage.clear(); sessionStorage.clear(); } catch { /* */ }
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

// --- Fahrgemeinschaft : trois personnes inventées, distances déterministes par code postal
const ZIEL = "Baustelle Süd (erfunden)";
const plz = (a) => { const m = String(a || "").match(/\b(\d{5})\b/); return m ? +m[1] : null; };
const dist = (a, b) => { const x = plz(a), y = plz(b); return x == null || y == null ? null : Math.round(Math.abs(x - y) / 100) / 10; };
const SCHEIN = { nummer: "B", klasse: "B", gueltigBis: "2030-01-01", privatAuto: true, privatAutoSitze: 5 };
const MA = [{ id: "ma-1", name: "Person 1 (erfunden)", start: "Weg 1, 40000 Nord" }, { id: "ma-2", name: "Person 2 (erfunden)", start: "Weg 2, 36000 Mitte" }, { id: "ma-3", name: "Person 3 (erfunden)", start: "Weg 3, 30000 Ost" }];
const eingabe = () => ({ datum: "2026-12-16", baustelle: ZIEL, baustellenAdr: "Platz 1, 67547 Süd", dist, mitarbeiter: MA, fuehrerscheine: { "ma-1": SCHEIN },
  eintraege: MA.map((m) => ({ name: m.name, baustelle: ZIEL, von: "07:00", bis: "16:00", status: "" })) });

// --- le serveur simulé (les portes du Regler passent par supabase.rpc)
let gespeichert = null;
const antwort = (name, a) => {
  if (name === "zwilling_szenario_speichern") { gespeichert = a.p_eingaben; return { id: "s-1", ok: true }; }
  if (name === "zwilling_szenario_uebernehmen") {
    if (!a.p_bestaetigt) return { rueckfrage: true, funktion_name: "Bauleitung (erfunden)" };
    const e = gespeichert || {};
    return { angenommen: true, stufe: e.stufe, signatur: e.signatur, gruppen: e.gruppen, datum: e.datum, baustelle: e.baustelle };
  }
  return { ok: true };
};
if (supabase) supabase.rpc = async (name, a) => ({ data: antwort(name, a), error: null });

// --- Netz : comme la scène netz-cockpit (?ww=1)
const DATEN = { tagesbericht_netz_vorschlaege_lesen: VORSCHLAEGE, netz_leitung_lesen: LEITUNG, netz_echt_status: ECHT, netz_steuerung_versionen: VERSIONEN,
  netz_schutz_einstufung: { an: true, anzahl_offen: 0, anzahl_frei: 0, offen: [], klassen: {} } };
_bancNetzClientSetzen({ rpc: async (n) => ({ data: n in DATEN ? DATEN[n] : null, error: null }) });
const repo = { lesen: async () => M };
const stamm = { stammLesen: async () => ({ funktionen: F, zuordnungen: [{ funktion_id: F[0].id, art: "vertretung", gueltig_ab: "2026-01-01", archiviert: false }] }) };
const gesten = { liste: async () => ({ ketten: LAUFEND }) };

createRoot(document.getElementById("root")).render(
  <div className="app-bg"><div className="shell"><div aria-hidden="true" /><main className="content">
    {g === "fg"
      ? <FgSzenarien eingabeBauen={eingabe} regeln={{}} gewaehlt={ZIEL} />
      : <div className="tb-modul" data-anker="tagesbericht.team"><AblaufVerwaltung repo={repo} stamm={stamm} gesten={gesten} ich={{ name: "Leitung", drole: "chefin" }} jetzt={JETZT} /></div>}
  </main></div></div>);

// --- le geste, joué ici (la capture le montre tel qu'une personne le voit)
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const klick = async (sel, n = 40) => { for (let i = 0; i < n; i += 1) { const el = document.querySelector(sel); if (el) { el.click(); await warte(120); return el; } await warte(100); } return null; };
const findeText = (txt) => [...document.querySelectorAll("button")].find((b) => b.textContent.includes(txt));
(async () => {
  if (g === "fg") {
    await klick('[data-anker="fg.szenarien-vergleichen"]');
    if (schritt === "0" || !an) return;
    await klick('[data-geste="fg-szenario-uebernehmen"]:nth-of-type(2)');
    if (schritt === "fertig") await klick('[data-geste="fg-szenario-ja"]');
  } else {
    // la capture se cadre sur la carte « Was wäre, wenn? » (les autres cartes du Cockpit sont celles d'hier, inchangées)
    const fokus = document.createElement("style"); fokus.textContent = '.tb-modul [data-cockpit]:not([data-cockpit="was-waere"]){display:none}'; document.head.appendChild(fokus);
    await klick('[data-wasw-szenario="ausfall"]');
    await warte(150);
    const rechne = findeText("Durchrechnen") || findeText("Durchspielen"); if (rechne) rechne.click();
    await warte(200);
    if (schritt === "0" || !an) { document.querySelector('[data-cockpit="was-waere"]')?.scrollIntoView(); return; }
    await klick('[data-geste="ausfall-uebernehmen"]');
    if (schritt === "fertig") await klick('[data-geste="ausfall-uebernehmen-ja"]');
    (document.querySelector('[data-anker="netz.was-waere.uebernehmen"]') || document.body).scrollIntoView({ block: "center" });
  }
  document.body.dataset.fertig = "1";
})();
