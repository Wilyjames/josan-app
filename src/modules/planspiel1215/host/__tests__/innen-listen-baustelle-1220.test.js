// PS-C6 lot C · 20.12.2026 — banc de fix:planspiel_innen_listen_baustelle_1220 (Unterkunft d'une Baustelle par la Zuordnung).
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { innenListenBaustelle, unterkunftBaustelleFlach, LISTEN_BAUSTELLE_SCHALTER } from "../innenListenBaustelle1220.js";
import { lesenInnenBaustelle } from "../../lesen/innen/baustelle.js";

const AN = (k) => k === LISTEN_BAUSTELLE_SCHALTER;
const UK = [{ id: "u1", name: "Pension Adler", ort: "Kassel", preis: 99, belegungen: [
  { maId: "m1", name: "Anna Muster", von: "2026-12-13", bis: "2026-12-19", bett: "3" },
  { maId: null, name: "Nur Name", von: "2026-12-13", bis: "2026-12-19" },
  { maId: "m2", von: "2026-12-20", bis: "2026-12-22" }] }];
const ZU = [{ id: "z1", unterkunftId: "u1", baustelle: "BS Nord", von: "2026-12-14", bis: "2026-12-18", geplant: 2, tatsaechlich: 1 },
  { id: "z2", unterkunftId: "u1", baustelle: "Unbekannt", von: "2026-12-14", bis: "2026-12-18" }];
const BS = [{ id: "b1", name: "BS Nord" }];
const lesen = (log, uk = UK, zu = ZU) => ({ unterkuenfte: async () => { log.push("uk"); if (uk instanceof Error) throw uk; return uk; }, zuordnungen: async () => { log.push("zu"); return zu; } });

describe("pur", () => {
  it("intersection belegung × Zuordnung, id + Baustelle + période seulement", () => {
    expect(unterkunftBaustelleFlach(UK, ZU, BS)).toEqual([{ ma: "m1", baustelle: "b1", von: "2026-12-14", bis: "2026-12-18" }]);
    const s = JSON.stringify(unterkunftBaustelleFlach(UK, ZU, BS));
    for (const p of ["Pension", "Kassel", "99", "Anna", "Nur Name", "geplant", "bett"]) expect(s, p).not.toContain(p);
    expect(unterkunftBaustelleFlach(null, ZU, BS)).toBeNull();
    expect(unterkunftBaustelleFlach(UK, ZU, null)).toBeNull();
    expect(unterkunftBaustelleFlach([], [], BS)).toEqual([]);
  });
});
describe("innenListenBaustelle", () => {
  const basis = { baustellen: BS, schichten: [] };
  it("AUS : le MÊME objet, 0 lecture", async () => {
    for (const an of [() => false, () => "aus", () => { throw new Error("x"); }]) {
      const log = [];
      expect(await innenListenBaustelle("baustelle", basis, { rechte: ["unterkunft"], an, lesen: lesen(log) })).toBe(basis);
      expect(log).toEqual([]);
    }
  });
  it("AN : autre domaine / sans droit / sans Baustellen → même objet, rien lu", async () => {
    const log = [];
    expect(await innenListenBaustelle("mitarbeiter", basis, { rechte: ["unterkunft"], an: AN, lesen: lesen(log) })).toBe(basis);
    expect(await innenListenBaustelle("baustelle", basis, { rechte: ["plan"], an: AN, lesen: lesen(log) })).toBe(basis);
    const o = { schichten: [] };
    expect(await innenListenBaustelle("baustelle", o, { rechte: ["unterkunft"], an: AN, lesen: lesen(log) })).toBe(o);
    expect(log).toEqual([]);
  });
  it("AN + droit : la source est posée avec l'heure ; échec d'une lecture → non posée (nicht gelesen)", async () => {
    const r = await innenListenBaustelle("baustelle", basis, { rechte: ["unterkunft"], an: AN, jetzt: () => "T", lesen: lesen([]) });
    expect(r.unterkunft).toHaveLength(1); expect(r.quellenAm).toEqual({ unterkunft: "T" });
    const r2 = await innenListenBaustelle("baustelle", basis, { rechte: ["unterkunft"], an: AN, lesen: lesen([], new Error("netz")) });
    expect(r2).toBe(basis);
    const r3 = await innenListenBaustelle("baustelle", basis, { rechte: ["unterkunft"], an: AN, lesen: lesen([], [], []) });
    expect(r3.unterkunft).toEqual([]);   // table vide : 0 réel
  });
  it("bout en bout : le lecteur Baustelle rend l'Unterkunft (période, « belegt »), sans lieu ; un MA ne voit que lui", async () => {
    const q = await innenListenBaustelle("baustelle", { baustellen: BS, mitarbeiter: [{ id: "m1", name: "Anna Muster" }, { id: "m2", name: "Bert" }],
      schichten: [{ baustelle: "b1", datum: "2026-12-15", von: "07:00", kasten: 1, ma: "m1" }] }, { rechte: ["unterkunft"], an: AN, lesen: lesen([]) });
    const bur = lesenInnenBaustelle(q, { profil: "chefin", heute: "2026-12-16", ziel: "b1" });
    expect(bur.objekte.unterkunft).toEqual([{ anzeige: "Anna Muster", von: "2026-12-14", bis: "2026-12-18", belegt: true }]);
    const ma = JSON.stringify(lesenInnenBaustelle(q, { profil: "mitarbeiter", heute: "2026-12-16", ziel: "b1", selbst: "m1" }));
    for (const p of ["Pension", "Kassel", "Bert", "Anna"]) expect(ma, p).not.toContain(p);
  });
});
describe("aucune écriture", () => {
  const src = fs.readFileSync(path.resolve(__dirname, "../innenListenBaustelle1220.js"), "utf8");
  it("seulement .liste() des deux dépôts", () => {
    expect([...src.matchAll(/return (unterkunft\w*Repository)\.(\w+)\(/g)].map((m) => `${m[1]}.${m[2]}`).sort()).toEqual(["unterkunftRepository.liste", "unterkunftZuordnungRepository.liste"]);
    expect(src).not.toMatch(/\b(insert|update|upsert|delete|rpc|fetch|sSet|anlegen|aendern|loeschen|belegen|beenden|speichern)\s*\(/);
    expect(src).not.toMatch(new RegExp(["loh" + "n", "gehalt", "betrag", "preis"].join("|"), "i"));
    expect(src).not.toMatch(/<select|\(\?<[=!]/);
  });
});
