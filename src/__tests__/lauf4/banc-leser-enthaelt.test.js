// ============================================================
//  LAUF 4 · banc · une lecture « { enthaelt } » (05.11.2026).
//  5f2fea02f / 950e11863 : 87 lectures `wochenplan.karte` du Drehbuch
//  (26.11 → 02.12) écrivent la plage horaire `{ "enthaelt": "06:00-18:00" }`.
//  Le banc la comparait en entier (JSON) et la découpait en
//  « [object Object] » : 31 gestes PASS sur 26.11/28.11 devenaient rouges.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { sollLesen, wertTrifft, lesenPruefen, LESER } from "../../../scripts/v10/lauf4/banc/leser.mjs";

const STUB = "test:enthaelt-stub";
afterEach(() => { delete LESER[STUB]; });

describe("banc · leser · enthaelt", () => {
  it("sollLesen distingue le texte du « contient »", () => {
    expect(sollLesen({ enthaelt: "06:00-18:00" })).toEqual({ text: "06:00-18:00", enthaelt: true });
    expect(sollLesen("06:00-18:00")).toEqual({ text: "06:00-18:00", enthaelt: false });
    expect(sollLesen(42)).toEqual({ text: 42, enthaelt: false });
  });

  it("wertTrifft : contient, sans tomber dans l'égalité stricte", () => {
    expect(wertTrifft("06:00-18:00", { enthaelt: "06:00-18:00" })).toBe(true);
    expect(wertTrifft("06:00-12:005fehlt⧉⟳×SA W Oliver Grant", { enthaelt: "06:00-12:00" })).toBe(true);
    expect(wertTrifft("13:00-19:00", { enthaelt: "06:00-18:00" })).toBe(false);
    expect(wertTrifft(null, { enthaelt: "06:00-18:00" })).toBe(false);
    // la forme écrite reste l'égalité (au centime pour l'argent)
    expect(wertTrifft("250,00 €", 250)).toBe(true);
    expect(wertTrifft("06:00-18:00 SA", "06:00-18:00")).toBe(false);
  });

  it("lesenPruefen : { enthaelt } passe quand la valeur lue la contient, rougit sinon", async () => {
    let vu = null;
    LESER[STUB] = async (l) => { vu = l.wert; return { gefunden: true, wert: "06:00-18:00", zustand: { code: "offen", label: "offen" } }; };
    const ok = await lesenPruefen({ profil: "einsatzleiter", schirm: STUB, anker: "wochenplan.karte", wert: { enthaelt: "06:00-18:00" } }, { tag: "2026-11-26" });
    expect(vu).toBe("06:00-18:00"); // le lecteur reçoit le texte, jamais « [object Object] »
    expect(ok.ok).toBe(true);
    expect(ok.soll.wert).toEqual({ enthaelt: "06:00-18:00" }); // la preuve garde le soll écrit
    const rot = await lesenPruefen({ profil: "einsatzleiter", schirm: STUB, anker: "wochenplan.karte", wert: { enthaelt: "13:00-19:00" } }, { tag: "2026-11-26" });
    expect(rot.ok).toBe(false);
    expect(rot.motif).toContain('{"enthaelt":"13:00-19:00"}');
  });

  it("le Drehbuch du 26.11 porte bien la forme que le banc relit", () => {
    const d = JSON.parse(readFileSync(new URL("../../../docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/2026-11-26.v3.json", import.meta.url), "utf8"));
    const karten = d.gesten.flatMap((g) => g.lesen || []).filter((l) => l.anker === "wochenplan.karte" && l.wert && typeof l.wert === "object");
    expect(karten.length).toBeGreaterThan(0);
    for (const l of karten) expect(sollLesen(l.wert).enthaelt).toBe(true);
  });
});
