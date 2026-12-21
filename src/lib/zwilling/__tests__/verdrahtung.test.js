// ============================================================
//  BANC · ZWILLING — LE CÂBLAGE (src/lib/zwilling/verdrahtung.js, drahtVorschlaege.js ; concept Josan-Netz §5–§8).
//   ① l'ancre d'une étape : fest, titre, proposition, autre fonction, archivée, aucune ;
//   ② un signal suit SON Aufgabe : elle change de fonction → le signal et l'étape suivent ;
//   ③ le recâblage : diff, empreinte ; rien d'autre à refaire ;
//   ④ les constats : Aufgabe en double, étape sans ancre, Ablauf sans départ, liens faux, cycles ;
//   ⑤ les réglages : niveau standard 1, garde-fous, rien au-dessus du niveau ouvert ;
//   ⑥ la réaction à un fait : démarrer, jamais deux fois, sous-Ablauf, renseigner une étape ;
//   ⑦ les liens proposés : forme, sources réelles (code et serveur), couverture des 48 Abläufe de prod ;
//   ⑧ la pureté.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import {
  verdrahten, verdrahtungDiff, reaktion, stufeVon, schrittAnker, titelNaehe, draehteMitEntscheidung,
  STUFE, STUFE_FREIGEGEBEN, SCHUTZ, ANKER, QUELLE, KALENDER, WIRKUNG,
} from "../verdrahtung.js";
import { DRAHT_VORSCHLAEGE, FEHLENDE_SIGNALE, NACH_D1 } from "../drahtVorschlaege.js";
import ENTSCHEIDUNGEN from "../draht-entscheidungen-20261128.json";
import { signalRegister } from "../signalRegister.js";

// Un petit monde, ids neutres. Les titres d'Aufgabe des signaux sont ceux de la table du Tagesbericht.
const FN = ["lager_fuhrpark", "verwaltung", "einsatzleitung", "material_logistik", "qm"].map((id) => ({ id, name: id }));
const AUF = [
  { id: "a-tuev", funktion_id: "lager_fuhrpark", titel: "Fuhrpark — Anmeldung, TÜV, Wartung" },
  { id: "a-vers", funktion_id: "verwaltung", titel: "Autoversicherung" },
  { id: "a-bau", funktion_id: "einsatzleitung", titel: "Baustelle verfolgen" },
  { id: "a-lag1", funktion_id: "lager_fuhrpark", titel: "Lagerbestand verfolgen" },
  { id: "a-lag2", funktion_id: "material_logistik", titel: "Lagerbestand verfolgen" },
  { id: "a-nk", funktion_id: "qm", titel: "Nichtkonformitäten bewerten und Maßnahmen verfolgen" },
  ...FN.map((f) => ({ id: `a-sonst-${f.id}`, funktion_id: f.id, titel: "Sonstiges" })),
];
const ABL = [
  { id: "fahrzeug", name: "Fahrzeug", schritte: [
    { nr: 1, funktion_id: "lager_fuhrpark", titel: "Fuhrpark: Anmeldung, TÜV oder Wartung terminieren", frist_werktage: 5 },
    { nr: 2, funktion_id: "verwaltung", titel: "Autoversicherung prüfen und aktualisieren", frist_werktage: 3 },
    { nr: 3, funktion_id: "einsatzleitung", titel: "Fahrten des Fahrzeugs bis zum TÜV absichern", frist_werktage: 1 },
  ] },
  { id: "nk", name: "Nichtkonformität", schritte: [
    { nr: 1, funktion_id: "qm", titel: "Nichtkonformitäten bewerten und Maßnahmen festlegen", frist_werktage: 1 },
    { nr: 2, funktion_id: "einsatzleitung", titel: "Maßnahme umsetzen", frist_werktage: 3, aufgabe_id: "a-bau" },
  ] },
  { id: "unfall", name: "Unfall", schritte: [
    { nr: 1, funktion_id: "einsatzleitung", titel: "Baustelle verfolgen", frist_werktage: 0 },
    { nr: 2, funktion_id: "qm", titel: "Unfall bewerten", frist_werktage: 3 },
  ] },
];
const DRAHT = [
  { id: "T1", von: "regel:fahrzeug_tuev_laeuft_ab", nach: "fahrzeug", wirkung: "startet" },
  { id: "T2", von: "glocke:arbeitsunfall", nach: "unfall", wirkung: "startet", schutz: ["person"] },
  { id: "T3", von: "schritt:unfall#2", nach: "nk", wirkung: "startet" },
  { id: "T4", von: "glocke:nichtkonformitaet", nach: "nk#2", wirkung: "meldet" },
  { id: "T5", von: "regel:nk_bewertung_offen", nach: "nk", wirkung: "startet" },
];
const welt = (over = {}) => verdrahten({ funktionen: FN, aufgaben: AUF, ablaeufe: ABL, draehte: DRAHT, stichtag: "2026-11-28", ...over });
const codes = (v, c) => v.befunde.filter((b) => b.code === c);

describe("① l'ancre d'une étape", () => {
  it("aufgabe_id : fest ; titre exact : titel ; titre proche : vorschlag ; rien : null", () => {
    expect(schrittAnker({ aufgabe_id: "a-bau" }, AUF)).toMatchObject({ sicherheit: ANKER.FEST, aufgabe: { id: "a-bau" } });
    expect(schrittAnker({ funktion_id: "verwaltung", titel: "Autoversicherung" }, AUF)).toMatchObject({ sicherheit: ANKER.TITEL });
    expect(schrittAnker(ABL[0].schritte[0], AUF)).toMatchObject({ sicherheit: ANKER.VORSCHLAG, aufgabe: { id: "a-tuev" } });
    expect(schrittAnker({ funktion_id: "qm", titel: "Unfall bewerten" }, AUF)).toBeNull();
  });
  it("l'Aufgabe a changé de fonction : le titre exact la retrouve ailleurs ; une ressemblance faible, non", () => {
    const umgezogen = AUF.map((a) => (a.id === "a-vers" ? { ...a, funktion_id: "einsatzleitung" } : a));
    expect(schrittAnker({ funktion_id: "verwaltung", titel: "Autoversicherung" }, umgezogen)).toMatchObject({ aufgabe: { id: "a-vers", funktion_id: "einsatzleitung" } });
    expect(schrittAnker({ funktion_id: "verwaltung", titel: "Versicherung" }, umgezogen)).toBeNull();
  });
  it("une ancre fest vers une Aufgabe disparue est gardée et dite manquante", () => {
    expect(schrittAnker({ aufgabe_id: "weg" }, AUF)).toMatchObject({ aufgabe: null, fehlt: "weg" });
  });
  it("la ressemblance : symétrique au sens large, 0 sans mot commun", () => {
    expect(titelNaehe("Lagerbestand verfolgen", "Lagerbestand verfolgen und melden")).toBeGreaterThan(0.7);
    expect(titelNaehe("Zahlung erfassen", "Unfall bewerten")).toBe(0);
  });
});

describe("② un signal suit son Aufgabe", () => {
  it("le signal TÜV est porté par la fonction qui détient l'Aufgabe, et renseigne l'étape ancrée à cette Aufgabe", () => {
    const v = welt();
    expect(v.signale.find((s) => s.typ === "fahrzeug_tuev_laeuft_ab")).toMatchObject({ funktion_id: "lager_fuhrpark", aufgabe_id: "a-tuev", umgezogen: false });
    expect(v.meldet).toContainEqual(expect.objectContaining({ signal: "fahrzeug_tuev_laeuft_ab", ablauf: "fahrzeug", nr: 1 }));
  });
  it("l'Aufgabe passe à la Verwaltung : le signal ET l'étape suivent, sans rien réécrire", () => {
    const v = welt({ aufgaben: AUF.map((a) => (a.id === "a-tuev" ? { ...a, funktion_id: "verwaltung" } : a)) });
    expect(v.signale.find((s) => s.typ === "fahrzeug_tuev_laeuft_ab")).toMatchObject({ funktion_id: "verwaltung", umgezogen: true });
    expect(v.schritte.find((z) => z.ablauf === "fahrzeug" && z.nr === 1)).toMatchObject({ funktion_id: "verwaltung", modellFunktion: "lager_fuhrpark", umgezogen: true });
    expect(codes(v, "signal_umgezogen")).toHaveLength(1);
    expect(codes(v, "schritt_umgezogen")).toHaveLength(1);
  });
  it("l'Aufgabe est archivée ou arrive à sa fin programmée : le signal le dit, l'étape perd son ancre", () => {
    const v = welt({ aufgaben: AUF.map((a) => (a.id === "a-tuev" ? { ...a, gueltig_bis: "2026-11-27" } : a)) });
    expect(codes(v, "signal_aufgabe_weg").map((b) => b.signal)).toContain("fahrzeug_tuev_laeuft_ab");
    expect(v.meldet.some((m) => m.signal === "fahrzeug_tuev_laeuft_ab")).toBe(false);
    const fest = welt({ aufgaben: AUF.map((a) => (a.id === "a-bau" ? { ...a, archiviert: true } : a)) });
    expect(codes(fest, "schritt_aufgabe_weg")).toContainEqual(expect.objectContaining({ ablauf: "nk", nr: 2 }));
  });
  it("la paie reste un nom : ni fonction, ni Aufgabe, ni étape", () => {
    const v = welt();
    const paie = v.signale.filter((s) => s.stand === "paie");
    expect(paie.length).toBeGreaterThan(0);
    for (const s of paie) expect(s).toMatchObject({ funktion_id: null, aufgabe_id: null });
    expect(v.meldet.some((m) => paie.some((p) => p.typ === m.signal))).toBe(false);
  });
});

describe("③ le recâblage", () => {
  it("même état → même empreinte, diff vide ; une Aufgabe change → la diff dit exactement quoi", () => {
    const a = welt(); const b = welt();
    expect(a.fingerabdruck).toBe(b.fingerabdruck);
    expect(verdrahtungDiff(a, b)).toEqual({ gleich: true, aenderungen: [] });
    const c = welt({ aufgaben: AUF.map((x) => (x.id === "a-tuev" ? { ...x, funktion_id: "verwaltung" } : x)) });
    expect(c.fingerabdruck).not.toBe(a.fingerabdruck);
    const d = verdrahtungDiff(a, c);
    expect(d.gleich).toBe(false);
    expect(d.aenderungen).toEqual(expect.arrayContaining([
      { art: "signal_funktion", signal: "fahrzeug_tuev_laeuft_ab", vorher: "lager_fuhrpark", nachher: "verwaltung" },
      { art: "schritt_funktion", schritt: "fahrzeug#1", vorher: "lager_fuhrpark", nachher: "verwaltung" },
    ]));
  });
  it("une Aufgabe neuve ancre une étape jusque-là sans ancre : le lien signal → étape apparaît", () => {
    const a = welt();
    expect(codes(a, "schritt_ohne_aufgabe")).toContainEqual(expect.objectContaining({ ablauf: "unfall", nr: 2 }));
    const b = welt({ aufgaben: [...AUF, { id: "a-unf", funktion_id: "qm", titel: "Unfall bewerten" }] });
    expect(verdrahtungDiff(a, b).aenderungen).toContainEqual({ art: "schritt_aufgabe", schritt: "unfall#2", vorher: null, nachher: "a-unf" });
  });
});

describe("④ les constats", () => {
  it("D3 : une même Aufgabe chez deux fonctions est « geteilt » (ordre du Stamm) ; un fourre-tout porté partout ne l'est pas", () => {
    const d = codes(welt(), "aufgabe_geteilt");
    expect(d).toHaveLength(1);
    expect(d[0]).toMatchObject({ schwere: "hinweis", aufgabe: "lagerbestand verfolgen", funktionen: ["lager_fuhrpark", "material_logistik"] });
    expect(codes(welt(), "aufgabe_doppelt")).toEqual([]);
  });
  it("D3 : le porteur est celui de la table des signaux ; sinon la première fonction du Stamm ; les deux voient la proposition", () => {
    const v = welt();
    const s = v.signale.find((x) => x.typ === "bestand_niedrig");
    expect(s).toMatchObject({ funktion_id: "material_logistik", geteilt: ["lager_fuhrpark", "material_logistik"] });   // table : material_logistik
    const abl = [...ABL, { id: "lager", name: "Lager", schritte: [{ nr: 1, funktion_id: "lager_fuhrpark", titel: "Lagerbestand verfolgen", frist_werktage: 1 }] }];
    const r = reaktion(welt({ ablaeufe: abl }), { quelle: "regel", typ: "bestand_niedrig", objekt: "b1" }).vorschlaege;
    expect(r).toContainEqual(expect.objectContaining({ tun: "melden", ablauf: "lager", nr: 1, sichtbarFuer: ["lager_fuhrpark", "material_logistik"] }));
    // la table ne tranche pas (sa fonction ne porte pas l'Aufgabe) : la première du Stamm (position)
    const fn = FN.map((f) => ({ ...f, position: f.id === "material_logistik" ? 1 : 5 }));
    const auf = AUF.filter((a) => a.id !== "a-lag2").concat([{ id: "a-lag3", funktion_id: "qm", titel: "Lagerbestand verfolgen" }]);
    const fnQ = fn.map((f) => (f.id === "qm" ? { ...f, position: 0 } : f));
    expect(welt({ funktionen: fnQ, aufgaben: auf }).signale.find((x) => x.typ === "bestand_niedrig")).toMatchObject({ funktion_id: "qm", geteilt: ["qm", "lager_fuhrpark"] });
  });
  it("un Ablauf que rien ne démarre est nommé ; un sous-Ablauf compte comme départ", () => {
    const v = welt({ draehte: DRAHT.filter((d) => d.id !== "T1") });
    expect(codes(v, "ablauf_ohne_start").map((b) => b.ablauf)).toEqual(["fahrzeug"]);
    expect(codes(welt(), "ablauf_ohne_start")).toEqual([]);
  });
  it("source inconnue, cible inconnue, étape inconnue, cadence inconnue : refusés et nommés", () => {
    const v = welt({ draehte: [...DRAHT,
      { id: "X1", von: "regel:gibt_es_nicht", nach: "nk" }, { id: "X2", von: "glocke:arbeitsunfall", nach: "nirgends" },
      { id: "X3", von: "glocke:x", nach: "nk#9", wirkung: "meldet" }, { id: "X4", von: "kalender:taeglich_zweimal", nach: "nk" },
      { id: "X5", von: "schritt:nk#7", nach: "unfall" }] });
    expect(codes(v, "draht_quelle_unbekannt").map((b) => b.draht).sort()).toEqual(["X1", "X4", "X5"]);
    expect(codes(v, "draht_ziel_unbekannt").map((b) => b.draht).sort()).toEqual(["X2", "X3"]);
  });
  it("une boucle par les suites (fin ou étape) est nommée, une seule fois", () => {
    const v = welt({ draehte: [...DRAHT, { id: "K1", von: "ende:nk", nach: "unfall" }] });
    expect(codes(v, "draht_kreis")).toHaveLength(1);
    expect(codes(v, "draht_kreis")[0].kreis).toMatch(/unfall → nk → unfall|nk → unfall → nk/);
  });
  it("une étape sans aucun signal est dite (son délai reste la seule alarme)", () => {
    expect(codes(welt(), "schritt_ohne_signal").map((b) => `${b.ablauf}#${b.nr}`)).toContain("fahrzeug#3");
  });
});

describe("⑤ les réglages", () => {
  it("sans réglage : niveau 1 ; demandé 3 : ramené au niveau ouvert, et dit pourquoi", () => {
    expect(STUFE_FREIGEGEBEN).toBe(STUFE.VORSCHLAGEN);
    expect(stufeVon({ id: "T1" })).toEqual({ gewollt: 1, stufe: 1, gruende: [] });
    expect(stufeVon({ id: "T1" }, { T1: 3 })).toEqual({ gewollt: 3, stufe: 1, gruende: ["nicht_freigegeben"] });
    expect(stufeVon({ id: "T1" }, { T1: 0 }).stufe).toBe(STUFE.AUS);
    expect(stufeVon({ id: "T1" }, { T1: 9 }).gewollt).toBe(1);
  });
  it("les garde-fous plafonnent avant le niveau ouvert ; la paie est toujours coupée", () => {
    expect(SCHUTZ.paie).toBe(STUFE.AUS);
    expect(stufeVon({ id: "P", schutz: ["paie"] }, { P: 3 })).toMatchObject({ stufe: 0, gruende: ["schutz:paie"] });
    expect(stufeVon({ id: "Q", schutz: ["person"] }, { Q: 3 }).gruende).toEqual(["schutz:person", "nicht_freigegeben"]);
    for (const k of Object.keys(SCHUTZ)) expect(SCHUTZ[k]).toBeLessThan(STUFE.AUTOMATISCH);
  });
});

describe("⑥ la réaction à un fait", () => {
  const v = welt();
  it("un fait démarre son Ablauf au niveau effectif, avec l'Anlass de l'objet ; n'écrit rien", () => {
    const r = reaktion(v, { quelle: "glocke", typ: "arbeitsunfall", objekt: "u1" });
    expect(r.schreibt).toBe(false);
    expect(r.vorschlaege).toEqual([expect.objectContaining({ tun: "starten", ablauf: "unfall", anlass: "arbeitsunfall:u1", stufe: 1, laufendGelesen: false })]);
  });
  it("jamais deux fois le même Ablauf pour le même objet ; niveau 0 → rien", () => {
    expect(reaktion(v, { quelle: "glocke", typ: "arbeitsunfall", objekt: "u1" }, { laufend: [{ ablauf: "unfall", anlass: "arbeitsunfall:u1" }] }).vorschlaege).toEqual([]);
    expect(reaktion(v, { quelle: "glocke", typ: "arbeitsunfall", objekt: "u2" }, { laufend: [{ ablauf: "unfall", anlass: "arbeitsunfall:u1" }] }).vorschlaege).toHaveLength(1);
    expect(reaktion(v, { quelle: "glocke", typ: "arbeitsunfall", objekt: "u1" }, { einstellungen: { T2: 0 } }).vorschlaege).toEqual([]);
  });
  it("une règle renseigne l'étape qui porte son Aufgabe, et démarre son Ablauf", () => {
    const r = reaktion(v, { quelle: "regel", typ: "nk_bewertung_offen", objekt: "n1" }).vorschlaege;
    expect(r).toContainEqual(expect.objectContaining({ tun: "melden", ablauf: "nk", nr: 1 }));
    expect(r).toContainEqual(expect.objectContaining({ tun: "starten", ablauf: "nk" }));
  });
  it("sous-Ablauf : l'étape s'ouvre → il démarre ; il finit → l'étape est renseignée « erledigt »", () => {
    expect(reaktion(v, { quelle: "schritt", typ: "unfall#2", objekt: "u1" }).vorschlaege).toContainEqual(expect.objectContaining({ tun: "starten", ablauf: "nk" }));
    expect(reaktion(v, { quelle: "ende", typ: "nk", objekt: "u1" }).vorschlaege).toContainEqual(expect.objectContaining({ tun: "melden", ablauf: "unfall", nr: 2, stand: "erledigt" }));
  });
  it("un Ablauf par objet : un autre fait sur le même objet n'ouvre pas un second dossier", () => {
    const v2 = welt({ draehte: [...DRAHT, { id: "T6", von: "glocke:ma_notfall", nach: "unfall", wirkung: "startet" }] });
    expect(reaktion(v2, { quelle: "glocke", typ: "ma_notfall", objekt: "u1" }, { laufend: [{ ablauf: "unfall", anlass: "arbeitsunfall:u1" }] }).vorschlaege).toEqual([]);
    expect(reaktion(v2, { quelle: "glocke", typ: "ma_notfall", objekt: "u9" }, { laufend: [{ ablauf: "unfall", anlass: "arbeitsunfall:u1" }] }).vorschlaege).toHaveLength(1);
  });
  it("un lien « meldet » renseigne l'étape nommée", () => {
    expect(reaktion(v, { quelle: "glocke", typ: "nichtkonformitaet", objekt: "n1" }).vorschlaege).toEqual([expect.objectContaining({ tun: "melden", ablauf: "nk", nr: 2 })]);
  });
});

// Les 48 modèles de la prod (export du 28.11, lu par le coordinateur) : ids seulement.
const PROD_ABLAEUFE = ["abwesenheit_ersatz", "arbeitsunfall", "audit_probe", "auslagen", "austritt", "baustellenende",
  "eingangsrechnung", "einsatz_zur_rechnung", "fahrgemeinschaft_ausfall", "fahrzeug", "fahrzeug_nehmen", "fahrzeug_rueckgabe",
  "fahrzeug_schaden", "fuehrerschein_kontrolle", "jahresabschluss", "ln_anforderung", "material_qr", "material_verlust",
  "materialbestellung", "mietmaterial", "mitarbeitergespraech", "monatsabschluss_lohn", "nachtrag", "nachweis_ablauf",
  "neue_baustelle", "neueinstellung", "nichtkonformitaet", "problem_baustelle", "projekt_controlling", "prozess_verbesserung",
  "qualitaet_baustelle", "rechnung_verfolgung", "schicht_tausch", "sicherungsplan", "storno_ausgangsrechnung", "strafzettel",
  "tank_beleg_fehlt", "tank_kontrolle", "tankbeleg", "unterkunft", "unterkunft_auszug", "unterkunft_einzug",
  "unterkunft_problem", "unterweisung_schulung", "urlaub_antrag", "ust_bwa", "vorschuss", "wochenplan_bestaetigung"];

describe("⑦ les liens proposés", () => {
  const ALLE = (() => {
    const out = [];
    const geh = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (!["__tests__", "node_modules"].includes(e.name)) geh(p); }
      else if (/\.(js|jsx|sql)$/.test(e.name)) out.push(fs.readFileSync(p, "utf8"));
    } };
    geh(path.join(process.cwd(), "src")); geh(path.join(process.cwd(), "supabase", "migrations"));
    return out.join("\n");
  })();
  it("ids uniques ; forme `<quelle>:<typ>` ; effet connu ; un « meldet » nomme son étape", () => {
    const ids = DRAHT_VORSCHLAEGE.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const d of DRAHT_VORSCHLAEGE) {
      expect(Object.values(QUELLE), d.id).toContain(d.von.split(":")[0]);
      expect(Object.values(WIRKUNG), d.id).toContain(d.wirkung);
      expect(PROD_ABLAEUFE, d.id).toContain(d.nach.split("#")[0]);
      if (d.wirkung === "meldet") expect(d.nach, d.id).toMatch(/#\d+$/);
      if (d.von.startsWith("kalender:")) expect(KALENDER, d.id).toContain(d.von.slice(9));
      if (d.von.startsWith("ende:") || d.von.startsWith("schritt:")) expect(PROD_ABLAEUFE, d.id).toContain(d.von.split(":")[1].split("#")[0]);
    }
  });
  it("chaque règle citée est au registre ; chaque Glocke citée existe dans le code ou au serveur (sauf celles à créer)", () => {
    const reg = new Set(signalRegister().map((s) => s.typ));
    const fehlt = new Set(FEHLENDE_SIGNALE.map((f) => f.von));
    for (const d of DRAHT_VORSCHLAEGE) {
      const [q, ...r] = d.von.split(":"); const typ = r.join(":");
      if (q === "regel") expect(reg.has(typ), d.id).toBe(true);
      if (q === "glocke" && !fehlt.has(d.von)) expect(ALLE.includes(`"${typ}"`) || ALLE.includes(`'${typ}'`), d.id).toBe(true);
    }
  });
  it("chaque signal à créer est utilisé par un lien ; chaque « ereignis » sans Glocke est sur la liste à créer ou est un geste du code", () => {
    const vons = new Set(DRAHT_VORSCHLAEGE.map((d) => d.von));
    for (const f of FEHLENDE_SIGNALE) expect(vons.has(f.von), f.von).toBe(true);
  });
  it("les 48 Abläufe de la prod ont chacun au moins un départ ; aucune boucle", () => {
    const start = new Set(DRAHT_VORSCHLAEGE.filter((d) => d.wirkung === "startet").map((d) => d.nach));
    expect(PROD_ABLAEUFE.filter((id) => !start.has(id))).toEqual([]);
    const ablaeufe = PROD_ABLAEUFE.map((id) => ({ id, schritte: Array.from({ length: 8 }, (_, i) => ({ nr: i + 1, funktion_id: "f", titel: `${id} ${i + 1}` })) }));
    const v = verdrahten({ funktionen: [{ id: "f", name: "f" }], aufgaben: [], ablaeufe, draehte: DRAHT_VORSCHLAEGE });
    expect(codes(v, "draht_kreis")).toEqual([]);
    expect(codes(v, "ablauf_ohne_start")).toEqual([]);
    expect(codes(v, "draht_quelle_unbekannt")).toEqual([]);
  });
  it("tout lien qui touche la paie est coupé, quel que soit le réglage", () => {
    const paie = new Set(signalRegister().filter((s) => s.stand === "paie").map((s) => s.typ));
    for (const d of DRAHT_VORSCHLAEGE) {
      if (d.von.startsWith("regel:") && paie.has(d.von.slice(6))) expect(d.schutz || [], d.id).toContain("paie");
      if ((d.schutz || []).includes("paie")) expect(stufeVon(d, { [d.id]: 3 }).stufe, d.id).toBe(STUFE.AUS);
    }
  });
});

describe("⑦b les décisions de la propriétaire", () => {
  const V = [{ id: "S01" }, { id: "S02" }, { id: "S03" }];
  it("vaut ce qui est proposé ET « ja », au niveau décidé ; « nein » et sans décision ne valent pas", () => {
    const r = draehteMitEntscheidung(V, [{ draht_id: "S01", entscheidung: "ja", stufe: 0 }, { draht_id: "S02", entscheidung: "nein", stufe: 1 }]);
    expect(r).toMatchObject({ gelesen: true, abgelehnt: ["S02"], offen: ["S03"], verwaist: [] });
    expect(r.geltend.map((d) => d.id)).toEqual(["S01"]);
    expect(r.einstellungen).toEqual({ S01: 0 });
  });
  it("une décision sur un id que le code ne propose plus : dite, jamais appliquée ; non lu : rien ne vaut", () => {
    expect(draehteMitEntscheidung(V, [{ draht_id: "S77", entscheidung: "ja", stufe: 1 }])).toMatchObject({ verwaist: ["S77"], geltend: [] });
    expect(draehteMitEntscheidung(V, null)).toMatchObject({ gelesen: false, geltend: [], offen: ["S01", "S02", "S03"] });
  });
  it("un niveau décidé reste plafonné par stufeVon", () => {
    const r = draehteMitEntscheidung([{ id: "P1", schutz: ["paie"] }], [{ draht_id: "P1", entscheidung: "ja", stufe: 1 }]);
    expect(stufeVon(r.geltend[0], r.einstellungen).stufe).toBe(STUFE.AUS);
  });
});

describe("⑦c le fichier de décisions D1 (M3 28.11 nach Vorschlag)", () => {
  const E = ENTSCHEIDUNGEN.entscheidungen;
  const D1 = DRAHT_VORSCHLAEGE.filter((d) => !NACH_D1.includes(d.id));   // les liens connus le 28.11
  it("chaque lien proposé a sa décision, et rien d'autre ; tout est « ja »", () => {
    expect(Object.keys(E).sort()).toEqual(D1.map((d) => d.id).sort());
    for (const [id, e] of Object.entries(E)) expect(Object.keys(e).sort(), id).toEqual(["entscheidung", "stufe"]);
    expect(Object.values(E).every((e) => e.entscheidung === "ja")).toBe(true);
  });
  it("stufe 1 partout, 0 pour la paie ; jamais au-dessus de 1 ; fusion → les 160 liens valent", () => {
    for (const d of D1) expect(E[d.id].stufe, d.id).toBe((d.schutz || []).includes("paie") || ["S47", "R38", "S05", "S08", "S09", "F01", "F02", "R37", "B05"].includes(d.id) ? 0 : 1);   // M9 (30.11) : Inhaberin « oui les 7 » — S05, S08, S09, F01, F02, R37 et B05 n'ont plus de schutz paie, mais D1 (trace du 28.11) les garde à 0 ; leur passage à 1 est une décision à écrire (hier : schutz paie ou S47/R38 ⇔ 0) ; M9 P6 (30.11) : D1 est la trace du 28.11 — S47 et R38 y sont à 0 (alors liens de paie) ; leur schutz est retiré, leur passage à 1 est une décision à écrire par la coordination (hier : schutz paie ⇔ 0)
    expect(D1).toHaveLength(160);
    const r = draehteMitEntscheidung(D1, Object.entries(E).map(([draht_id, e]) => ({ draht_id, ...e })));
    expect(r).toMatchObject({ gelesen: true, abgelehnt: [], offen: [], verwaist: [] });
    expect(r.geltend).toHaveLength(D1.length);
    for (const d of r.geltend) expect(stufeVon(d, r.einstellungen).stufe, d.id).toBeLessThanOrEqual(STUFE_FREIGEGEBEN);
  });
  it("un lien posé après D1 (NACH_D1) reste « offen » sans la décision de M3 ; il ne vaut qu'avec elle", () => {
    expect(NACH_D1.length).toBeGreaterThan(0);
    for (const id of NACH_D1) { expect(E[id], id).toBeUndefined(); expect(DRAHT_VORSCHLAEGE.find((d) => d.id === id), id).toBeTruthy(); }
    const ohne = draehteMitEntscheidung(DRAHT_VORSCHLAEGE, Object.entries(E).map(([draht_id, e]) => ({ draht_id, ...e })));
    expect(ohne.offen.map((d) => d.id || d).sort()).toEqual([...NACH_D1].sort());
    expect(ohne.geltend.some((d) => NACH_D1.includes(d.id))).toBe(false);
    const mit = draehteMitEntscheidung(DRAHT_VORSCHLAEGE, [...Object.entries(E).map(([draht_id, e]) => ({ draht_id, ...e })),
      ...NACH_D1.map((draht_id) => ({ draht_id, entscheidung: "ja", stufe: 1 }))]);
    expect(mit.offen).toEqual([]);
    expect(mit.geltend).toHaveLength(DRAHT_VORSCHLAEGE.length);
  });
  it("chaque question a sa réponse et sa source ; aucune réponse sans question", () => {
    const fragen = DRAHT_VORSCHLAEGE.filter((d) => d.frage).map((d) => d.id).sort();
    expect(Object.keys(ENTSCHEIDUNGEN.fragen).sort()).toEqual(fragen);
    for (const f of Object.values(ENTSCHEIDUNGEN.fragen)) expect(f).toMatchObject({ quelle: "M3 28.11 nach Vorschlag", antwort: expect.stringMatching(/^ja/) });
  });
});

describe("⑧ la pureté", () => {
  it("aucune horloge, aucun réseau, aucun magasin, aucun module de paie", () => {
    for (const f of ["verdrahtung.js", "drahtVorschlaege.js"]) {
      const src = fs.readFileSync(path.join(process.cwd(), "src/lib/zwilling", f), "utf8").replace(/\/\/.*$/gm, "");
      expect(src, f).not.toMatch(/Date\.now|new Date\(|fetch\(|supabase\.|localStorage|useState/);
      expect(src, f).not.toMatch(/modules\/(lohn|urlaub|abwesenheit|zeitbefund)/);
    }
  });
});
