// ============================================================
//  M3-LN (08.12.2026) — LE BANC PUR des deux liens proposés du retour signé confirmé (drahtLnOffenbach1208.js).
//   ① AUS : chaque catalogue d'hier rendu tel quel (même objet) ; la clé : seul « an » (carte) ou true (lecteur) ;
//   ② AN : R39 / S109 à la fin, jamais deux fois ; mêmes cibles que leurs jumeaux R03 / S41 ; le noyau les accepte ;
//   ③ les ids sont libres dans tous les catalogues d'hier ;
//   ④ la chaîne : la Glocke ln_ruecklauf_bestaetigt (type rendu par la migration) → netzLauf : « melden »
//      ln_anforderung#3 et « starten » einsatz_zur_rechnung, niveau ≤ 1, SEULEMENT après le « Ja » ; sans décision, rien.
//   ⑤ ALLUMABLE (règle d'allumage 08.12) : les accroches — edge netz-vorschlaege (une lecture de la carte, enveloppe
//      drahtKatalogLnOffenbach à l'extérieur, AUS = même objet), écran « Verbindungen » et textes des propositions sous la clé.
//  DONNÉES INVENTÉES (LN « lnf1 »). Aucun nom, aucune paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { verbindungenSicht } from "../../../modules/tagesbericht/netzVerbindungen.js";
import { vorschlagText, netzLnOffenbachSchalter } from "../../../modules/tagesbericht/netzVorschlaege.js";
import { LAUF_VERSION } from "../netzLauf.js";
import { netzLauf, zeileFehler } from "../netzLauf.js";
import { drahtKatalog, DRAHT_VORSCHLAEGE, DRAHT_T45_SCHALTER } from "../drahtVorschlaege.js";
import { DRAHT_T15_1204 } from "../drahtT15.js";
import { DRAHT_T15BIS_1204 } from "../drahtT15bis.js";
import { verdrahten } from "../verdrahtungKern.js";
import KERN from "../netzKern.gen.json";
import MODELLE from "../katalogModelle.gen.json";
import { LN_OFFENBACH_SIGNAL_SCHALTER, LN_RUECKLAUF_FAKT, DRAHT_LN_OFFENBACH_1208, lnOffenbachSchalter, drahtKatalogLnOffenbach,
  lnOffenbachDraht, lnRuecklaufObjekt } from "../drahtLnOffenbach1208.js";

const T45_AN = Object.fromEntries(Object.values(DRAHT_T45_SCHALTER).map((k) => [k, true]));
const TYP = LN_RUECKLAUF_FAKT.slice("glocke:".length);
const OBJ = lnRuecklaufObjekt("lnf1");
const lage = (extra = {}) => ({ heute: "2026-12-21", feiertage: [],
  funktionen: ["ln_ausgang", "tank_ln", "einsatzleitung", "rechnungswesen"].map((id, i) => ({ id, name: id, position: i + 1 })),
  aufgaben: [], ablaeufe: MODELLE.modelle, glocken: [{ typ: TYP, objekt: OBJ }], dossiers: [], ereignisse: [],
  entscheidungen: [{ draht_id: "R39", entscheidung: "ja", stufe: 1 }, { draht_id: "S109", entscheidung: "ja", stufe: 1 }], ...extra });
const unsere = (z) => z.filter((x) => x.draht_id === "R39" || x.draht_id === "S109" || (x.quelle === LN_RUECKLAUF_FAKT && x.tun === "melden"));

describe("① AUS : hier, le même objet", () => {
  it("la clé : seul « an » (carte) ou true (lecteur) allume ; toute erreur = AUS", () => {
    expect(LN_OFFENBACH_SIGNAL_SCHALTER).toBe("ln:offenbach_signal_1208");
    for (const x of [undefined, null, {}, [], "an", { [LN_OFFENBACH_SIGNAL_SCHALTER]: "AN" }, { [LN_OFFENBACH_SIGNAL_SCHALTER]: true },
      { [LN_OFFENBACH_SIGNAL_SCHALTER]: "aus" }, () => "an", () => { throw new Error("x"); }])
      expect(lnOffenbachSchalter(x), String(x)).toBe(false);
    expect(lnOffenbachSchalter({ [LN_OFFENBACH_SIGNAL_SCHALTER]: "an" })).toBe(true);
    expect(lnOffenbachSchalter((k) => k === LN_OFFENBACH_SIGNAL_SCHALTER)).toBe(true);
  });
  it("clé AUS : chaque catalogue d'hier rendu tel quel ; aucun lien", () => {
    for (const basis of [DRAHT_VORSCHLAEGE, drahtKatalog(false), drahtKatalog(true), drahtKatalog(true, T45_AN)]) {
      expect(drahtKatalogLnOffenbach(basis, false)).toBe(basis);
      expect(drahtKatalogLnOffenbach(basis, lnOffenbachSchalter({}))).toBe(basis);
    }
    expect(drahtKatalogLnOffenbach(null, true)).toBe(null);
    expect(lnOffenbachDraht("R39", false)).toBeUndefined();
  });
  it("clé AUS, le catalogue d'hier : la Glocke confirmée ne propose RIEN (la lacune de l'audit du 07.12)", () => {
    const z = netzLauf({ lage: lage(), register: KERN.register, vorschlaege: drahtKatalog(false) }).zeilen;
    expect(z.filter((x) => x.quelle === LN_RUECKLAUF_FAKT && (x.ablauf_id === "einsatz_zur_rechnung" || x.ablauf_id === "ln_anforderung"))).toEqual([]);
  });
});

describe("② AN", () => {
  it("R39 / S109 à la fin, jamais deux fois ; mêmes cibles que R03 / S41", () => {
    const basis = drahtKatalog(true, T45_AN);
    const k = drahtKatalogLnOffenbach(basis, true);
    expect(k.slice(0, basis.length)).toEqual(basis);
    expect(k.slice(basis.length)).toEqual([...DRAHT_LN_OFFENBACH_1208]);
    expect(Object.isFrozen(k)).toBe(true);
    expect(drahtKatalogLnOffenbach(k, true)).toBe(k);
    for (const d of DRAHT_LN_OFFENBACH_1208) {
      const z = DRAHT_VORSCHLAEGE.find((x) => x.id === d.zwilling);
      expect(d.nach, d.id).toBe(z.nach);
      expect(d.wirkung, d.id).toBe(z.wirkung);
      expect(d.von, d.id).toBe(LN_RUECKLAUF_FAKT);
      expect(d.schutz, d.id).toBeUndefined();
      expect(lnOffenbachDraht(d.id, true)).toBe(d);
    }
    expect(DRAHT_LN_OFFENBACH_1208.map((d) => [d.id, d.wirkung, d.nach])).toEqual([["R39", "meldet", "ln_anforderung#3"], ["S109", "startet", "einsatz_zur_rechnung"]]);
  });
  it("le noyau (verdrahten) les accepte ; les Abläufe visés existent en prod", () => {
    const l = lage();
    const v = verdrahten({ funktionen: l.funktionen, aufgaben: [], ablaeufe: l.ablaeufe, draehte: drahtKatalogLnOffenbach(drahtKatalog(false), true), stichtag: l.heute, register: KERN.register });
    expect((v.befunde || []).filter((b) => DRAHT_LN_OFFENBACH_1208.some((d) => d.id === b.draht))).toEqual([]);
    for (const id of ["ln_anforderung", "einsatz_zur_rechnung"]) expect(MODELLE.modelle.some((m) => m.id === id && !m.archiviert), id).toBe(true);
  });
});

describe("③ les ids sont libres", () => {
  it("R39 et S109 n'existent dans aucun catalogue d'hier (QE, T4+T5, T15, T15-bis)", () => {
    const ids = new Set([...drahtKatalog(true, T45_AN), ...DRAHT_T15_1204, ...DRAHT_T15BIS_1204].map((d) => d.id));
    for (const d of DRAHT_LN_OFFENBACH_1208) expect(ids.has(d.id), d.id).toBe(false);
    for (const d of DRAHT_LN_OFFENBACH_1208) expect(d.id).toMatch(/^[A-Z][0-9]{2,3}$/);   // le CHECK de tagesbericht_draht_entscheidungen
  });
});

describe("④ la chaîne : un fait, des propositions, niveau ≤ 1, après le « Ja »", () => {
  it("le type et l'objet du fait sont ceux que rend la migration", () => {
    const mig = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261208003400_ln_offenbach_signal.sql"), "utf8");
    expect(mig).toContain(`'${TYP}', 'ln-ruecklauf-ok:' || new.dok_id`);
    expect(OBJ).toBe("ln-ruecklauf-ok:lnf1");
  });
  it("« Ja » aux deux : melden ln_anforderung#3 et starten einsatz_zur_rechnung, niveau ≤ 1, lignes valides", () => {
    const k = drahtKatalogLnOffenbach(drahtKatalog(false), true);
    const z = unsere(netzLauf({ lage: lage(), register: KERN.register, vorschlaege: k }).zeilen);
    const melden = z.filter((x) => x.draht_id === "R39");
    const starten = z.filter((x) => x.draht_id === "S109");
    expect(melden.length).toBe(1);
    expect(melden[0]).toMatchObject({ tun: "melden", ablauf_id: "ln_anforderung", nr: 3, quelle: LN_RUECKLAUF_FAKT });
    expect(starten.length).toBe(1);
    expect(starten[0]).toMatchObject({ tun: "starten", ablauf_id: "einsatz_zur_rechnung", quelle: LN_RUECKLAUF_FAKT });
    for (const x of [...melden, ...starten]) { expect(x.stufe <= 1).toBe(true); expect(zeileFehler(x)).toBe(null); }
  });
  it("sans décision (« offen ») ou « nein » : aucune proposition de ces liens", () => {
    const k = drahtKatalogLnOffenbach(drahtKatalog(false), true);
    for (const entscheidungen of [[], [{ draht_id: "R39", entscheidung: "nein", stufe: 1 }, { draht_id: "S109", entscheidung: "offen", stufe: 1 }]]) {
      const z = netzLauf({ lage: lage({ entscheidungen }), register: KERN.register, vorschlaege: k }).zeilen;
      expect(z.filter((x) => x.draht_id === "R39" || x.draht_id === "S109")).toEqual([]);
    }
  });
  it("un Ablauf einsatz_zur_rechnung qui tourne déjà pour ce LN : pas de second départ", () => {
    const k = drahtKatalogLnOffenbach(drahtKatalog(false), true);
    const dossiers = [{ id: "funktion_folge:einsatz_zur_rechnung:ln_ruecklauf_ok_lnf1", modell: "einsatz_zur_rechnung", anlass: "ln_ruecklauf_ok_lnf1", schritte: [{ nr: 1, stand: "offen" }] }];
    const z = netzLauf({ lage: lage({ dossiers }), register: KERN.register, vorschlaege: k }).zeilen;
    expect(z.filter((x) => x.draht_id === "S109")).toEqual([]);
  });
});

describe("⑤ allumable : les accroches (edge, Verbindungen, textes)", () => {
  afterEach(() => { _readFromFuerBank(null); });
  it("edge netz-vorschlaege : une lecture de la carte, l'enveloppe à l'extérieur, LAUF_VERSION témoin", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "supabase/functions/netz-vorschlaege/index.ts"), "utf8");
    expect(src).toMatch(/import \{ lnOffenbachSchalter, drahtKatalogLnOffenbach \} from "\.\.\/\.\.\/\.\.\/src\/lib\/zwilling\/drahtLnOffenbach1208\.js";/);
    expect(src.search(/const lnOffenbach = lnOffenbachSchalter\(karte\);/)).toBeGreaterThan(src.search(/const karte = await karteLesen\(sb\);/));
    expect(src).toMatch(/vorschlaege: drahtKatalogResPsa\(drahtKatalogNkVerw\(drahtKatalogLnOffenbach\(drahtKatalogT15bis\(.*\), lnOffenbach\), nkVerwSchalter\(karte\)\), resPsa\), t2 \}\);/);   // AUTO-RES (14.12) : + l'enveloppe S110 drahtKatalogResPsa (même objet AUS) (hier : vorschlaege: drahtKatalogLnOffenbach(…), t2 })   // FUSION POSE 3 (14.12) : la composition réelle du bord — NkVerw (AUTO, 120700) à l'intérieur, ResPsa (AUTO-RES) à l'extérieur ; ligne entière toujours exigée
    expect(src.match(/karteLesen\(sb\)/g)).toHaveLength(1);
    expect(LAUF_VERSION).toBe("netz-vorschlaege 2026-12-08.1");
  });
  it("AUS : l'écran « Verbindungen » sans R39/S109 ; texte d'une ligne R39 sans « wenn » (comme hier)", () => {
    for (const karte of [{}, { [LN_OFFENBACH_SIGNAL_SCHALTER]: "aus" }, { [LN_OFFENBACH_SIGNAL_SCHALTER]: true }]) {
      _readFromFuerBank(karte);
      expect(netzLnOffenbachSchalter()).toBe(false);
      const ids = verbindungenSicht([]).eintraege.map((e) => e.id);
      expect(ids).not.toContain("R39"); expect(ids).not.toContain("S109");
      expect(vorschlagText({ tun: "melden", draht_id: "R39", quelle: LN_RUECKLAUF_FAKT, objekt: OBJ, stufe: 1, ablauf_id: "ln_anforderung", nr: 3, anlass: `${TYP}:${OBJ}` }).wenn).toBe("");
    }
  });
  it("AN : R39 et S109 à la fin de l'écran, une fois chacun ; leurs textes portent le « wenn » ; aucun nom", () => {
    _readFromFuerBank({ [LN_OFFENBACH_SIGNAL_SCHALTER]: "an" });
    expect(netzLnOffenbachSchalter()).toBe(true);
    const ids = verbindungenSicht([]).eintraege.map((e) => e.id);
    expect(ids.filter((i) => i === "R39" || i === "S109").sort()).toEqual(["R39", "S109"]);
    for (const d of DRAHT_LN_OFFENBACH_1208) {
      const t = vorschlagText({ tun: d.wirkung === "meldet" ? "melden" : "starten", draht_id: d.id, quelle: d.von, objekt: OBJ, stufe: 1,
        ablauf_id: d.nach.split("#")[0], nr: d.nach.includes("#") ? 3 : null, anlass: `${TYP}:${OBJ}` });
      expect(t.wenn, d.id).not.toBe("");
      expect(JSON.stringify(t)).not.toMatch(/Mustermann|Testperson/);
    }
  });
});
