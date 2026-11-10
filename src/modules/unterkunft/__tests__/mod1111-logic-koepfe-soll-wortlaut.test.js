// MOD-UNTERKUNFT-1111 — audit de logic.js. Bancs de COMPORTEMENT.
import { describe, it, expect } from "vitest";
import * as L from "../logic.js";

const TAG = "2026-11-11";

describe("① qui dort dans la maison compte, aussi à côté d'une Zuordnung qui ne le compte pas", () => {
  const u = { id: "o", name: "Haus O", plaetze: 8, kostenMonat: 800, vertragsBeginn: "2026-01-01",
    belegungen: [1, 2, 3].map((i) => ({ maId: "m" + i, name: "N" + i, von: "2026-11-01" })) };
  const z = [{ id: 1, unterkunftId: "o", baustelle: "B", von: "2026-11-01", bis: "", geplant: 1, tatsaechlich: 0 }];
  it("koepfeAm dit 3, comme la carte (kapazitaetsBilanz)", () => {
    expect(L.kapazitaetsBilanz(u, z, TAG).tatsaechlich).toBe(3);
    expect(L.koepfeAm(u, TAG, z)).toBe(3);
    expect(L.belegtIstGeplant(u, TAG, z)).toBe(false);
  });
  it("le repérage écrit 3/8 belegt et 266,67 € je Kopf — plus « 1/8 geplant, 800 € je Kopf »", () => {
    const t = L.verschwendung([u], { datum: TAG, zuordnungen: z }).map((f) => f.text).join(" | ");
    expect(t).toContain("3/8 belegt");
    expect(t).toContain("266,67");
    expect(t).not.toContain("geplant");
  });
  it("une Zuordnung à 0/0 n'efface pas trois dormeurs : ni « leer », ni « nutzlos »", () => {
    const z0 = [{ ...z[0], geplant: 0 }];
    expect(L.koepfeAm(u, TAG, z0)).toBe(3);
    const typen = L.verschwendung([u], { datum: TAG, zuordnungen: z0 }).map((f) => f.typ);
    expect(typen).not.toContain("leer");
    expect(typen).not.toContain("nutzlos");
  });
  it("la réservation seule reste « geplant »", () => {
    const leer = { ...u, belegungen: [] };
    expect(L.koepfeAm(leer, TAG, z)).toBe(1);
    expect(L.belegtIstGeplant(leer, TAG, z)).toBe(true);
  });
});

describe("② la copie identique ne compte nulle part — et l'originale terminée ne cache pas la vivante", () => {
  it("originale beendet + copie vivante 3/3 : 3 têtes, 1 place libre", () => {
    const zX = [{ id: 1, unterkunftId: "x", baustelle: "B", von: "2026-11-01", bis: "2026-11-15", geplant: 5, tatsaechlich: 0, beendet: true },
      { id: 2, unterkunftId: "x", baustelle: "B", von: "2026-11-01", bis: "2026-11-15", geplant: 3, tatsaechlich: 3 }];
    const uX = { id: "x", name: "X", plaetze: 4, kostenMonat: 450, vertragsBeginn: "2026-01-01" };
    expect(L.koepfeAm(uX, TAG, zX)).toBe(3);
    const b = L.kapazitaetsBilanz(uX, zX, TAG);
    expect([b.geplant, b.tatsaechlich, b.frei]).toEqual([3, 3, 1]);
  });
  it("deux Zuordnungen identiques de 5 pour 5 personnes : gedeckt 5, rien « zu viel »", () => {
    const zR = [1, 2].map((id) => ({ id, unterkunftId: "r", baustelle: "B", von: "2026-11-01", bis: "2026-11-15", geplant: 5 }));
    const r = L.bedarfJeBaustelle({ baustelle: "B", von: "2026-11-01", bis: "2026-11-15",
      eintraege: [1, 2, 3, 4, 5].map((i) => ({ name: "P" + i })), zuordnungen: zR, unterkuenfte: [{ id: "r", plaetze: 4 }] });
    expect(r.gedeckt).toBe(5);
    expect(r.zuviel).toBe(0);
  });
  it("originale 2/2 + copie 5/0 : 2 personnes sur place ne se disent pas « geplant »", () => {
    const zF = [{ id: 1, unterkunftId: "f", baustelle: "B", von: "2026-11-01", bis: "2026-11-30", geplant: 2, tatsaechlich: 2 },
      { id: 2, unterkunftId: "f", baustelle: "B", von: "2026-11-01", bis: "2026-11-30", geplant: 5, tatsaechlich: 0 }];
    expect(L.koepfeAm({ id: "f", plaetze: 8 }, TAG, zF)).toBe(2);
    expect(L.belegtIstGeplant({ id: "f", plaetze: 8 }, TAG, zF)).toBe(false);
  });
});

describe("③ gardes et cas limites", () => {
  it("un seuil d'alerte vide retombe sur le standard, comme chez ses sœurs", () => {
    const u = { id: "a", name: "A", plaetze: 4, kostenMonat: 900, vertragsBeginn: "2026-01-01", vertragsEnde: "2026-12-01",
      belegungen: [{ maId: "m1", name: "X", von: "2026-01-01" }, { maId: "m2", name: "Y", von: "2026-01-01" }] };
    for (const w of [null, 0, ""])
      expect(L.verschwendung([u], { datum: TAG, warnTage: w }).map((f) => f.typ)).toContain("vertrag_endet");
    expect(L.verschwendung([u], { datum: TAG, warnTage: 10 }).map((f) => f.typ)).not.toContain("vertrag_endet");
  });
  it("un lit occupé écrit « b3 » n'est pas dit muet", () => {
    expect(L.nachfassLage({ plaetze: 3, belegungen: [{ id: 1, name: "X", bett: "b3", von: "2026-11-01" }] }, TAG).stumm)
      .toEqual(["B1", "B2"]);
  });
  it("un identifiant vide ne trouve le lit de personne", () => {
    const a = [{ id: "d", name: "D", belegungen: [{ maId: "m9", name: "", von: "2026-01-01" }] }];
    const b = [{ id: "d", name: "D", belegungen: [{ maId: null, name: "Max", von: "2026-01-01" }] }];
    for (const leer of ["", "  ", undefined, null]) {
      expect(L.maUnterkunftAm(a, leer, TAG)).toBe(null);
      expect(L.maUnterkunftAm(b, leer, TAG)).toBe(null);
    }
    expect(L.maUnterkunftAm(a, "m9", TAG)).not.toBe(null);
    expect(L.maUnterkunftAm(b, "max", TAG)).not.toBe(null);
  });
});

describe("④ un seul se dit au singulier", () => {
  it("« Vertrag endet in 1 Tag » et « endet heute »", () => {
    const u = (ende) => ({ id: "a", name: "A", plaetze: 2, kostenMonat: 900, vertragsBeginn: "2026-01-01", vertragsEnde: ende,
      belegungen: [{ maId: "m1", name: "X", von: "2026-01-01" }, { maId: "m2", name: "Y", von: "2026-01-01" }] });
    const text = (ende) => L.verschwendung([u(ende)], { datum: TAG }).find((f) => f.typ === "vertrag_endet").text;
    expect(text("2026-11-12")).toBe("A: Vertrag endet in 1 Tag (12.11.2026)");
    expect(text("2026-11-11")).toBe("A: Vertrag endet heute (11.11.2026)");
    expect(text("2026-11-14")).toBe("A: Vertrag endet in 3 Tagen (14.11.2026)");
  });
  it("« für 1 leeren Platz »", () => {
    const u = { id: "a", name: "A", plaetze: 4, kostenMonat: 1000, vertragsBeginn: "2026-01-01",
      belegungen: [1, 2, 3].map((i) => ({ maId: "m" + i, name: "N" + i, von: "2026-01-01" })) };
    const t = L.verschwendung([u], { datum: TAG, warnAuslastung: 0.9 }).map((f) => f.text).join(" | ");
    expect(t).toContain("für 1 leeren Platz");
    expect(t).not.toContain("1 leere Plätze");
  });
});
