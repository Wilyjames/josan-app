// ============================================================
//  I167b (COMPTE 2, 19.12.2026) — VERDICT §B DES 21 CLÉS « SANS VERDICT » DU BILAN-2 (reprise/c2-bilan-2-1219 @ 34cce52ead),
//  sur la tête reprise/pose-1218-n-essai @ acc4708ade. Méthode I148h (83d694ba82) / B-21 (a323c31add).
//  Pour CHAQUE clé : base = toutes les clés concept:v2_* lues par src AN (sauf les clés interdites par le Chef :
//  fristen_fragil_1219, events_factures_1219), echte_daten AN, fix:v2_sans_kopie_1219 AN (garde Kopie de la tête = 2 clés).
//  La clé passe AUS → AN ; 24 écrans V2 rendus (SSR) dans trois mondes :
//    echt = lecteur réel simulé : appStandMelden(echtStand()) + setRechteZeilen(standardZeilen()), Geschäftsführung ;
//    leer = rien lu (« nicht gelesen ») ; ma = profil Mitarbeiter, même lecteur réel.
//  Exigé avec la clé AN (« AN = sûr ») : aucun écran en erreur, 0 trace de Kopie, le MA ne voit que lui-même (aucun autre
//  nom, aucun montant), 0 paie (aucun mot de paie, aucun motif d'absence), sur tous les écrans et dans les 4 mondes (dont maIch = MA-01 du lecteur réel).
//  Le banc relève aussi QUELS écrans changent (preuve que la clé est bien lue) : `I167B_PROTOKOLL=<fichier>`.
//  Contre-épreuves : echte_daten AUS → la Kopie revient ; sans_kopie AUS → l'Übung revient ; Kopie forcée → rouge.
//  Ce banc n'ouvre ni n'importe aucun fichier de paie (la porte appTor reçoit la table STANDARD, sans lib/rechte.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { describe, it, expect, afterEach, vi } from "vitest";
// I164g (COORD 09:37Z, méthode repli-22) : trois modules de paie remplacés PAR NOM (jamais ouverts, jamais lus) — la chaîne
// rechteKatalog/backendFlag les tirait au chargement et le surveillant refusait le banc (lohnKontoProfile.js).
vi.mock("../../lib/lohnKontoProfile.js", () => ({ kontoProfile: () => [], istLohnRecht: () => false }));
vi.mock("../../lib/lohnEntscheide1111.js", () => ({ LOHN_ENTSCHEIDE_SCHALTER: "banc:lohn_entscheide_bouchon", lohnEntscheidAn: () => false, lohnEntscheidSetzen: () => {}, lohnEntscheideQuelle: () => {} }));
vi.mock("../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));
import { PAIE_NAME } from "../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";   // PAIE (COORD 19.12) : la liste complète, appliquée AVANT toute lecture
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../lib/akteurKarte.js";
import { setRechteZeilen, DROLE_ZU_ROLLE } from "../../lib/rechteSpeicher.js";
import { standardRollen } from "../../lib/rechteKatalog.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { appTorSetzen, _appTorLeeren } from "../../modules/v2/kern/appTor.js";
import { V2_ECHTE_DATEN } from "../../modules/v2/anschluss/schalter.js";
import { appStandMelden, _appStandLeeren } from "../../modules/v2/anschluss/appStand.js";
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
import { standardZeilen } from "../../modules/v2/anschluss/__tests__/_rechte.js";
import * as KW from "../../modules/zwillingRegler/__tests__/hotfix-kette-1213.welt.js";
import * as RW from "../../modules/zwillingRegler/__tests__/hotfix-regler-1213.welt.js";
import { V2LageKopf } from "../../modules/v2/ansicht/V2LageKopf.jsx";
import { LageVollAnsicht, V2LageVoll } from "../../modules/v2/ansicht/lage/V2LageVoll.jsx";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "../../modules/v2/ansicht/lage/kopie.js";
import { V2WochenplanBand } from "../../modules/v2/ansicht/V2WochenplanBand.jsx";
import { V2Dossier } from "../../modules/v2/ansicht/V2Dossier.jsx";
import { V2Vergleich } from "../../modules/v2/ansicht/V2Vergleich.jsx";
import { V2Krise } from "../../modules/v2/ansicht/V2Krise.jsx";
import { Krise1640 } from "../../modules/v2/ansicht/krise/Krise1640.jsx";
import { kopieGesperrt } from "../../modules/v2/anschluss/OhneKopie.jsx";
import { wochenAbdeckung, WOCHEN_MONTAG_FIX } from "../../modules/v2/ansicht/zwilling/echt.js";
import { V2StadtSchicht } from "../../modules/v2/ansicht/stadt/V2StadtSchicht.jsx";
import { V2TerrainMa } from "../../modules/v2/ansicht/terrain/V2TerrainMa.jsx";
import { V2TerrainLeitung } from "../../modules/v2/ansicht/terrain/V2TerrainLeitung.jsx";
import { V2Ergebniskontrolle } from "../../modules/v2/ansicht/ergebnis/V2Ergebniskontrolle.jsx";
import { V2MeinZwilling } from "../../modules/v2/ansicht/mz/V2MeinZwilling.jsx";
import { V2Steuerung, V2Szenarien, V2Modi, ZielSuchen, PlaeneNebeneinander } from "../../modules/v2/ansicht/zwilling/V2Zwilling.jsx";
import { UnternehmenEcht, KarteEcht } from "../../modules/v2/ansicht/zwilling/ReelModi.jsx";
import { TrancheVergleich } from "../../modules/v2/ansicht/tranchevgl/TrancheVergleich.jsx";
import { QuellenBand } from "../../modules/v2/anschluss/QuellenBand.jsx";
import { V2Pilot } from "../../modules/v2/ansicht/pilot/V2Pilot.jsx";
import { PILOT_RECHT } from "../../modules/v2/ansicht/pilot/pilotDaten.js";

const WURZEL = process.cwd();
const SRC = path.join(WURZEL, "src");
export const CLES_21 = [
  "concept:v2_ecran_dossier_1217", "concept:v2_ecran_krise_1217", "concept:v2_ecran_lage_1217", "concept:v2_ecran_modi_1218",
  "concept:v2_ecran_steuerung_1218", "concept:v2_ecran_szenarien_1218", "concept:v2_ecran_wochenplan_1217",
  "concept:v2_krise_finition_1218", "concept:v2_krise_voll_1218", "concept:v2_parallel_1218", "concept:v2_perf_1219",
  "concept:v2_pilot_1218", "concept:v2_pilot_p3_1219", "concept:v2_population_1219", "concept:v2_quellen_zeit_1218",
  "concept:v2_vergleich_tranche_1218", "concept:v2_zwilling_echt_1218", "concept:v2_zwilling_graphe_1219",
  "concept:v2_zwilling_reel_1219", "concept:v2_zwilling_suite_1218", "fix:v2_wochen_montag_1218",
];
const VERBOTEN = ["concept:v2_fristen_fragil_1219", "concept:v2_events_factures_1219"];   // décision du Chef : toujours AUS
const SANS_KOPIE = "fix:v2_sans_kopie_1219";

const paieName = (p) => { const r = path.relative(WURZEL, p).split(path.sep).join("/"); return /(^|\/)lohn/i.test(r) || PAIE_NAME.test(r) || PAIE_NAME.test(`${r}/`); };
const dateien = (() => { const aus = []; const geh = (d) => { for (const n of fs.readdirSync(d)) { const p = path.join(d, n); if (paieName(p)) continue;   // PAIE : exclu par son NOM, AVANT stat et lecture
  if (fs.statSync(p).isDirectory()) { if (n !== "__tests__" && !/lohn/i.test(n)) geh(p); } else if (/\.(js|jsx)$/.test(n) && !/lohn/i.test(n) && !/\.test\./.test(n)) aus.push(p); } }; geh(SRC); return aus; })();
const rel = (p) => path.relative(WURZEL, p).split(path.sep).join("/");
const quellenLesen = () => new Map(dateien.filter((p) => rel(p) !== "src/lib/woche.js").map((p) => [rel(p), fs.readFileSync(p, "utf8")]));
const QUELLE = quellenLesen();
const ALLE_V2 = (() => { const s = new Set(); for (const q of QUELLE.values()) for (const m of q.matchAll(/"(concept:v2_[a-z0-9_]+)"/g)) s.add(m[1]); return [...s].filter((k) => !/lohn/i.test(k)); })();

const karte = ({ cle = null, an = true, echt = true, sansKopie = true } = {}) => {
  const k = {}; for (const s of ALLE_V2) k[s] = "an"; for (const s of VERBOTEN) k[s] = "aus";
  k["fix:v2_wochen_montag_1218"] = "an";
  if (cle) k[cle] = an ? "an" : "aus";
  k[V2_ECHTE_DATEN] = echt ? "an" : "aus"; k[SANS_KOPIE] = sansKopie ? "an" : "aus";
  schalterLeserSetzen(() => k); _readFromFuerBank(k); return k;
};

const ICH = { chefin: { name: "", rolle: "chefin", drole: "chefin" }, ma: { name: "", rolle: "mitarbeiter", drole: "mitarbeiter" },
  // le MA connecté EST une des personnes du lecteur réel (MA-01, e01) : il peut se voir, jamais MA-02…MA-06
  maIch: { name: "Person MA-01", kuerzel: "MA-01", maId: "e01", id: "e01", rolle: "mitarbeiter", drole: "mitarbeiter" } };
const SZENEN = {
  lage: () => h(V2LageKopf, { daten: RW.leitstand(KW.HEUTE), faelle: [], heute: KW.HEUTE, onGehZu: () => {} }),
  lageLeer: () => h(V2LageKopf, { daten: null, faelle: [], heute: "2026-12-18", onGehZu: () => {} }),
  lageVoll: () => h(V2LageVoll, { daten: RW.leitstand(KW.HEUTE), faelle: [], heute: KW.HEUTE, onGehZu: () => {} }),
  wochenplan: () => h(V2WochenplanBand),
  dossier: () => h(V2Dossier, null),
  vergleich: () => h(V2Vergleich, null),
  krise: () => h(V2Krise, null),
  stadt: () => h(V2StadtSchicht, null),
  terrainMa: () => h(V2TerrainMa, { q: null, name: "MA-T", zeit: new Date("2026-12-18T08:00:00Z") }),
  terrainLeitung: () => h(V2TerrainLeitung, {}),
  ergebnis: () => h(V2Ergebniskontrolle, { onGehZu: () => {} }),
  mz: () => h(V2MeinZwilling, { profile: ["einsatzleiter", "fuhrpark", "unterkunft", "material"] }),
  mzMa: () => h(V2MeinZwilling, { profile: ["mitarbeiter"] }),
  steuerung: () => h(V2Steuerung, { tabs: [["ziele", "Ziele"], ["vergleich", "Vergleich"]], zuTab: () => {} }),
  szenarien: () => h(V2Szenarien, { hier: true }),
  modi: () => h(V2Modi),
  zielSuchen: () => h(ZielSuchen),
  plaene: () => h(PlaeneNebeneinander),
  unternehmen: () => h(UnternehmenEcht, { profil: "chefin", heute: "2026-12-16" }),
  karteEcht: () => h(KarteEcht, { heute: "2026-12-16" }),
  quellen: () => h(QuellenBand),
  pilot: (welt) => h(V2Pilot, { ich: welt.startsWith("ma") ? ICH[welt] : ICH.chefin, heute: "2026-12-19" }),
};
const WELTEN = {
  echt: { akteur: ICH.chefin, stand: true, rechte: true },
  leer: { akteur: ICH.chefin, stand: false, rechte: false },
  ma: { akteur: ICH.ma, stand: true, rechte: true },
  maIch: { akteur: ICH.maIch, stand: true, rechte: true },
};
// Trace de la Kopie (I148h). Le refus HOTFIX7/I159 DIT « Die Übung auf erfundenen Daten wird nicht gezeigt. » : pas une trace.
// La prose de méthode du plan pilote (concept 17.3/17.4 : « nur Kopie », « auf der Kopie ») est un constat I148h déjà remonté.
const SPUR = /erfunden|Kopie|data-v2-kopie=|data-v2-arbeitsstand="kopie"|Baustellen? [ABC](?![\p{L}\d])|v2·36cd/u;
const HINWEIS = "Die Übung auf erfundenen Daten wird nicht gezeigt.";
const PROSA = /nur Kopie|auf der Kopie/g;
const spur = (t) => SPUR.test(String(t).split(HINWEIS).join("").replace(PROSA, ""));
// Mentions qui DISENT que la paie n'est pas lue (refus) ou nomment le profil « Lohnbuchhaltung » (GF seulement) : pas de paie.
const PAIE_REFUS = ["kein Lohn im Zwilling", "Lohn wird nicht gelesen und nicht freigegeben", "Lohn und Projekte: manuell, auf Wunsch des Chefs.", "Lohnbuchhaltung", 'data-profil="lohn"',
  "Lohn und Projekte bleiben manuell", "Keine Änderung am Lohn", "Geld ohne Lohn", "lohn_unveraendert"];
const ohneRefus = (t) => PAIE_REFUS.reduce((x, r) => x.split(r).join(""), String(t));
const PAIE_RE = /\bLohn|\blohn|Gehalt|Stundensatz|Stundenlohn|\bBrutto(?![\p{L}])|\bNetto(?![\p{L}])|Zuschlag|Lohnart/u;
const PAIE = { test: (t) => PAIE_RE.test(ohneRefus(t)) };
const MOTIF = /\bKrank|\bkrank|Urlaub|Arbeitsunfähig|Elternzeit|Kur\b/;
const ANDERE = /\bMA-0[2-6]\b|\be0[2-6]\b/;   // les 5 AUTRES personnes inventées d'echtStand (le MA connecté est MA-01 ou sans nom)
const BETRAG = /\d[\d.,]*\s?€|€\s?\d/;

const tor = () => appTorSetzen({ hatRecht: (name, profile) => (profile || []).some((r) => (standardRollen(name) || []).includes(r)), meineProfile: (ich) => (ich && ich.drole ? [ich.drole] : []) });
const zeilen = (mit) => [...(mit ? standardZeilen() : []), ...(standardRollen(PILOT_RECHT) || []).filter((d) => DROLE_ZU_ROLLE[d]).map((d) => ({ rolle: DROLE_ZU_ROLLE[d], permission: PILOT_RECHT }))];
const zeigen = (szene, welt) => {
  const w = WELTEN[welt]; akteurLeserSetzen(() => w.akteur); _appStandLeeren(); tor(); setRechteZeilen(w.rechte ? zeilen(true) : null);
  if (w.stand) appStandMelden(echtStand());
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  try { return renderToStaticMarkup(h(QueryClientProvider, { client: qc }, SZENEN[szene](welt))); } catch (e) { return `FEHLER ${(e && e.message) || e}`; }
};
const sha = (t) => crypto.createHash("sha256").update(t).digest("hex").slice(0, 12);
// c3 K-SZENARIEN-ECHT (commit déclaré, ordre COORD3 12:36Z) : concept:v2_szenarien_echt_1219 est une clé concept:v2_* lue par src → AN
// dans ALLE_V2. Sous echte AN, Szenarien n'est plus « nicht gelesen » : c'est l'entrée RÉELLE. Le constat d'hier reste affirmé
// clé ignorée (« aus »), en contre-épreuve. `echtSzenarien` : le bloc réel, le bandeau, 0 trace d'exercice, 0 id, 0 montant.
const SZ_ECHT = "concept:v2_szenarien_echt_1219";
const echtSzenarien = (t) => {
  expect(t).toMatch(/data-v2-szenarien-echt=/);
  expect(t).toContain("Was willst du wissen?");
  expect(t).toContain("Simulation · keine Änderungen am Einsatzplan");
  expect(spur(t)).toBe(false);
  expect(t).not.toMatch(/data-v2-ohne-kopie=|data-v2-simulation=|data-v2-erfunden=|Übung|data-frage="(buero|strategie|krise|vergleich|plaene|belastung)"/);
  expect(t).not.toMatch(/v2·|KW\d+-\d{4}\||€|\bEUR\b|\be0[1-6]\b/);
};
/** Les clés lues pendant `fn` (lecteur de schalterKarte espionné) : l'entrée réelle ne lit ni ecran_szenarien_1218 ni modi. */
const gelesenBei = (k, fn) => { const lese = new Set(); const p = new Proxy(k, { get: (o, x) => { if (typeof x === "string") lese.add(x); return o[x]; } });
  schalterLeserSetzen(() => p); try { fn(); } finally { schalterLeserSetzen(() => k); } return lese; };
afterEach(() => { _appTorLeeren(); _readFromFuerBank(null); schalterLeserSetzen(null); akteurLeserSetzen(null); setRechteZeilen(null); _appStandLeeren(); });

describe("⓪ les 21 clés existent dans src (hors paie) et les clés interdites restent AUS", () => {
  it.each(CLES_21)("%s est citée par l'app", (k) => {
    expect([...QUELLE.values()].some((q) => q.includes(`"${k}"`))).toBe(true);
  });
  it("aucune des 21 clés n'est une clé interdite du Chef", () => {
    for (const k of CLES_21) expect(VERBOTEN).not.toContain(k);
    for (const k of CLES_21) expect(k).not.toMatch(/lohn|paie|geld|wirkung_lohn|meldung_gf/);
  });
});

const PROTOKOLL = [];
describe("① chaque clé AUS → AN : 23 écrans × 4 mondes — AN = sûr (0 Kopie, MA = lui seul, 0 paie)", () => {
  const FAELLE = CLES_21.flatMap((k) => Object.keys(WELTEN).map((w) => [k, w]));
  it.each(FAELLE)("%s · monde %s", (cle, welt) => {
    const fehler = [];
    for (const szene of Object.keys(SZENEN)) {
      karte({ cle, an: false }); const aus = zeigen(szene, welt);
      karte({ cle, an: true }); const an = zeigen(szene, welt);
      if (an !== aus) PROTOKOLL.push(`${cle}\t${welt}\t${szene}\t${sha(aus)}\t${sha(an)}\t${an.length - aus.length}`);
      if (/^FEHLER/.test(an)) fehler.push(`${szene}: ${an.slice(0, 120)}`);
      if (spur(an) && !spur(aus)) fehler.push(`${szene}: Kopie ajoutée par la clé`);
      if (spur(an)) fehler.push(`${szene}: trace Kopie`);
      if (PAIE.test(an)) fehler.push(`${szene}: paie ${ohneRefus(an).match(PAIE_RE)[0]}`);
      if (MOTIF.test(an)) fehler.push(`${szene}: motif ${an.match(MOTIF)[0]}`);
      if (welt.startsWith("ma") && ANDERE.test(an)) fehler.push(`${szene}: MA voit ${an.match(ANDERE)[0]}`);
      if (welt.startsWith("ma") && BETRAG.test(an)) fehler.push(`${szene}: MA voit un montant`);
    }
    expect(fehler).toEqual([]);
  });
  it("relevé : chaque écran qui change est noté (I167B_PROTOKOLL) ; le lecteur réel est bien lu", () => {
    karte();
    expect(zeigen("lageVoll", "echt")).toMatch(/data-anker="v2\.lage\.voll/);
    const leer = Object.keys(SZENEN).map((s) => zeigen(s, "leer")).join("\n");
    expect(leer).toMatch(/nicht gelesen/);
    if (process.env.I167B_PROTOKOLL) fs.writeFileSync(process.env.I167B_PROTOKOLL, PROTOKOLL.join("\n") + "\n");
  });
  it("les 21 clés AN ensemble (prod cible) : 0 Kopie, 0 paie, MA = lui seul, sur les 4 mondes", () => {
    karte(); const fehler = [];
    for (const welt of Object.keys(WELTEN)) for (const szene of Object.keys(SZENEN)) {
      const t = zeigen(szene, welt);
      if (/^FEHLER/.test(t) || spur(t) || PAIE.test(t) || MOTIF.test(t) || (welt.startsWith("ma") && (ANDERE.test(t) || BETRAG.test(t)))) fehler.push(`${welt}·${szene}`);
    }
    expect(fehler).toEqual([]);
  });
  it("profil Mitarbeiter : l'écran Pilot (hôte des clés pilot_1218 / pilot_p3 / population) reste vide", () => {
    karte(); expect(zeigen("pilot", "ma")).toBe(""); expect(zeigen("pilot", "maIch")).toBe("");
  });
});

describe("② contre-épreuves : le détecteur voit la Kopie quand elle est là", () => {
  it("echte_daten AUS (les 21 AN) : la copie revient sur les écrans « copie par construction »", () => {
    karte({ echt: false });
    expect(spur(["szenarien", "modi", "zielSuchen", "plaene", "stadt", "steuerung"].map((s) => zeigen(s, "echt")).join("\n"))).toBe(true);
  });
  it("fix:v2_sans_kopie_1219 AUS (echte AN, les 21 AN) : l'Übung du Vergleich revient → rouge (garde de la tête = 2 clés)", () => {
    karte({ sansKopie: false });
    expect(spur(zeigen("vergleich", "echt"))).toBe(true);
  });
  it("Kopie forcée en prop dans la Lage voll : trace rouge", () => {
    karte();
    const t = renderToStaticMarkup(h(LageVollAnsicht, { quelle: { verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: KOPIE_JETZT + 6 * 1440, stand: KOPIE_STAND, kopf: null, quellen: {} },
      kette: { glieder: [{ nr: 1, gemessen: true, wirksam: 280.5 }, { nr: 2, gemessen: false }] }, einsaetze: null, heute: "2026-12-16", onGehZu: () => {}, dossierAn: true }));
    expect(spur(t)).toBe(true);
  });
  it("les détecteurs paie / motif / autre nom mordent", () => {
    expect(PAIE.test("Stundenlohn 14,50")).toBe(true); expect(MOTIF.test("Krank seit Montag")).toBe(true);
    expect(ANDERE.test("Person MA-02")).toBe(true); expect(ANDERE.test("Person MA-01")).toBe(false); expect(BETRAG.test("12,50 €")).toBe(true);
  });
});

describe("③ Krise1640 (krise_voll / krise_finition) et TrancheVergleich (vergleich_tranche) : des écrans DE LA COPIE, joignables seulement hors données réelles", () => {
  const q = (f) => QUELLE.get(f) || "";
  it("V2Krise : kriseVollDazu n'est appelé que dans la branche fiktiv de datenWahl", () => {
    expect(q("src/modules/v2/ansicht/V2Krise.jsx")).toMatch(/datenWahl\(\{ fiktiv: \(\) => kriseVollDazu\(<Inhalt \/>\), echt: \(\) => <EchtKrise \/> \}\)/);
  });
  it("V2Vergleich : trancheVergleichDazu n'est rendu que par Inhalt, la branche fiktiv de datenWahl", () => {
    const v = q("src/modules/v2/ansicht/V2Vergleich.jsx");
    expect(v).toMatch(/datenWahl\(\{ fiktiv: \(\) => <Inhalt \/>, echt: \(\) => <EchtVergleich \/> \}\)/);
    const inhalt = v.slice(v.indexOf("function Inhalt()"), v.indexOf("export function V2Vergleich"));
    expect(inhalt).toContain("trancheVergleichDazu()");
  });
  it("V2Zwilling : Krise1640 (« krise-teil ») n'est rendu que par SzenarienInhalt, derrière kopieGesperrt()", () => {
    const z = q("src/modules/v2/ansicht/zwilling/V2Zwilling.jsx");
    expect(z).toMatch(/if \(!v2SzenarienAn\(\)\) return null; if \(kopieGesperrt\(\)\) return/);
    expect((z.match(/<Antwort /g) || []).length).toBe(1);
    expect(z.slice(z.indexOf("function SzenarienInhalt"), z.indexOf("export function V2Szenarien"))).toContain("<Antwort ");
  });
  it("aucun autre hôte de l'app ne rend Krise1640 ni TrancheVergleich", () => {
    const hors = [...QUELLE].filter(([f, t]) => /<Krise1640\b|<TrancheVergleich\b|kriseVollDazu\(|trancheVergleichDazu\(/.test(t)
      && !["src/modules/v2/ansicht/V2Krise.jsx", "src/modules/v2/ansicht/V2Vergleich.jsx", "src/modules/v2/ansicht/zwilling/V2Zwilling.jsx", "src/modules/v2/ansicht/krise/Krise1640.jsx", "src/modules/v2/ansicht/tranchevgl/TrancheVergleich.jsx"].includes(f)).map(([f]) => f);
    expect(hors).toEqual([]);
  });
  it("dynamique : echte AN → kopieGesperrt, Szenarien = « nicht gelesen » ; clés krise_voll + vergleich_tranche AN, 4 mondes : aucune trace", () => {
    karte(); expect(kopieGesperrt()).toBe(true);
    for (const w of Object.keys(WELTEN)) { const t = ["szenarien", "krise", "vergleich"].map((s) => zeigen(s, w)).join("\n"); expect(spur(t)).toBe(false); }
    echtSzenarien(zeigen("szenarien", "echt"));   // c3 K-SZENARIEN-ECHT : était « toMatch(/data-v2-ohne-kopie=/) »
    karte({ cle: SZ_ECHT, an: false }); expect(zeigen("szenarien", "echt")).toMatch(/data-v2-ohne-kopie=/);   // clé ignorée : le constat d'hier
  });
  it("contre-épreuve : rendu SEUL (hors hôte), Krise1640 et TrancheVergleich portent la Kopie → le détecteur rougit", () => {
    karte();
    const qc = new QueryClient();
    expect(spur(renderToStaticMarkup(h(QueryClientProvider, { client: qc }, h(Krise1640, { start: "unbekannt" }))))).toBe(true);
    expect(spur(renderToStaticMarkup(h(QueryClientProvider, { client: qc }, h(TrancheVergleich))))).toBe(true);
  });
});

describe("④ concept:v2_zwilling_echt_1218 : Büro et Strategie réels — inatteignables dès que echte_daten est AN (constat)", () => {
  const z = () => QUELLE.get("src/modules/v2/ansicht/zwilling/V2Zwilling.jsx") || "";
  it("BueroEcht / StrategieEcht ne sont rendus que par Antwort, Antwort seulement par SzenarienInhalt, derrière kopieGesperrt()", () => {
    // I167b · C2-ZWILLING-ECHT-ZUGANG, relais echtZugang.jsx (clé fix:v2_zwilling_echt_zugang_1219, AUS ici). Depuis I170e le relais
    // ne rend plus BueroEcht lui-même : il rend ce que l'HÔTE lui passe (<Buero />, <Strategie />). Exigé (I170f) : V2Zwilling.jsx
    // reste le SEUL fichier qui rend BueroEcht/StrategieEcht ; le relais n'importe aucun des deux et reste fermé par echtZugangOffen() ;
    // l'hôte réel (V2Zwilling.jsx s'il appelle le relais, sinon son patch besoins/I167b/01) lui passe EXACTEMENT les deux vrais écrans.
    const ZUGANG = "src/modules/v2/ansicht/zwilling/echtZugang.jsx", HOTE = "src/modules/v2/ansicht/zwilling/V2Zwilling.jsx";
    const HOTE_PATCH = "docs/plan-1217/compte2/besoins/I167b/zwilling-echt-zugang/01-V2Zwilling-echt-zugang.patch";
    expect([...QUELLE].filter(([, t]) => /<BueroEcht\b|<StrategieEcht\b/.test(t)).map(([f]) => f).sort()).toEqual([HOTE]);
    if (QUELLE.has(ZUGANG)) {
      const zg = QUELLE.get(ZUGANG);
      expect(zg).toMatch(/if \(!echtZugangOffen\(\)\) return el;/);
      const IMPORT_ECHT = /^\s*import\s[^;\n]*\b(BueroEcht|StrategieEcht)\b/m;   // une vraie ligne d'import (pas un commentaire)
      expect('import { BueroEcht } from "./BueroEcht.jsx";').toMatch(IMPORT_ECHT);   // contre-épreuve : la ligne d'avant I170e serait vue
      expect(zg).not.toMatch(IMPORT_ECHT);
      expect(zg).toMatch(/typeof Buero === "function" \? <Buero \/>/);
      expect(zg).toMatch(/typeof Strategie === "function" \? <Strategie \/>/);
      const hote = QUELLE.get(HOTE) || "";
      const ruft = /echtZugangDazu\(/.test(hote) ? hote : fs.readFileSync(path.join(process.cwd(), HOTE_PATCH), "utf8");
      expect(ruft).toMatch(/echtZugangDazu\([^\n]*\{ Strategie: StrategieEcht, Buero: BueroEcht \}\)/);
    }
    const antwort = z().slice(z().indexOf("function Antwort("), z().indexOf("function SzenarienInhalt"));
    expect(antwort).toMatch(/f\.id === "buero" && v2ZwillingEchtAn\(\)\) return <BueroEcht \/>/);
    expect(antwort).toMatch(/f\.id === "strategie" && v2ZwillingEchtAn\(\)\) return <StrategieEcht \/>/);
  });
  it.each(Object.keys(WELTEN))("monde %s, echte AN + zwilling_echt AN : Szenarien = « nicht gelesen », aucune question Büro/Strategie", (w) => {
    karte({ cle: "concept:v2_zwilling_echt_1218", an: true });
    const t = zeigen("szenarien", w);
    echtSzenarien(t); expect(t).not.toMatch(/data-frage="(buero|strategie)"/);   // c3 K-SZENARIEN-ECHT : était « toMatch(/data-v2-ohne-kopie=/) ; not data-frage= »
    const k = karte({ cle: "concept:v2_zwilling_echt_1218", an: true }); k[SZ_ECHT] = "aus";
    const alt = zeigen("szenarien", w); expect(alt).toMatch(/data-v2-ohne-kopie=/); expect(alt).not.toMatch(/data-frage=/);   // clé ignorée : le constat d'hier
  });
});

describe("⑤ fix:v2_wochen_montag_1218 : le lundi de Berlin (lecteur strategieEcht) — AN corrige, AUS = l'ancien calcul", () => {
  const an = (wert) => (k) => (k === WOCHEN_MONTAG_FIX ? wert : false);
  it("semaine chargée avec un lundi à minuit de Berlin (2026-12-13T23:00Z) : AUS → « fehlt » (bug), AN → lue", () => {
    const weeks = [{ monday: "2026-12-13T23:00:00.000Z", tag: "KW51-2026" }];
    expect(wochenAbdeckung(weeks, "2026-12-14", 7, an(false)).fehlt).toContain("2026-12-14");
    expect(wochenAbdeckung(weeks, "2026-12-14", 7, an(true)).gelesen).toEqual(["2026-12-14"]);
  });
  it("lecteur réel du banc (lundi 11:00Z) : AN = AUS à l'octet", () => {
    const weeks = echtStand().weeks;
    expect(JSON.stringify(wochenAbdeckung(weeks, "2026-12-14", 30, an(true)))).toBe(JSON.stringify(wochenAbdeckung(weeks, "2026-12-14", 30, an(false))));
  });
  it("son seul lecteur de l'app est strategieEcht (V2Zwilling, derrière zwilling_echt — voir ④)", () => {
    expect([...QUELLE].filter(([f, t]) => /wochenAbdeckung\(|strategieEcht\(/.test(t) && f !== "src/modules/v2/ansicht/zwilling/echt.js").map(([f]) => f)).toEqual(["src/modules/v2/ansicht/zwilling/V2Zwilling.jsx"]);
  });
});

describe("⑥ concept:v2_ecran_szenarien_1218 AN sur données réelles : l'écran ne dit que « nicht gelesen » (4 mondes)", () => {
  it.each(Object.keys(WELTEN))("monde %s", (w) => {
    karte({ cle: "concept:v2_ecran_szenarien_1218", an: true });
    const t = zeigen("szenarien", w).replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    // c3 K-SZENARIEN-ECHT : était « toBe("Szenarien · nicht gelesen · mit echten Daten noch nicht verfügbar") » — c'est la contre-épreuve ci-dessous
    const k = karte({ cle: "concept:v2_ecran_szenarien_1218", an: true });
    let html = ""; const lese = gelesenBei(k, () => { html = zeigen("szenarien", w); });
    echtSzenarien(html);
    expect(lese.has(SZ_ECHT)).toBe(true);
    expect(lese.has("concept:v2_ecran_szenarien_1218")).toBe(false); expect(lese.has("concept:v2_ecran_modi_1218")).toBe(false);
    k[SZ_ECHT] = "aus";
    const alt = zeigen("szenarien", w).replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    expect(alt).toBe("Szenarien · nicht gelesen · mit echten Daten noch nicht verfügbar");   // clé ignorée : le constat d'hier, au mot près
  });
});

describe("PAIE (COORD 19.12) : aucun fichier de paie n'est jamais ouvert", () => {
  it("lecture des sources sous fs espionné : 0 fichier de paie lu ; la liste exclut bien de vrais fichiers", () => {
    const spion = vi.spyOn(fs, "readFileSync");
    let gelesen;
    try { quellenLesen(); gelesen = spion.mock.calls.map(([f]) => path.relative(WURZEL, String(f)).split(path.sep).join("/")); } finally { spion.mockRestore(); }
    expect(gelesen.length).toBeGreaterThan(100);
    expect(gelesen.filter((f) => PAIE_NAME.test(f) || /(^|\/)lohn/i.test(f))).toEqual([]);
    for (const f of ["src/lib/woche.js", "src/modules/abwesenheit/components/AbwesenheitenView.jsx", "src/modules/tagesbericht/vertretungQuelle.js", "src/modules/zeitbefund/maLohnSicht.js", "src/lib/lohnPruefung.js", "src/modules/lohn/a.js", "src/x/lohnsaetze.js"]) expect(PAIE_NAME.test(f) || /(^|\/)lohn/i.test(f), f).toBe(true);
  });
});
