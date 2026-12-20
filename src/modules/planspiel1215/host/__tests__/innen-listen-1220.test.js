// PS-C6 lot B · 20.12.2026 — banc de fix:planspiel_innen_listen_quellen_1220 (listes à plat de l'intérieur Mitarbeiter).
//  ① AUS : le MÊME objet, aucune lecture appelée ; ② AN : seulement unterkunft et fahrgemeinschaft, liste blanche (ni nom, ni lieu, ni
//  prix, ni itinéraire), sans droit rien n'est lu, une lecture qui échoue ne pose pas la source ; ③ aucune écriture n'est appelée ;
//  ④ bout en bout : le lecteur de l'intérieur Mitarbeiter rend les listes (« Du » seul pour un Mitarbeiter, jamais un motif d'absence).
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { innenListenQuellen, unterkunftFlach, fahrgemeinschaftFlach, LISTEN_QUELLEN_SCHALTER, LISTEN_PLAN } from "../innenListen1220.js";
import { innenLesen } from "../innen.js";
import { lesenInnenMitarbeiter } from "../../lesen/innen/mitarbeiter.js";

const AN = (k) => k === LISTEN_QUELLEN_SCHALTER ? true : false;
const UK = [{ id: "u1", ort: "Pension Adler in Kassel", preis: 99, belegungen: [
  { id: "b1", maId: "m1", name: "Anna Muster", von: "2026-12-13", bis: "2026-12-19", bett: "3", grund: "Krankheit", preis: 500 },
  { id: "b2", maId: null, name: "Nur Name", von: "2026-12-13", bis: "2026-12-19" },
  { id: "b3", maId: "m1", name: "Anna Muster", von: "2026-12-13", bis: "2026-12-19" },
  { id: "b4", maId: "m2", von: "2026-12-15", bis: "" }] }];
const FG = [{ id: "f1", datum: "2026-12-14", baustelle: "BS Nord", abfahrtOrt: "Kassel Hbf", fahrzeugId: "v1", fahrerId: "m1", fahrerName: "Anna Muster", mitfahrer: [{ maId: "m2", name: "Bert" }, { maId: null, name: "Nur Name" }] },
  { id: "f2", datum: "2026-12-16", fahrerId: "m2", mitfahrer: [{ maId: "m1" }] }];

describe("listes à plat — fonctions pures", () => {
  it("unterkunft : maId + période seulement, doublon et personne sans id écartés", () => {
    expect(unterkunftFlach(UK)).toEqual([{ ma: "m1", von: "2026-12-13", bis: "2026-12-19" }, { ma: "m2", von: "2026-12-15", bis: null }]);
    expect(unterkunftFlach(null)).toBeNull();
    expect(unterkunftFlach([])).toEqual([]);
    const s = JSON.stringify(unterkunftFlach(UK));
    for (const p of ["Kassel", "Pension", "99", "500", "Anna", "Krankheit", "bett", "Nur Name"]) expect(s, p).not.toContain(p);
  });
  it("fahrgemeinschaft : ma + datum + rolle seulement", () => {
    expect(fahrgemeinschaftFlach(FG)).toEqual([
      { ma: "m1", datum: "2026-12-14", rolle: "fahrer" }, { ma: "m1", datum: "2026-12-16", rolle: "mitfahrer" },
      { ma: "m2", datum: "2026-12-14", rolle: "mitfahrer" }, { ma: "m2", datum: "2026-12-16", rolle: "fahrer" }]);
    expect(fahrgemeinschaftFlach("kaputt")).toBeNull();
    const s = JSON.stringify(fahrgemeinschaftFlach(FG));
    for (const p of ["Kassel", "BS Nord", "v1", "Anna", "Bert", "Nur Name"]) expect(s, p).not.toContain(p);
  });
});

describe("innenListenQuellen", () => {
  const plan = (log, uk = UK, fg = FG) => ({ mitarbeiter: {
    unterkunft: { ansichten: ["unterkunft"], lesen: async () => { log.push("uk"); if (uk instanceof Error) throw uk; return uk; }, flach: unterkunftFlach },
    fahrgemeinschaft: { ansichten: ["fahrgemeinschaft"], lesen: async () => { log.push("fg"); return fg; }, flach: fahrgemeinschaftFlach } } });
  const basis = { weeks: [], mitarbeiter: [{ id: "m1", name: "Anna Muster" }] };

  it("① AUS (absente, « aus », « ein », illisible) : le MÊME objet, aucune lecture", async () => {
    for (const an of [() => false, () => "aus", () => "ein", () => { throw new Error("karte"); }]) {
      const log = [];
      expect(await innenListenQuellen("mitarbeiter", basis, { rechte: ["unterkunft", "fahrgemeinschaft"], an, plan: plan(log) })).toBe(basis);
      expect(log).toEqual([]);
    }
  });
  it("AN : un autre domaine → le même objet ; sans droit → le même objet, rien n'est lu", async () => {
    const log = [];
    expect(await innenListenQuellen("baustelle", basis, { rechte: ["unterkunft"], an: AN, plan: plan(log) })).toBe(basis);
    expect(await innenListenQuellen("mitarbeiter", basis, { rechte: ["plan"], an: AN, plan: plan(log) })).toBe(basis);
    expect(await innenListenQuellen("mitarbeiter", basis, { rechte: null, an: AN, plan: plan(log) })).toBe(basis);
    expect(log).toEqual([]);
  });
  it("AN + droit : les deux listes sont posées avec l'heure de lecture ; le droit d'une seule n'en lit qu'une", async () => {
    const log = [];
    const r = await innenListenQuellen("mitarbeiter", basis, { rechte: ["unterkunft", "fahrgemeinschaft"], an: AN, jetzt: () => "2026-12-20T02:00:00.000Z", plan: plan(log) });
    expect(r).not.toBe(basis);
    expect(r.unterkunft).toHaveLength(2); expect(r.fahrgemeinschaft).toHaveLength(4);
    expect(r.quellenAm).toEqual({ unterkunft: "2026-12-20T02:00:00.000Z", fahrgemeinschaft: "2026-12-20T02:00:00.000Z" });
    expect(r.mitarbeiter).toBe(basis.mitarbeiter);
    const l2 = [];
    const r2 = await innenListenQuellen("mitarbeiter", basis, { rechte: ["fahrgemeinschaft"], an: AN, plan: plan(l2) });
    expect(l2).toEqual(["fg"]); expect("unterkunft" in r2).toBe(false);
  });
  it("une lecture qui échoue (ou rend une erreur) ne pose PAS la source : « nicht gelesen », jamais 0", async () => {
    const log = [];
    const r = await innenListenQuellen("mitarbeiter", basis, { rechte: ["unterkunft", "fahrgemeinschaft"], an: AN, plan: plan(log, new Error("netz"), { fehler: "x" }) });
    expect("unterkunft" in r).toBe(false); expect("fahrgemeinschaft" in r).toBe(false);
    expect(r.quellenAm).toEqual({});
  });
  it("une table vide en prod : liste lue et vide (0 réel), pas « nicht gelesen »", async () => {
    const r = await innenListenQuellen("mitarbeiter", basis, { rechte: ["unterkunft", "fahrgemeinschaft"], an: AN, plan: plan([], [], []) });
    expect(r.unterkunft).toEqual([]); expect(r.fahrgemeinschaft).toEqual([]);
  });
});

describe("bout en bout : le lecteur Mitarbeiter", () => {
  it("bureau : les deux listes de la KW 51 pour m1 ; MA (selbst) : « Du » seul, rien d'un autre ; pas de lieu ni de motif", async () => {
    const plan = LISTEN_PLAN;
    const lesen = { unterkunft: async () => UK, fahrgemeinschaft: async () => FG };
    const eigen = { mitarbeiter: Object.fromEntries(Object.entries(plan.mitarbeiter).map(([n, p]) => [n, { ...p, lesen: lesen[n] }])) };
    const q = await innenListenQuellen("mitarbeiter", { mitarbeiter: [{ id: "m1", name: "Anna Muster" }, { id: "m2", name: "Bert Beispiel" }], schichten: [] }, { rechte: ["unterkunft", "fahrgemeinschaft"], an: AN, plan: eigen });
    const bur = lesenInnenMitarbeiter(q, { profil: "chefin", heute: "2026-12-16", ma: "m1" });
    const o = bur.objekte[0];
    expect(o.unterkunft).toEqual([{ von: "2026-12-13", bis: "2026-12-19", belegt: true }]);
    expect(o.fahrgemeinschaft).toEqual([{ datum: "2026-12-14", rolle: "fahrer" }, { datum: "2026-12-16", rolle: "mitfahrer" }]);
    expect(bur.nichtGelesen.map((x) => x.id)).not.toContain("unterkunft");
    expect(bur.nichtGelesen.map((x) => x.id)).not.toContain("fahrgemeinschaft");
    const ma = lesenInnenMitarbeiter(q, { profil: "mitarbeiter", heute: "2026-12-16", selbst: "m1" });
    const s = JSON.stringify(ma);
    expect(ma.objekte).toHaveLength(1);
    for (const p of ["Bert", "m2", "Kassel", "Pension", "Krankheit", "Adler", "99", "500"]) expect(s, p).not.toContain(p);
    // sans le lot : les listes disent « nicht gelesen »
    const ohne = lesenInnenMitarbeiter({ mitarbeiter: [{ id: "m1", name: "Anna Muster" }] }, { profil: "chefin", heute: "2026-12-16", ma: "m1" });
    expect(ohne.objekte[0].unterkunft).toBe("nicht gelesen");
    expect(ohne.objekte[0].fahrgemeinschaft).toBe("nicht gelesen");
  });
});

describe("③ aucune écriture", () => {
  const src = fs.readFileSync(path.resolve(__dirname, "../innenListen1220.js"), "utf8");
  it("seulement .liste() des deux dépôts ; aucune écriture, aucun fetch, aucune paie, aucun id technique en texte", () => {
    expect([...src.matchAll(/\.(unterkunftRepository|fahrgemeinschaftRepository)\.(\w+)\(/g)].map((m) => `${m[1]}.${m[2]}`).sort()).toEqual(["fahrgemeinschaftRepository.liste", "unterkunftRepository.liste"]);
    expect(src).not.toMatch(/\b(insert|update|upsert|delete|rpc|fetch|sSet|anlegen|aendern|loeschen|belegen|einsteigen|speichern)\s*\(/);
    expect(src).not.toMatch(new RegExp(["loh" + "n", "gehalt", "betrag", "preis"].join("|"), "i"));
    expect(Object.keys(LISTEN_PLAN.mitarbeiter)).toEqual(["unterkunft", "fahrgemeinschaft"]);
  });
  it("règles d'interface : pas de <select>, pas de px, pas de lookbehind", () => {
    expect(src).not.toMatch(/<select/i);
    expect(src).not.toMatch(/\(\?<[=!]/);
    expect([...src.matchAll(/(\d*\.?\d+)px/g)].map((m) => m[1]).filter((n) => n !== "1")).toEqual([]);
  });
});

describe("② innenLesen : clé des listes AUS = le modèle d'avant", () => {
  it("avec la clé AUS, innenLesen rend ce que le lecteur rend sur les mêmes sources (aucune liste ajoutée, aucune lecture)", async () => {
    const q = { mitarbeiter: [{ id: "m1", name: "Anna Muster" }], schichten: [] };
    const ein = (k) => k === "planspiel:innen_ansicht_1218" || k === "planspiel:innen_mitarbeiter_1218";   // le moteur et l'intérieur AN, la clé des listes AUS
    const r = await innenLesen({ domaene: "mitarbeiter", ziel: "m1" }, { profil: "chefin", heute: "2026-12-16", quellen: q, an: ein, jeLaden: async (d, b) => b });
    expect(r.art).toBe("innen");
    const direkt = lesenInnenMitarbeiter(q, { profil: "chefin", heute: "2026-12-16", ma: "m1" });
    expect(JSON.stringify(r.modell.objekte)).toBe(JSON.stringify(direkt.objekte));
    expect(r.modell.objekte[0].unterkunft).toBe("nicht gelesen");
    expect(r.modell.objekte[0].fahrgemeinschaft).toBe("nicht gelesen");
  });
});
