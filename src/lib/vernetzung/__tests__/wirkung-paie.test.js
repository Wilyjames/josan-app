// ============================================================
//  LOT 54 « Lohn reliée » (18.12.2026, B) — le domaine lohn relié par ses portes existantes (clé vernetzung:wirkung_lohn_1217).
//   ⓪ clé AUS : wirkungAn("lohn") faux, la paie garde son plafond 0 (« Schutz: Lohn »), laufQuellen sans lohnWirkung, une
//      suite de paie ne part pas (« paie ») — comme hier ;
//   ① chaque pas des 72 Abläufe de paie du catalogue a son geste (un par pas), id unique ;
//   ② plafonds : argent ou envoi 3 « nach Ja » ; ce que le Zwilling prépare lui-même et sait défaire 4 (ordre du Chef, 25.12. : posé exprès seulement) ; lecture 4, porte d'objet 2, le reste 1 avec sa raison ;
//   ③ les exécuteurs appellent LA porte existante (mocks des repositories de la paie), le Rückgängig la porte inverse ;
//   ④ clé AN : le plafond de la paie est celui du pas ; une suite de paie part comme les autres (V7) ;
//   ⑤ aucun import statique de la paie dans le branchement (portes chargées à la demande).
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, beforeEach, afterAll } from "vitest";
const { R, porte } = vi.hoisted(() => { const R = { rufe: [] };
  const porte = (praefix, namen, rueck = {}) => Object.fromEntries(namen.map((n) => [n, async (...a) => { R.rufe.push([`${praefix}.${n}`, ...a]); return rueck[n] || {}; }]));
  return { R, porte }; });
vi.mock("../../../modules/lohn/repository.js", () => ({ lohnRepository: porte("lohn", ["freigeben", "freigabeZuruecknehmen", "freigabeSperre", "konditionenZuruecknehmen"]) }));
vi.mock("../../../modules/lohn/klaerung.js", () => ({ lohnKlaerungRepository: porte("kl", ["anlegen", "fragen", "geklaert", "freigeben", "freigabeZuruecknehmen", "fallVerwerfen", "verwerfenZuruecknehmen"], { anlegen: { id: "f1" } }) }));
vi.mock("../../../modules/lohn/buero.js", () => ({ bueroRepository: porte("bu", ["pruefen", "pruefungAufheben", "monatPruefen", "loeschen", "wiederherstellen", "monatSchliessen", "monatOeffnen", "konditionEntfernen"]) }));
vi.mock("../../../modules/lohn/sonderfall.js", () => ({ sonderfallRepository: porte("sf", ["setzen", "aufheben"]) }));
vi.mock("../../../modules/lohn/azk.js", () => ({ azkKorrekturRepository: porte("azk", ["korrigieren", "zuruecknehmen"], { korrigieren: { id: "k1" } }) }));
vi.mock("../../../modules/lohn/fuhrparkAbzug.js", () => ({ fuhrparkAbzugRepository: porte("fp", ["bestaetigen", "ablehnen", "zuruecknehmen"]) }));
vi.mock("../../../modules/kraftstoff/repository.js", () => ({ kraftstoffRepository: porte("kr", ["lohnabzugBestaetigen", "lohnabzugAblehnen", "lohnabzugStornieren"]) }));
vi.mock("../../../modules/antraege/repository.js", () => ({ sonstigeAntraegeRepository: porte("an", ["vorschussAbziehen", "abzugStornieren"]) }));
vi.mock("../../../modules/abschluss/repository.js", () => ({ abschlussRepository: porte("ab", ["oeffnen"]) }));
vi.mock("../wirkung/paieMonat1223.js", async (echt) => ({ ...(await echt()), monatFuerFreigabe: async (monat) => ({ lohnRes: { monat }, stammdaten: { mitarbeiter: [] } }) }));   // Z4 (23.12.) : le mois calculé accompagne la Freigabe
import { gesteVon, gesteDeckel, gestenAlle, _bancGestenLeeren } from "../gesten.js";
import { registrieren, LOHN_GESTEN } from "../wirkung/paie.js";
import { LOHN_REPRISE, LOHN_GRUENDE } from "../wirkung/paieReprise.js";
import { LOHN_TEXT } from "../wirkung/paieMonat1223.js";
import { wirkungAn, wirkungKarteSetzen, laufQuellen, _bancLaufLeeren, WIRKUNG_DOMAENEN } from "../lauf.js";
import { vernetzungLeserKarteSetzen } from "../leser.js";
import { stufeFuer } from "../stufe.js";
import { ereignisMelden, folgenVon } from "../ereignis.js";
import { FOLGEN_ROH } from "../ereignisse.gen.js";
import { ABLAUF_DOMAENE } from "../domaenen.gen.js";

const KAT = JSON.parse(fs.readFileSync(path.join(process.cwd(), "docs/ablaeufe-1217/KATALOG.json"), "utf8")).ablaeufe;
const LOHN_ABL = KAT.filter((a) => ABLAUF_DOMAENE[a.id] === "lohn");
const BASIS = { "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "vernetzung:ereignis_1217": "an" };
function karte(k) { const f = (x) => k[x] === "an"; wirkungKarteSetzen(f); vernetzungLeserKarteSetzen(f); }
const AN = { ...BASIS, "vernetzung:wirkung_lohn_1217": "an" };
const letzter = () => R.rufe.at(-1);
beforeEach(() => { R.rufe = []; _bancGestenLeeren(); _bancLaufLeeren(); karte(BASIS); });
afterAll(() => { wirkungKarteSetzen(null); vernetzungLeserKarteSetzen(null); _bancGestenLeeren(); _bancLaufLeeren(); });

describe("LOT 54 · ⓪ clé AUS : la paie comme hier", () => {
  it("wirkungAn faux, plafond 0, laufQuellen sans lohnWirkung", () => {
    expect(WIRKUNG_DOMAENEN).toContain("lohn");
    expect(wirkungAn("lohn")).toBe(false);
    expect(wirkungAn("verw")).toBe(false);
    const q = laufQuellen();
    expect("lohnWirkung" in q).toBe(false);
    const r = stufeFuer({ ablauf: "DL.lohn.freigabe" }, q);
    expect(r).toMatchObject({ deckel: 0, deckelQuelle: "lohn", wirksam: 0 });
  });
  it("une suite de paie ne part pas (« paie »)", async () => {
    registrieren();
    const [von] = Object.entries(FOLGEN_ROH).find(([, l]) => l.some((f) => f[2] === 1));
    const porten = { anlegen: async () => ({ id: "x", status: "vorschlag" }) };
    const r = await ereignisMelden({ art: "ablauf_ende", ref: "r1", ablauf: von }, porten, async () => null);
    const paie = folgenVon(von).filter((f) => f.paie).map((f) => f.nach);
    for (const f of r.folgen.filter((x) => paie.includes(x.folge))) expect(f.tun).toBe("paie");
  });
});

describe("LOT 54 · ① chaque pas de la paie a son geste", () => {
  it("72 Abläufe, un geste par pas, ids uniques", () => {
    expect(LOHN_ABL.length).toBe(72);
    const paare = new Set(LOHN_GESTEN.map((g) => `${g.ablauf}|${g.schritt}`));
    for (const a of LOHN_ABL) for (const s of a.schritte) expect(paare.has(`${a.id}|${s.geste}`), `${a.id} ${s.geste}`).toBe(true);
    expect(LOHN_GESTEN.length).toBe(LOHN_ABL.reduce((n, a) => n + a.schritte.length, 0));
    expect(new Set(LOHN_GESTEN.map((g) => g.id)).size).toBe(LOHN_GESTEN.length);
    for (const id of Object.keys(LOHN_REPRISE)) expect(LOHN_GESTEN.some((g) => g.id === id), id).toBe(true);
  });
});

describe("LOT 54 · ② plafonds", () => {
  it("argent ou envoi 3 « nach Ja », lecture 4, objet 2, le reste 1 avec raison", () => {
    const n = { 1: 0, 2: 0, 3: 0, 4: 0 };
    for (const g of LOHN_GESTEN) {
      const d = gesteDeckel(g); n[d] += 1;
      expect(g.deckelGrund, g.id).toBeTruthy();
      if (d === 4) expect([LOHN_GRUENDE.LESEN, LOHN_TEXT.allein], g.id).toContain(g.deckelGrund);
      if (d === 3) expect(g.deckelGrund, g.id).toBe(g.vierAugen ? LOHN_GRUENDE.VIER : LOHN_GRUENDE.GELD);
      if (d === 4) expect(!!g.ausfuehren && !!g.rueckgaengig, g.id).toBe(true);
      if (/lexoffice|datev/i.test(g.id)) expect(d, g.id).toBeLessThan(4);
      if (g.ausfuehren && g.deckelGrund === LOHN_GRUENDE.GELD) expect(d, g.id).toBe(3);
    }
    expect(n).toEqual({ 1: 56, 2: 84, 3: 20, 4: 17 });   // 25.12. (ordre du Chef) : tout pas de paie qui se défait va à 4, si quelqu'un pose 4 exprès ; sans retour, et la seconde paire d'yeux : 3
    expect(gesteDeckel(gesteVon("lo.DL.lohn.freigabe.freigeben") || LOHN_GESTEN.find((g) => g.id === "lo.DL.lohn.freigabe.freigeben"))).toBe(4);
  });
});

const NACH_JA = { person: "Zwilling" };   // le Ja d'une autre session
describe("LOT 54 · ③ les portes existantes", () => {
  it("chaque exécuteur appelle sa porte ; le Rückgängig la porte inverse", async () => {
    registrieren();
    const faelle = [
      ["lo.DL.lohn.freigabe.freigeben", { monat: "2026-11", mitarbeiterId: "m1", drole: "lohn" }, "lohn.freigeben", "lohn.freigabeZuruecknehmen"],
      ["lo.DL.lohn.klaerungFall.klaerungAnlegen", { name: "Test Person", monat: "2026-11", grund: "Ist fehlt" }, "kl.anlegen", "kl.fallVerwerfen"],
      ["lo.DL.lohn.klaerungFall.klaerungFreigeben", { id: "f1" }, "kl.freigeben", "kl.freigabeZuruecknehmen"],
      ["lo.DL.lohn.klaerungFall.klaerungVerwerfen", { id: "f1" }, "kl.fallVerwerfen", "kl.verwerfenZuruecknehmen"],
      ["lo.DL.lohn.bueroStundenPruefen.bueroPruefen", { id: "b1" }, "bu.pruefen", "bu.pruefungAufheben"],
      ["lo.DL.lohn.bueroStundenErfassen.bueroLoeschen", { id: "b1" }, "bu.loeschen", "bu.wiederherstellen"],
      ["lo.DL.lohn.bueroMonatSchliessen.bueroMonatSchliessen", { monat: "2026-11" }, "bu.monatSchliessen", "bu.monatOeffnen"],
      ["lo.DL.lohn.sonderfallSetzen.sonderfallSetzen", { name: "Test Person", datum: "2026-11-04" }, "sf.setzen", "sf.aufheben"],
      ["lo.DL.lohn.azkKorrektur.azkKorrigieren", { maId: "m1", monat: "2026-11", stunden: "2,5" }, "azk.korrigieren", "azk.zuruecknehmen"],
      ["lo.DL.lohn.kraftstoffAbzugEntscheiden.lohnabzugBestaetigen", { id: "a1", monat: "2026-11" }, "kr.lohnabzugBestaetigen", "kr.lohnabzugStornieren"],
      ["lo.DL.lohn.vorschussAbziehen.vorschussAbziehen", { id: "v1", betrag: "100" }, "an.vorschussAbziehen", "an.abzugStornieren"],
      ["lo.DL.lohn.fuhrparkAbzugEntscheiden.fuhrparkAbzugBestaetigen", { id: "a2" }, "fp.bestaetigen", "fp.zuruecknehmen"],
    ];
    for (const [id, ctx, hin, zurueck] of faelle) {
      const g = gesteVon(id); const e = g.entwurf(ctx);
      const erg = await g.ausfuehren(e, NACH_JA); expect(letzter()[0], id).toBe(hin);
      await g.rueckgaengig(e, NACH_JA, erg); expect(letzter()[0], id).toBe(zurueck);
      expect(gesteDeckel(g), id).toBe(g.vierAugen ? 3 : 4);   // Rückgängig présent : jusqu'à 4, posé exprès ; la seconde paire d'yeux reste une personne
    }
    expect(R.rufe.find((r) => r[0] === "lohn.freigeben")[1]).toMatchObject({ monat: "2026-11", lohnRes: { monat: "2026-11" }, stammdaten: { mitarbeiter: [] } });   // sans le mois, la Sperre « ohne Stundensatz » se tait
    const azk = R.rufe.find((r) => r[0] === "azk.zuruecknehmen");
    expect(azk[1]).toMatchObject({ id: "k1" });
    expect(R.rufe.find((r) => r[0] === "azk.korrigieren")[1]).toMatchObject({ stunden: 2.5, akteur: "Zwilling" });
  });
  it("sans Rückgängig : ablehnen, Monat öffnen (3) ; lecture : Sperren prüfen (4, rien à défaire)", async () => {
    registrieren();
    for (const [id, ctx, hin] of [
      ["lo.DL.lohn.kraftstoffAbzugEntscheiden.lohnabzugAblehnen", { id: "a1", grund: "doppelt" }, "kr.lohnabzugAblehnen"],
      ["lo.DL.lohn.monatsabschlussOeffnen.monatOeffnen", { monat: "2026-10", grund: "Korrektur" }, "ab.oeffnen"],
      ["lo.DL.lohn.konditionSetzen.konditionenZuruecknehmen", { id: "c1" }, "lohn.konditionenZuruecknehmen"],
    ]) { const g = gesteVon(id); await g.ausfuehren(g.entwurf(ctx), {}); expect(letzter()[0], id).toBe(hin); expect(g.rueckgaengig, id).toBe(null); expect(gesteDeckel(g), id).toBe(3); }
    const s = gesteVon("lo.DL.lohn.freigabe.freigabeSperrenPruefen");
    const erg = await s.ausfuehren(s.entwurf({ monat: "2026-11", mitarbeiterId: "m1" }), {});
    expect(letzter()[0]).toBe("lohn.freigabeSperre"); expect(erg).toMatchObject({ gesperrt: true });
    const n = R.rufe.length; await s.rueckgaengig({}, {}, erg); expect(R.rufe.length).toBe(n);
    expect(gesteDeckel(s)).toBe(4);
  });
  it("une entrée manquante est refusée par l'exécuteur, sans appel", async () => {
    registrieren();
    const g = gesteVon("lo.DL.lohn.klaerungFall.klaerungFragen");
    await expect(g.ausfuehren(g.entwurf({ id: "f1" }), {})).rejects.toThrow(/Frage fehlt/);
    expect(R.rufe).toEqual([]);
  });
});

describe("LOT 54 · ④ clé AN", () => {
  it("le plafond de la paie est celui du pas ; laufQuellen porte lohnWirkung", () => {
    karte(AN);
    expect(wirkungAn("lohn")).toBe(true);
    const q = laufQuellen();
    expect(q.lohnWirkung).toBe(true);
    expect(stufeFuer({ ablauf: "DL.lohn.freigabe" }, { ...q, ablauf: { "DL.lohn.freigabe": 3 } })).toMatchObject({ stufe: 3, deckelQuelle: "keiner", wirksam: 3 });
  });
  it("une suite de paie part comme les autres (pas de « paie »)", async () => {
    karte(AN); registrieren();
    const [von] = Object.entries(FOLGEN_ROH).find(([, l]) => l.some((f) => f[2] === 1 && LOHN_GESTEN.some((g) => g.ablauf === f[0] && g.schritt === f[1])));
    const porten = { anlegen: async () => ({ id: "x", status: "vorschlag" }) };
    const r = await ereignisMelden({ art: "ablauf_ende", ref: "r2", ablauf: von }, porten, async () => null);
    const paie = folgenVon(von).filter((f) => f.paie).map((f) => f.nach);
    const ihre = r.folgen.filter((x) => paie.includes(x.folge));
    expect(ihre.length).toBeGreaterThan(0);
    for (const f of ihre) expect(f.tun).not.toBe("paie");
  });
});

describe("LOT 54 · ⑤ la paie n'entre dans aucun morceau commun", () => {
  it("paie.js et paieReprise.js : aucun import statique d'un module de la paie", () => {
    for (const f of ["src/lib/vernetzung/wirkung/paie.js", "src/lib/vernetzung/wirkung/paieReprise.js"]) {
      const t = fs.readFileSync(path.join(process.cwd(), f), "utf8");
      const statisch = [...t.matchAll(/^import[^;]*from\s+"([^"]+)"/gm)].map((m) => m[1]);
      expect(statisch.filter((p) => /lohn|abzug|kraftstoff|antraege|abschluss/i.test(p) && !/\.\/paieReprise\.js$/.test(p)), f).toEqual([]);
    }
    expect(gestenAlle().length).toBe(0);
  });
});
