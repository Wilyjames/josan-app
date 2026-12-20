// ============================================================
//  Z1 · HOTFIX 3 (13.12.2026) — SCÈNE « Regler & Simulation » AVANT / APRÈS (captures). DONNÉES INVENTÉES, aucun réseau.
//  La page du menu « Regler » (ReglerAnsicht), comme la capture de la prod, sous la VRAIE feuille de l'app.
//  ?tab=ziele|glieder|fristen|szenarien|vergleich|autonomie|uebersicht|verlauf|ziel (les trois du Regler complet : clés de fix2 allumées) · ?premium=1 (zwilling:regler_premium_1213) · ?uebung=1 (Q10 : ordre du tutoriel → Übungswelt)
//  ?wahr=1 (fix:stundenkette_wahrheit_1213, HF1) · ?dark=1 · ?leer=1 (états vides) · ?fehler=1 (échec) · ?drole=lohn (sans droits)
//  ?q1=1 (zwilling:q1_konzept_1213, HF2 Q1 chantier ②) · ?ab=1 (Szenarien : A et B marqués) · ?sim=1 (Szenarien : Ersatz durchgespielt ; Ziel : variante durchgespielt) · ?auf=1 (Ziele : tout déplié)
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { setDurchfuehrung, setBestaetigungsTor } from "../../../../lib/woche.js";
import { ReglerAnsicht } from "../../etape7/ReglerSeite.jsx";
import { leitstandLeserSetzen } from "../../leitstand/laden.js";
import * as K from "../hotfix-kette-1213.welt.js";
import * as R from "../hotfix-regler-1213.welt.js";
import KATALOG from "../../../../../docs/ZWILLING-1213/KATALOG-1213.json";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { "zwilling:regler_1213": "an", "zwilling:stundenkette_1213": "an", "tagesbericht:design": "an",
  "zwilling:leitstand_voll_1213": "an", "zwilling:fristen_wirken_1213": "an",
  ...(q.get("premium") === "1" ? { "zwilling:regler_premium_1213": "an" } : {}), ...(q.get("wahr") === "1" ? { "fix:stundenkette_wahrheit_1213": "an" } : {}), ...(q.get("q6") === "1" ? { "zwilling:q6_konzept_1213": "an" } : {}), ...(q.get("q2") === "1" ? { "zwilling:q2_konzept_1213": "an" } : {}), ...(q.get("q1") === "1" ? { "zwilling:q1_konzept_1213": "an" } : {}) };   // ?q1=1 : HF2 Q1 (Fristen de Q1, « Durchspielen »)
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
if (q.get("uebung") === "1") sessionStorage.setItem("josan_tutorial", JSON.stringify({ profil: "chefin", kapitel: "uebung", von: "echt" }));   // Q10 : l'Übungswelt du tutoriel (?uebung=1)
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
// comme en prod (HF1) : la porte de Bestätigung branchée, et un état de Durchführung VIDE posé au démarrage
setBestaetigungsTor(K.bestaetigungsTor());
setDurchfuehrung({});

const LEITUNG = q.get("drole") !== "lohn";
const LEER = q.get("leer") === "1";
const HEUTE = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
leitstandLeserSetzen(async () => R.leitstand(HEUTE, LEER));
const LESEN0 = R.lesen(LEITUNG, LEER);
// Q6 l.166 : ?pl=1 — un Entwurf « Personal fällt aus » (sorte du plan) en tête de la liste ; la Rückfrage s'ouvre
const LESEN1 = q.get("pl") === "1" ? { ...LESEN0, szenarien: [{ id: "pl1", titel: "Personal fällt aus: 100 SI × 2", art: "ausfall_personal", modus: "entwurf", eingaben: {}, ergebnis: { woche: "14.12-20.12.26", zellen: 6 }, erstellt_am: new Date().toISOString(), meins: true }, ...(LESEN0.szenarien || [])] } : LESEN0;
// Q6 l.166, reste : ?nb=1 — un Entwurf « Neue Baustelle » en tête ; la Rückfrage « Als Projekt anlegen? » s'ouvre
const NB = { art: "neue_baustelle", woche: "14.12-20.12.26", personen: 3, tage: 2, stunden_je_tag: 8, funktion: "100 SI", schichten: 6 };
const LESEN = q.get("nb") === "1" ? { ...LESEN1, szenarien: [{ id: "nb1", titel: "Neue Baustelle: 3 × 2 Tage", art: "neue_baustelle", modus: "entwurf", eingaben: {}, ergebnis: NB, erstellt_am: new Date().toISOString(), meins: true }, ...(LESEN1.szenarien || [])] } : LESEN1;
const AUTO = { zeilen: LEER ? [] : KATALOG.slice(0, 400).map((z, i) => ({ id: z.id, d: z.d, m: z.m, b: z.b, e: z.e, art: z.art, v: z.v,
  stufe: z.m === "lohn" ? 1 : z.art === "aktion" ? (i % 17 === 0 ? 3 : 2) : 1, grenze: z.m === "lohn" ? 1 : z.d === "geld" ? 3 : 4, gesetzt: i % 17 === 0,
  verlauf: { ausgefuehrt: i % 17 === 0 ? 34 : i % 13 === 0 ? 12 : i % 7, korrigiert: i % 11 === 0 ? 1 : 0, fehler: 0, erlaubt: i % 17 === 0 ? 4 : i % 13 === 0 ? 3 : 2 } })), darf_autonomie: LEITUNG };
const porten = {
  lesen: async () => (q.get("fehler") === "1" ? { fehler: true, code: "" } : LESEN), ziel: async (m) => R.detail(m), autonomieLesen: async () => AUTO,
  vorschau: async (art, e) => (art === "ereignis" ? EREIGNIS_DEMO(e) : R.vorschau(art, e)), speichern: async () => ({ id: "neu" }), annehmen: async () => ({ angenommen: true }), verwerfen: async () => ({}),   // Q6 l.159 : la Kette d'un événement (inventée)
  fristSetzen: async () => ({}), sollSetzen: async () => ({}), autonomieSetzen: async () => ({}),   // Z1 Q2 ligne 68 : le rejeu serveur des Fristen (20261213731200), chiffres inventés
  fristRejeu: async (_n, a) => (a.p_element === "vorschuss_2t" ? { quelle: false, grund: "keine_daten" } : { art: a.p_art, element: a.p_element, quelle: true, tage: a.p_art === "veraltet" ? 0 : 28,
    heute: { anzahl: 12, spaet: 3, quote: 75 }, simuliert: a.p_neu < a.p_alt ? { anzahl: 13, spaet: 6, quote: 53.8 } : { anzahl: 11, spaet: 1, quote: 90.9 } }),
  // Q6 l.136 : « Einstellung testen » (rejeu serveur inventé) ; vorschuss_2t refusé (messung_aus) pour montrer la raison
  uebernehmen: async (id, ok) => (id === "nb1" ? (ok ? { angenommen: true, ...NB } : { rueckfrage: true, titel: "Neue Baustelle", ...NB })
    : ok ? { angenommen: true, art: "ausfall_personal", woche: "14.12-20.12.26", aktionen: [] } : { rueckfrage: true, art: "ausfall_personal", woche: "14.12-20.12.26", zellen: 6 }),
  angewendet: async () => ({}),
  hebelRejeu: async (el, w) => (el === "vorschuss_2t" ? { gemessen: false, grund: "messung_aus" }
    : { gemessen: true, quelle: "faelle", heute: { anzahl: 12, spaet: 5, quote: 58.3 }, simuliert: { anzahl: 12, spaet: Math.max(0, 6 - w), quote: Math.round(((12 - Math.max(0, 6 - w)) / 12) * 1000) / 10 } }),
};
const kette = { heute: K.HEUTE, setzen: async () => ({}), lesen: async () => ({ weeks: K.wochen(), lnState: K.lnState(), soll: { soll: [], darf_regeln: LEITUNG }, stand: K.JETZT, durch: {}, ist: {}, anwesen: {}, zukunft: K.zukunft() }) };
const EREIGNIS_DEMO = (e) => (e.art === "planaenderung" ? { art: "ereignis", ereignis: e.art, grund: "ohne_ablauf", schritte: [] }
  : { art: "ereignis", ereignis: e.art, ablauf: e.art === "ausfall" ? "abwesenheit_ersatz" : "neue_baustelle", name: e.art === "ausfall" ? "Ersatz finden" : "Neue Baustelle", tun: "starten", ab_schritt: 1,
    stufe: e.art === "ausfall" ? 0 : 1, start: e.art === "ausfall" ? "nie_automatisch" : "wartet_auf_ja", schon: false, ab: "2026-12-14", ende: e.art === "ausfall" ? "2026-12-17" : "2026-12-24",
    schritte: (e.art === "ausfall" ? ["Ersatz suchen", "Ersatz bestätigen"] : ["Baustelle anlegen", "Personal planen", "Material bereitstellen", "Unterkunft buchen"]).map((t, i) => ({ nr: i + 1, titel: t, frist: 2, faellig: `2026-12-${String(16 + i * 2).padStart(2, "0")}` })) });
const tab = q.get("tab") || "ziele";

createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content">
    <ReglerAnsicht porten={porten} {...(q.get("fehler") === "1" ? {} : { start: LESEN })} kette={kette} tabStart={tab === "ziel" ? "ziele" : tab} zielStart={tab === "ziel" ? R.detail("tankkontrolle") : null} />
  </div></main></div>,
);
const klick = (sel, filter) => { const el = [...document.querySelectorAll(sel)].find(filter || (() => true)); if (el) el.click(); return !!el; };
const spaeter = (f, ms) => setTimeout(f, ms);
if (tab === "ziele" && q.get("glied")) spaeter(() => { klick('[data-anker="zwilling.regler.ablaeufe.ruhig"]'); klick(`[data-kettenziel="${q.get("glied")}"]`); }, 400);   // HF2 Q1 #21 : ?glied=freigegeben (non mesuré)
if (tab === "ziele" && q.get("auf") === "1") spaeter(() => { klick('[data-anker="zwilling.regler.ablaeufe.ruhig"]'); klick('[data-kettenziel="bestaetigt"]'); }, 400);
if (tab === "szenarien" && q.get("sim") === "1") spaeter(() => {
  for (const p of ["fuhrpark", "kraftstoff"]) klick(`.zr-profil[data-profil="${p}"], .zrg-chip`, (b) => b.dataset.profil === p || b.textContent === { fuhrpark: "Fuhrpark", kraftstoff: "Kraftstoff" }[p]);
  spaeter(() => klick('[data-geste="ersatz-simulieren"]'), 80);
}, 300);
if (tab === "szenarien" && q.get("ab") === "1") spaeter(() => { klick('[data-szenario="s1"] .zr-sz-buchstabe'); spaeter(() => klick('[data-szenario="s2"] .zr-sz-buchstabe'), 60); }, 300);
if (tab === "ziel" && q.get("sim") === "1") spaeter(() => {
  klick('[data-parameter="tankkontrolle#2"] .zr-variante, [data-parameter="tankkontrolle#2"] .zrg-chip', (b) => b.textContent.startsWith("5"));
  spaeter(() => klick('[data-geste="simulieren"]'), 80);
}, 300);
if (tab === "vergleich" && q.get("sim") === "1") spaeter(() => {
  klick('[data-szenario-seite="A"] .zrv-chip, [data-szenario-seite="A"] .zrg-chip', (b) => b.textContent.startsWith("100"));
  spaeter(() => { klick('[data-szenario-seite="B"] .zrv-chip, [data-szenario-seite="B"] .zrg-chip', (b) => b.textContent.startsWith("150")); spaeter(() => klick('[data-geste="vergleich-rechnen"]'), 80); }, 60);
}, 400);
// Q2 (13.12) : ?q2=1&nb=1 — A « drei Sipo krank » (100 SI × 3), B « Neue Baustelle » (4 Personen × 5 Tage), durchgespielt
if (tab === "vergleich" && q.get("nb") === "1") spaeter(() => {
  klick('[data-szenario-seite="A"] .zrv-chip', (b) => b.textContent.startsWith("100"));
  spaeter(() => klick('[data-szenario-seite="A"] .zrv-chip', (b) => b.textContent === "3"), 40);
  spaeter(() => klick('[data-szenario-seite="B"] .zrv-chip', (b) => b.textContent === "Neue Baustelle"), 80);
  spaeter(() => klick('[data-szenario-seite="B"] .zrv-chip', (b) => b.textContent === "4"), 140);
  spaeter(() => klick('[data-szenario-seite="B"] [aria-label="Tage"] .zrv-chip', (b) => b.textContent === "5"), 200);
  spaeter(() => klick('[data-geste="vergleich-rechnen"]'), 280);
}, 400);
// Q6 l.136/143 : ?q6=1&es=1 — A « Einstellung testen » Plan vor Wochenbeginn = 3 T, B Vorschüsse = 1 WT (refus : la raison s'affiche)
if (tab === "vergleich" && q.get("es") === "1") spaeter(() => {
  klick('[data-szenario-seite="A"] .zrv-chip', (b) => b.textContent === "Einstellung testen");
  spaeter(() => klick('[data-szenario-seite="A"] .zrv-chip', (b) => b.textContent.startsWith("Ziel Einsatzleitung: Plan")), 60);
  spaeter(() => klick('[data-szenario-seite="A"] [aria-label="Wert"] .zrv-chip', (b) => b.textContent === "3"), 120);
  spaeter(() => klick('[data-szenario-seite="B"] .zrv-chip', (b) => b.textContent === "Einstellung testen"), 180);
  spaeter(() => klick('[data-szenario-seite="B"] .zrv-chip', (b) => b.textContent.startsWith("Ziel Lohn")), 240);
  spaeter(() => klick('[data-szenario-seite="B"] [aria-label="Wert"] .zrv-chip', (b) => b.textContent === "1"), 300);
  spaeter(() => klick('[data-geste="vergleich-rechnen"]'), 380);
}, 400);
// Q6 l.148 : ?q6=1&gm=1 — A « Gemischt » (100 SI × 2 + une Baustelle + Frist Plan vor Wochenbeginn = 3 T), B « Personal fällt aus » (100 SI × 2)
if (tab === "vergleich" && q.get("gm") === "1") spaeter(() => {
  klick('[data-szenario-seite="A"] .zrv-chip', (b) => b.textContent === "Gemischt");
  spaeter(() => klick('[data-szenario-seite="A"] [aria-label="Funktion"] .zrv-chip', (b) => b.textContent.startsWith("100")), 60);
  spaeter(() => klick('[data-szenario-seite="A"] [aria-label="Anzahl"] .zrv-chip', (b) => b.textContent === "2"), 120);
  spaeter(() => klick('[data-szenario-seite="A"] [aria-label="Baustelle"] .zrv-chip'), 180);
  spaeter(() => klick('[data-szenario-seite="A"] [aria-label="Stellschraube"] .zrv-chip', (b) => b.textContent.startsWith("Ziel Einsatzleitung: Plan")), 240);
  spaeter(() => klick('[data-szenario-seite="A"] [aria-label="Wert"] .zrv-chip', (b) => b.textContent === "3"), 300);
  spaeter(() => klick('[data-szenario-seite="B"] .zrv-chip', (b) => b.textContent.startsWith("100")), 360);
  spaeter(() => klick('[data-szenario-seite="B"] [aria-label="Anzahl"] .zrv-chip', (b) => b.textContent === "2"), 420);
  spaeter(() => klick('[data-geste="vergleich-rechnen"]'), 500);
}, 600);
if (tab === "szenarien" && q.get("pl") === "1") spaeter(() => klick('[data-geste="plan-uebernehmen"]'), 500);
if (tab === "szenarien" && q.get("nb") === "1") spaeter(() => klick('[data-geste="plan-uebernehmen"]'), 500);
// ?vs=1 : A « Personal fällt aus » 100 SI × 2, B « Baustelle fällt aus », durchgespielt → « A/B als Entwurf speichern »
if (tab === "vergleich" && q.get("vs") === "1") spaeter(() => {
  klick('[data-szenario-seite="A"] .zrv-chip', (b) => b.textContent.startsWith("100"));
  spaeter(() => klick('[data-szenario-seite="A"] [aria-label="Anzahl"] .zrv-chip', (b) => b.textContent === "2"), 60);
  spaeter(() => klick('[data-szenario-seite="B"] .zrv-chip', (b) => b.textContent === "Baustelle fällt aus"), 120);
  spaeter(() => klick('[data-szenario-seite="B"] [aria-label="Baustelle"] .zrv-chip'), 180);
  spaeter(() => klick('[data-geste="vergleich-rechnen"]'), 260);
}, 500);
// Q6 l.209 : ?gl=1 — le maillon « Geplant » déplié (effets mesurés, rejeu)
if (tab === "glieder" && q.get("gl") === "1") spaeter(() => klick('[data-glied] .zrv-kopf'), 600);
// ?ev=1 : A « Neuer Auftrag », B « Schicht ohne Person » (Ereignis), durchgespielt
if (tab === "vergleich" && q.get("ev") === "1") spaeter(() => {
  klick('[data-szenario-seite="A"] .zrv-chip', (b) => b.textContent === "Ereignis");
  spaeter(() => klick('[data-szenario-seite="A"] [aria-label="Ereignis"] .zrv-chip', (b) => b.textContent === "Neuer Auftrag"), 60);
  spaeter(() => klick('[data-szenario-seite="B"] .zrv-chip', (b) => b.textContent === "Ereignis"), 120);
  spaeter(() => klick('[data-szenario-seite="B"] [aria-label="Ereignis"] .zrv-chip', (b) => b.textContent === "Schicht ohne Person"), 180);
  spaeter(() => klick('[data-geste="vergleich-rechnen"]'), 260);
}, 500);
if (tab === "fristen" && q.get("sim") === "1") spaeter(() => klick('[data-frist="objektiv:plan_bestaetigt"] .zpl-knopf, [data-frist="objektiv:plan_bestaetigt"] .zrg-knopf'), 300);
// ?ohnehebel=1 (HF2 Q1 #22) : « Ziel » + l'élément « schalter_fiche » (objectif sans levier) tapé dans le champ, puis une valeur
if (tab === "fristen" && q.get("ohnehebel") === "1") spaeter(() => {
  const tippen = (sel, wert) => { const i = document.querySelector(sel); if (!i) return; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(i, wert); i.dispatchEvent(new Event("input", { bubbles: true })); };
  tippen('input[aria-label="Element"]', "schalter_fiche");
  spaeter(() => tippen('input[aria-label="Wert"]', "5"), 60);
}, 300);
