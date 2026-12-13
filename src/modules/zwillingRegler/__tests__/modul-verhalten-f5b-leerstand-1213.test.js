// ============================================================
//  Z1 · F5b (13.12.2026) — TABLEAU C l. 120 (pour N4, l. 189) : `leerstaende` de unterkunftZwilling.js.
//  Pur, sans effet de bord ; un id déterministe par objet (maison hachée comme HF4, réservation hachée) ;
//  même entrée → même id ; la même situation le lendemain → même id : le journal ne sonne qu'une fois.
//  Jamais un nom, un montant ni une clé de personne en clair.
// ============================================================
import { describe, it, expect } from "vitest";
import { leerstaende, unterkunftBefund } from "../verhalten/unterkunftZwilling.js";
import { kurzHash } from "../../zwillingZustand/assistenten.js";

const HAUS = (x = {}) => ({ id: "u1", name: "Pension am Bahnhof", baustelle: "Baustelle Nord", plaetze: 3, kostenMonat: 1200, status: "Aktiv",
  belegungen: [
    { id: "b1", maId: "m1", name: "Person A (erfunden)", von: "2026-12-13", bis: "2026-12-26" },
    { id: "b2", maId: "m2", name: "Person B (erfunden)", von: "2026-12-01", bis: "" },
  ], ...x });
const S = (maId, datum) => ({ maId, datum });
const SCHICHTEN = [S("m1", "2026-12-14"), S("m1", "2026-12-15")];
const EINGABE = () => ({ unterkuenfte: [HAUS()], schichten: SCHICHTEN.map((s) => ({ ...s })), heute: "2026-12-13" });

describe("l. 120 · leerstaende : les Leerstände pour le journal (N4 l. 189)", () => {
  it("bett_leer et buchung_ohne_schicht, objet relié par la même référence que HF4 (kurzHash(`unterkunft:<id>`))", () => {
    const l = leerstaende(EINGABE());
    expect(l.map((x) => x.art).sort()).toEqual(["bett_leer", "buchung_ohne_schicht"]);
    for (const x of l) {
      expect(x.objekt_art).toBe("unterkunft");
      expect(x.objekt_ref).toBe(kurzHash("unterkunft:u1"));
      expect(x.id.startsWith(`unterkunft:${x.objekt_ref}:${x.art}:`)).toBe(true);
      expect(x.buchung_ref).toMatch(/^[0-9a-f]{16}$/);
      expect(x.naechte).toBeGreaterThan(0);
    }
    const leer = l.find((x) => x.art === "bett_leer");
    expect(leer.erste).toBe("2026-12-16");   // le 13 : Schicht le 14 → nuit utile ; le 14 : Schicht le 14/15 ; le 15 : Schicht le 15
  });

  it("même entrée → même id ; la même situation le lendemain → mêmes id ; la sonnerie est unique", () => {
    const a = leerstaende(EINGABE()).map((x) => x.id);
    const b = leerstaende(EINGABE()).map((x) => x.id);
    expect(b).toEqual(a);
    const demain = leerstaende({ ...EINGABE(), heute: "2026-12-14" }).map((x) => x.id);
    expect(demain).toEqual(a);
    // un journal minimal qui ne garde qu'une entrée par id : trois passages, deux sonneries en tout (une par constat)
    const journal = new Map();
    let sonneries = 0;
    for (const heute of ["2026-12-13", "2026-12-13", "2026-12-14"]) {
      for (const x of leerstaende({ ...EINGABE(), heute })) { if (!journal.has(x.id)) { journal.set(x.id, x); sonneries++; } }
    }
    expect(sonneries).toBe(2);
    expect(journal.size).toBe(2);
  });

  it("un autre objet ou une autre réservation → un autre id ; l'ordre des entrées ne change rien", () => {
    const a = leerstaende(EINGABE());
    const autre = leerstaende({ ...EINGABE(), unterkuenfte: [HAUS({ id: "u9" })] });
    expect(autre.map((x) => x.id)).not.toEqual(a.map((x) => x.id));
    const umgekehrt = leerstaende({ ...EINGABE(), unterkuenfte: [HAUS({ belegungen: [...HAUS().belegungen].reverse() })], schichten: [...SCHICHTEN].reverse() });
    expect(umgekehrt).toEqual(a);
  });

  it("sans effet de bord : l'entrée n'est pas modifiée ; ni nom, ni montant, ni clé de personne en clair", () => {
    const e = EINGABE();
    const vorher = JSON.stringify(e);
    const l = leerstaende(e);
    expect(JSON.stringify(e)).toBe(vorher);
    const t = JSON.stringify(l);
    for (const verboten of ["Person A", "Person B", "erfunden", "Pension", "Baustelle", "1200", "m1", "m2", "b1", "b2", "kosten", "€"]) expect(t).not.toContain(verboten);
  });

  it("rien à signaler : maison gratuite, lit utilisé, date absente → [] ; la surréservation n'est pas un Leerstand", () => {
    expect(leerstaende({ ...EINGABE(), unterkuenfte: [HAUS({ kostenMonat: 0 })] })).toEqual([]);
    expect(leerstaende({ ...EINGABE(), heute: "" })).toEqual([]);
    expect(leerstaende({})).toEqual([]);
    const voll = HAUS({ plaetze: 1, belegungen: [
      { id: "b1", maId: "m1", name: "Person A (erfunden)", von: "2026-12-13", bis: "2026-12-14" },
      { id: "b3", maId: "m3", name: "Person C (erfunden)", von: "2026-12-13", bis: "2026-12-14" },
    ] });
    const sch = [S("m1", "2026-12-13"), S("m1", "2026-12-14"), S("m3", "2026-12-13"), S("m3", "2026-12-14")];
    expect(unterkunftBefund({ unterkuenfte: [voll], schichten: sch, heute: "2026-12-13" }).zahlen[2].n).toBe(1);
    expect(leerstaende({ unterkuenfte: [voll], schichten: sch, heute: "2026-12-13" })).toEqual([]);
  });

  it("le panneau compte les mêmes constats (une seule boucle) : nuits payées vides = somme des nuits des Leerstände", () => {
    const e = EINGABE();
    const b = unterkunftBefund(e);
    const summe = leerstaende(e).reduce((n, x) => n + x.naechte, 0);
    expect(b.zahlen[0].n).toBe(summe);
  });
});
