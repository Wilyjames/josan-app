// ============================================================
//  NETZ · LES LIENS QE (M9, 02.12) — clé client `netz:draht_qe_1202` (AUS par défaut), fiche docs/schalter/netz-draht-qe-1202.md.
//   ① AUS : le catalogue est DRAHT_VORSCHLAEGE lui-même ; l'écran « Verbindungen », les textes des propositions et le
//      jumeau (netzLauf, le passage de l'edge) sont ceux d'hier, même avec un « Ja » au serveur pour S98…F24 ;
//   ② AN : les 5 liens QE1, QE2, QE4, QE5, QE6 (S98, S99, F22, F23, F24) sont là, au niveau 1, sans cycle (verdrahten et
//      netzPruefen) ; QE3 est absent ;
//   ③ un Ablauf pas encore saisi : le lien reste INERTE (écarté par verdrahten), même après « Ja » ;
//   ④ l'edge lit la clé dans la carte read_from et passe drahtKatalog(qeAn).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { DRAHT_VORSCHLAEGE, DRAHT_QE_1202, DRAHT_QE_SCHALTER, drahtKatalog, NACH_D1 } from "../drahtVorschlaege.js";
import { verdrahten, stufeVon, STUFE } from "../verdrahtungKern.js";
import { netzLauf } from "../netzLauf.js";
import { netzBauen, netzPruefen, KANTE } from "../ablaufNetz.js";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import MODELLE from "../katalogModelle.gen.json";
import KERN from "../netzKern.gen.json";
import ENTSCHEIDUNGEN from "../draht-entscheidungen-20261128.json";
import { verbindungenSicht, verbindungObergrenze, verbindungArgs } from "../../../modules/tagesbericht/netzVerbindungen.js";
import { vorschlagText, netzDrahtQeAn } from "../../../modules/tagesbericht/netzVorschlaege.js";

const QE_IDS = ["S98", "S99", "F22", "F23", "F24"];
const NEU = ["qm_jahresbewertung", "projekt_wochenstatus", "altfall_klaerung"];
const PROD = MODELLE.modelle.map((m) => m.id);
const ENT = Object.entries(ENTSCHEIDUNGEN.entscheidungen).map(([draht_id, e]) => ({ draht_id, ...e }));
const JA_QE = QE_IDS.map((draht_id) => ({ draht_id, entscheidung: "ja", stufe: 1 }));
const ABL = (ids) => ids.map((id) => ({ id, name: id, schritte: [{ nr: 1, funktion_id: "f", titel: `${id} 1`, frist_werktage: 1 }, { nr: 2, funktion_id: "f", titel: `${id} 2`, frist_werktage: 1 }] }));
const fertig = (modell, anlass) => ({ id: `d-${modell}`, modell, anlass, schritte: [{ nr: 1, stand: "erledigt" }, { nr: 2, stand: "erledigt" }] });
const LAGE = (over = {}) => ({ heute: "2027-01-04", feiertage: ["2027-01-01"], funktionen: [{ id: "f", name: "f" }], aufgaben: [],
  ablaeufe: ABL([...PROD, ...NEU]), entscheidungen: [...ENT, ...JA_QE], glocken: [],
  dossiers: [fertig("qm_jahresbewertung", "qm2026"), fertig("projekt_wochenstatus", "pw01"), fertig("altfall_klaerung", "af7")], ...over });
const lauf = (lage, katalog) => netzLauf({ lage, register: KERN.register, vorschlaege: katalog });
const karte = (k) => schalterLeserSetzen(() => k);
const ZEILEN = [{ draht_id: "S08", entscheidung: "ja", stufe: 1, version: 2, geaendert_am: "2026-11-30T08:00:00Z" },
  ...JA_QE.map((z) => ({ ...z, version: 1, geaendert_am: "2026-12-02T08:00:00Z" }))];

afterEach(() => schalterLeserSetzen(null));

describe("① AUS : catalogue, écran et jumeau d'hier", () => {
  it("drahtKatalog sans « true » rend DRAHT_VORSCHLAEGE, le même objet ; aucun lien QE ni nouvel Ablauf dedans", () => {
    for (const x of [undefined, false, "an", 1, null]) expect(drahtKatalog(x)).toBe(DRAHT_VORSCHLAEGE);
    expect(DRAHT_VORSCHLAEGE.some((d) => QE_IDS.includes(d.id))).toBe(false);
    expect(DRAHT_VORSCHLAEGE.some((d) => NEU.some((a) => d.von.includes(a) || d.nach.startsWith(a)))).toBe(false);
    expect(NACH_D1).toEqual(["S96", "S97"]);
  });
  it("la clé se lit par schalterAn : absente, « aus », « ja », true, ou lecteur en panne = AUS ; seul « an » allume", () => {
    for (const k of [null, {}, { [DRAHT_QE_SCHALTER]: "aus" }, { [DRAHT_QE_SCHALTER]: "ja" }, { [DRAHT_QE_SCHALTER]: true }]) {
      if (k) karte(k); else schalterLeserSetzen(null);
      expect(netzDrahtQeAn()).toBe(false);
    }
    schalterLeserSetzen(() => { throw new Error("panne"); });
    expect(netzDrahtQeAn()).toBe(false);
    karte({ [DRAHT_QE_SCHALTER]: "an" });
    expect(netzDrahtQeAn()).toBe(true);
  });
  it("l'écran « Verbindungen » : AUS = la vue sur DRAHT_VORSCHLAEGE, octet pour octet ; un « Ja » serveur pour S98…F24 reste « verwaist »", () => {
    for (const k of [{}, { [DRAHT_QE_SCHALTER]: "aus" }]) {
      karte(k);
      const ist = verbindungenSicht(ZEILEN, { modelle: [] });
      expect(JSON.stringify(ist)).toBe(JSON.stringify(verbindungenSicht(ZEILEN, { modelle: [], katalog: DRAHT_VORSCHLAEGE })));
      expect(ist.eintraege).toHaveLength(DRAHT_VORSCHLAEGE.length);
      expect(ist.eintraege.some((e) => QE_IDS.includes(e.id))).toBe(false);
      expect(ist.verwaist).toEqual([...QE_IDS].sort());
    }
  });
  it("le texte d'une proposition portant un id QE : sans condition, comme hier", () => {
    karte({});
    const v = { tun: "starten", ablauf_id: "qm_jahresbewertung", anlass: "jaehrlich:2027", quelle: "kalender:jaehrlich:2027", draht_id: "S98" };
    expect(vorschlagText(v, { modelle: [] }).wenn).toBe("");
  });
  it("le jumeau (netzLauf, le passage de l'edge) : AUS, même avec les Abläufe saisis et un « Ja » pour S98…F24, rien de QE", () => {
    const aus = lauf(LAGE(), drahtKatalog(false));
    expect(JSON.stringify(aus)).toBe(JSON.stringify(lauf(LAGE(), DRAHT_VORSCHLAEGE)));
    expect(aus.zeilen.some((z) => QE_IDS.includes(z.draht_id))).toBe(false);
    expect(aus.zaehler.links).toBe(lauf(LAGE({ entscheidungen: ENT }), DRAHT_VORSCHLAEGE).zaehler.links);
  });
});

describe("② AN : les 5 liens QE, niveau 1, sans cycle ; pas de QE3", () => {
  const an = drahtKatalog(true);
  it("le catalogue d'hier, puis S98, S99, F22, F23, F24 — dans cet ordre, et rien d'autre", () => {
    expect(an.slice(0, DRAHT_VORSCHLAEGE.length)).toEqual([...DRAHT_VORSCHLAEGE]);
    expect(an.slice(DRAHT_VORSCHLAEGE.length).map((d) => d.id)).toEqual(QE_IDS);
    expect(Object.isFrozen(an)).toBe(true);
    expect(new Set(an.map((d) => d.id)).size).toBe(an.length);
    expect(DRAHT_QE_1202.map((d) => [d.id, d.von, d.nach, d.wirkung])).toEqual([
      ["S98", "kalender:jaehrlich", "qm_jahresbewertung", "startet"],
      ["S99", "kalender:woechentlich", "projekt_wochenstatus", "startet"],
      ["F22", "ende:qm_jahresbewertung", "prozess_verbesserung", "startet"],
      ["F23", "ende:projekt_wochenstatus", "nachtrag", "startet"],
      ["F24", "ende:altfall_klaerung", "prozess_verbesserung", "startet"],
    ]);
    for (const d of DRAHT_QE_1202) {
      expect(d.id, d.id).toMatch(/^[A-Z][0-9]{2,3}$/);   // la forme du serveur (CHECK de tagesbericht_draht_entscheidungen)
      expect(Object.isFrozen(d)).toBe(true);
      expect(d.schutz, d.id).toBeUndefined();
      expect(d.wenn, d.id).toMatch(/Schalter netz:draht_qe_1202/);
    }
  });
  it("QE3 absent : aucun lien depuis ausschreibung_angebot, aucun nouveau départ de neue_baustelle (S20 reste le seul fait)", () => {
    expect(an.some((d) => d.von.includes("ausschreibung_angebot") || d.nach === "ausschreibung_angebot")).toBe(false);
    expect(an.filter((d) => d.nach === "neue_baustelle").map((d) => d.id)).toEqual(["S20", "S21"]);
    expect(an.some((d) => /QE3/.test(d.wenn || ""))).toBe(false);
  });
  it("niveau 1 pour les cinq (QE1 et QE2 aussi : la Stufe 2 n'est pas codée), au serveur comme à l'écran", () => {
    for (const d of DRAHT_QE_1202) {
      expect(stufeVon(d, { [d.id]: 3 }).stufe, d.id).toBe(STUFE.VORSCHLAGEN);
      expect(verbindungObergrenze(d).max, d.id).toBe(1);
    }
  });
  it("verdrahten (prod + E2, E4, E5) : les 5 valent, aucun cycle, aucune source ni cible inconnue", () => {
    const v = verdrahten({ funktionen: [{ id: "f", name: "f" }], aufgaben: [], ablaeufe: ABL([...PROD, ...NEU]), draehte: an, register: KERN.register });
    expect(v.befunde.filter((b) => b.code === "draht_kreis")).toEqual([]);
    expect(v.befunde.filter((b) => QE_IDS.includes(b.draht))).toEqual([]);
    expect(v.startet.filter((d) => QE_IDS.includes(d.id)).map((d) => d.id)).toEqual(QE_IDS);
    expect(v.befunde.filter((b) => b.code === "ablauf_ohne_start" && NEU.includes(b.ablauf)).map((b) => b.ablauf)).toEqual(["altfall_klaerung"]);   // E4 : démarrage à la main
  });
  it("netzPruefen : le graphe Ablauf → (meldet) fin → (startet) Ablauf du catalogue AN n'a aucun « kreislauf »", () => {
    const ablaeufe = ABL([...PROD, ...NEU]);
    const signal = new Set(); const verknuepfungen = [];
    for (const d of an.filter((x) => x.wirkung === "startet")) {
      const [q, typ] = [d.von.split(":")[0], d.von.slice(d.von.indexOf(":") + 1)];
      signal.add(d.von);
      if (q === "ende" || q === "schritt") verknuepfungen.push({ art: KANTE.MELDET, von: typ.split("#")[0], nach: d.von });
      verknuepfungen.push({ art: KANTE.STARTET, von: d.von, nach: d.nach });
    }
    const netz = netzBauen({ ablaeufe, signalRegeln: [...signal].map((typ) => ({ typ })), verknuepfungen });
    const b = netzPruefen(netz);
    expect(b.filter((x) => x.code === "kreislauf")).toEqual([]);
    expect(b.filter((x) => x.code === "verknuepfung_ungueltig")).toEqual([]);
    // témoin : un lien retour prozess_verbesserung → qm_jahresbewertung ferait un cycle, et le banc le verrait
    const mitKreis = netzBauen({ ablaeufe, signalRegeln: [...signal, "ende:prozess_verbesserung"].map((typ) => ({ typ })), verknuepfungen: [...verknuepfungen,
      { art: KANTE.MELDET, von: "prozess_verbesserung", nach: "ende:prozess_verbesserung" }, { art: KANTE.STARTET, von: "ende:prozess_verbesserung", nach: "qm_jahresbewertung" }] });
    expect(netzPruefen(mitKreis).some((x) => x.code === "kreislauf")).toBe(true);
  });
  it("l'écran AN : les 5 lignes « offen », « neu », « Ja » permis au niveau 1 ; un « Ja » serveur n'est plus « verwaist »", () => {
    karte({ [DRAHT_QE_SCHALTER]: "an" });
    const ohne = verbindungenSicht([], { modelle: [] });
    const qe = ohne.eintraege.filter((e) => QE_IDS.includes(e.id));
    expect(qe.map((e) => [e.id, e.gruppe, e.stand, e.neu, e.maxStufe, e.kannJa])).toEqual(QE_IDS.map((id) => [id, id[0], "offen", true, 1, true]));
    expect(verbindungArgs(qe[0], "ja")).toEqual({ p_draht_id: "S98", p_entscheidung: "ja", p_stufe: 1, p_version: null });
    expect(qe[0].wenn).toBe("im Januar, am 1. Werktag");
    const mit = verbindungenSicht(ZEILEN, { modelle: [] });
    expect(mit.verwaist).toEqual([]);
    expect(mit.eintraege.filter((e) => QE_IDS.includes(e.id)).every((e) => e.stand === "an")).toBe(true);
    const v = { tun: "starten", ablauf_id: "qm_jahresbewertung", anlass: "jaehrlich:2027", quelle: "kalender:jaehrlich:2027", draht_id: "S98" };
    expect(vorschlagText(v, { modelle: [] }).wenn).toBe("im Januar, am 1. Werktag");
  });
  it("le jumeau AN : avec « Ja », une proposition par lien QE, toutes au niveau 1 ; sans « Ja », rien (« offen »)", () => {
    const r = lauf(LAGE(), drahtKatalog(true));
    const qe = r.zeilen.filter((z) => QE_IDS.includes(z.draht_id));
    expect(qe.map((z) => [z.draht_id, z.tun, z.ablauf_id, z.stufe]).sort()).toEqual([
      ["F22", "starten", "prozess_verbesserung", 1], ["F23", "starten", "nachtrag", 1], ["F24", "starten", "prozess_verbesserung", 1],
      ["S98", "starten", "qm_jahresbewertung", 1], ["S99", "starten", "projekt_wochenstatus", 1]]);
    const ohneJa = lauf(LAGE({ entscheidungen: ENT }), drahtKatalog(true));
    expect(ohneJa.zeilen.some((z) => QE_IDS.includes(z.draht_id))).toBe(false);
    expect(JSON.stringify(ohneJa)).toBe(JSON.stringify(lauf(LAGE({ entscheidungen: ENT }), DRAHT_VORSCHLAEGE)));
  });
});

describe("③ un Ablauf pas encore saisi : le lien reste inerte", () => {
  it("verdrahten écarte S98, S99 (cible inconnue) et F22, F23, F24 (source inconnue) ; aucun autre constat ne change", () => {
    const basis = { funktionen: [{ id: "f", name: "f" }], aufgaben: [], ablaeufe: ABL(PROD), register: KERN.register };
    const v = verdrahten({ ...basis, draehte: drahtKatalog(true) });
    expect(v.startet.some((d) => QE_IDS.includes(d.id))).toBe(false);
    expect(v.befunde.filter((b) => QE_IDS.includes(b.draht)).map((b) => [b.draht, b.code])).toEqual([
      ["S98", "draht_ziel_unbekannt"], ["S99", "draht_ziel_unbekannt"],
      ["F22", "draht_quelle_unbekannt"], ["F23", "draht_quelle_unbekannt"], ["F24", "draht_quelle_unbekannt"]]);
    const hier = verdrahten({ ...basis, draehte: DRAHT_VORSCHLAEGE });
    expect(v.befunde.filter((b) => !QE_IDS.includes(b.draht))).toEqual(hier.befunde);
    expect(v.fingerabdruck).toBe(hier.fingerabdruck);
  });
  it("le jumeau : « Ja » donné, Abläufe absents → aucune proposition QE ; un seul Ablauf saisi → seuls ses liens valent", () => {
    const ohne = lauf(LAGE({ ablaeufe: ABL(PROD) }), drahtKatalog(true));
    expect(ohne.zeilen.some((z) => QE_IDS.includes(z.draht_id))).toBe(false);
    const nurE2 = lauf(LAGE({ ablaeufe: ABL([...PROD, "qm_jahresbewertung"]) }), drahtKatalog(true));
    expect(nurE2.zeilen.filter((z) => QE_IDS.includes(z.draht_id)).map((z) => z.draht_id).sort()).toEqual(["F22", "S98"]);
  });
});

describe("④ l'edge netz-vorschlaege lit la clé", () => {
  it("la carte read_from, seul « an » allume, toute erreur = AUS ; le catalogue passé est drahtKatalog(qeAn)", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "supabase/functions/netz-vorschlaege/index.ts"), "utf8");
    expect(src).toMatch(/const r = netzLauf\([^\n]*vorschlaege: drahtKatalogResPsa\(drahtKatalogNkVerw\(drahtKatalogLnOffenbach\(drahtKatalogT15bis\(drahtKatalogT15\(drahtKatalog\(qeAn, t2, t45\), t15\), t15bis\), lnOffenbach\), nkVerwSchalter\(karte\)\), resPsa\), t2 \}\);/);   // AUTO-RES (14.12) : + l'enveloppe S110 drahtKatalogResPsa (même objet AUS) (hier : vorschlaege: drahtKatalogLnOffenbach(…), t2 }) ; rot-c (10.12) : M3-LN (08.12, 954f8f57ca) enveloppe le même appel par drahtKatalogLnOffenbach (AUS : le même objet) ; le cœur reste drahtKatalog(qeAn, …) (hier : vorschlaege: drahtKatalogT15bis(…), t2 })   // M40-P8 (06.12) lot T15-bis : le même appel, enveloppé aussi par drahtKatalogT15bis (AUS : le même objet, banc t15bis-accroches ③) ; M10-A16b (04.12) intégration 6, lot T15 : le même appel, enveloppé par drahtKatalogT15 (AUS : le même objet, banc t15-draht ①) (hier : vorschlaege: drahtKatalog(qeAn, t2, t45), t2 })   // M10-A1 intégration 4 : T2 × T4+T5 composés (t45 en 3e paramètre, banc netz-t2-starter / t45) ;   // M10 (04.12) lot T2 : + t2 (drahtKatalog(qeAn, t2) = drahtKatalog(qeAn) clés T2 AUS, banc netz-t2-starter-1204) (hier : drahtKatalog(qeAn))   // FUSION POSE 3 (14.12) : la composition réelle du bord — NkVerw (AUTO, 120700) à l'intérieur, ResPsa (AUTO-RES) à l'extérieur ; ligne entière toujours exigée
    expect(src).not.toMatch(/^\s*const r = netzLauf\([^\n]*DRAHT_VORSCHLAEGE/m);
    expect(src).toMatch(/from\("app_config"\)\.select\("value"\)\.eq\("key", "read_from"\)/);
    expect(src).toMatch(/karte\[DRAHT_QE_SCHALTER\] === "an"/);
    expect(src).toMatch(/catch \{ return \{\}; \}/);   // M10 (04.12) lot T2 : karteLesen rend la carte, {} = tout AUS (hier : qeSchalterLesen, catch → false)
    expect(src.indexOf("karteLesen(sb)")).toBeGreaterThan(src.indexOf("return new Response(\"Unauthorized\", { status: 401 })"));   // M10 (04.12) lot T2 (hier : qeSchalterLesen(sb))
  });
});
