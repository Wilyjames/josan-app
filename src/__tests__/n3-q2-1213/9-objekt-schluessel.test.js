// ============================================================
//  Z1 · N3 (13.12) — ligne 339, part (2) : les assistants portent la MÊME référence que le lien t7 (gesteObjekt).
//  Clé n3:q2_reste_1213. Données inventées.
//   ① Besetzungsabgleich (projektierungKonstate) : AN → la Schicht du fait = la Schicht d'un geste « planung »
//   ② Ausfall (ausfaelleAusAbgleich) : AN → idem ; deux postes de la même Schicht restent UN fait
//   ③ véhicule : le fait TÜV du Kompass (objektFuerFakt) et la Panne (stoerungMelden) = le geste « fuhrpark »
//   ④ projet : le Neuer Auftrag (projektEreignis) = le geste « projekte »
//   ⑤ AUS : chaque référence d'hier, à l'octet ; une forme douteuse garde la clé d'hier
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { karte, aus, AN, HEX16, vi } from "./_8-emit-welt.js";
import { kurzHash, projektierungKonstate } from "../../modules/zwillingZustand/assistenten.js";
import { ausfaelleAusAbgleich } from "../../modules/zwillingZustand/ausfall.js";
import { objektFuerFakt } from "../../modules/zwillingRegler/conceptReste/objekte.js";
import { stoerungMelden } from "../../modules/zwillingRegler/conceptReste/reglerReste.js";
import { projektEreignis } from "../../modules/zwillingZustand/n3Emittenten1213.js";
import { gesteZuObjekt } from "../../modules/zwillingRegler/q5t7/gesteObjekt.js";
import * as OS from "../../modules/zwillingZustand/objektSchluessel1213.js";

const WT = "14.12-20.12.26";
const WEEK = { tag: WT, monday: "2026-12-14T00:00:00.000Z", blocks: [] };
const geste = (domaene, ref, aktion = "zuweisen") => gesteZuObjekt({ domaene, ref, aktion, ts: "2026-12-13T08:00:00Z" });
const zeile = (schluessel) => ({ schichten: [{ schluessel, stand: "abweichung", datum: "2026-12-16", tageBis: 3, uhrzeit: "06:00-14:00", baustelle: "Strecke Erfunden",
  rollen: [{ rolle: "sakra", fehlt: 1 }] }] });
const TUEV = { id: "fahrzeug_tuev_laeuft_ab:fz-erfunden-7", regel: "fahrzeug_tuev_laeuft_ab", objekte: ["KA-XY 123 (erfunden)"] };

afterEach(() => aus());

describe("① Besetzungsabgleich", () => {
  it("AN : la référence = celle du geste planung { weekTag, bi, d }", () => {
    karte(AN);
    const [f] = projektierungKonstate(zeile(`${WT}|1|2`));
    expect(f.objekt_ref).toMatch(HEX16);
    expect(f.objekt_ref).toBe(geste("planung", { weekTag: WT, bi: 1, d: 2 }).objekt_ref);
    expect(f.objekt_ref).toBe(geste("durchfuehrung", { tag: WT, bi: 1, d: 2 }).objekt_ref);
    expect(f.id).toBe(`schicht:${f.objekt_ref}`);
  });
  it("AUS : la référence d'hier, à l'octet", () => {
    aus();
    const [f] = projektierungKonstate(zeile(`${WT}|1|2`));
    expect(f.objekt_ref).toBe(kurzHash(`${WT}|1|2`));
  });
});

describe("② Ausfall", () => {
  const FAELLE = [{ day: 2, schichtKey: "b1:t2:p0" }, { day: 2, schichtKey: "b1:t2:p1" }, { day: 4, schichtKey: "b0:t4:p0" }];
  it("AN : chaque Schicht = la Schicht du geste ; deux postes d'une Schicht = un fait", () => {
    karte(AN);
    const a = ausfaelleAusAbgleich(WEEK, FAELLE);
    expect(a.length).toBe(2);
    expect(a[0].schichtRef).toBe(geste("planung", { weekTag: WT, bi: 1, d: 2 }).objekt_ref);
    expect(a[1].schichtRef).toBe(geste("planung", { weekTag: WT, bi: 0, d: 4 }).objekt_ref);
    expect(a.map((x) => x.tag)).toEqual(["2026-12-16", "2026-12-18"]);
  });
  it("AUS : la référence d'hier (un fait par poste, comme hier)", () => {
    aus();
    const a = ausfaelleAusAbgleich(WEEK, FAELLE);
    expect(a.map((x) => x.schichtRef)).toEqual([kurzHash(`${WT}|2|b1:t2:p0`), kurzHash(`${WT}|2|b1:t2:p1`), kurzHash(`${WT}|4|b0:t4:p0`)]);
  });
  it("AN : une clé de forme inconnue garde la référence d'hier", () => {
    karte(AN);
    expect(ausfaelleAusAbgleich(WEEK, [{ day: 1, schichtKey: "b0:s0" }])[0].schichtRef).toBe(kurzHash(`${WT}|1|b0:s0`));
  });
});

describe("③ véhicule", () => {
  it("AN : le fait TÜV porte la référence du geste fuhrpark (id du véhicule), jamais le Kennzeichen", () => {
    karte(AN);
    const o = objektFuerFakt(TUEV);
    expect(o).toEqual({ objekt_art: "fahrzeug", objekt_ref: geste("fuhrpark", "fz-erfunden-7", "tuev_eingetragen").objekt_ref });
    expect(JSON.stringify(o)).not.toMatch(/KA-XY|erfunden/);
  });
  it("AUS : le fait TÜV garde « fahrzeug:<nom> » d'hier", () => {
    aus();
    expect(objektFuerFakt(TUEV)).toEqual({ objekt_art: "fahrzeug", objekt_ref: kurzHash("fahrzeug:KA-XY 123 (erfunden)") });
  });
  it("AN : la Panne part avec la référence du geste fuhrpark ; AUS : la référence brute d'hier", async () => {
    const melden = vi.fn(async () => ({ id: "x" }));
    karte(AN);
    await stoerungMelden("panne", "fz-erfunden-7", { melden, an: () => true });
    expect(melden.mock.calls[0][0]).toEqual({ art: "panne", objektArt: "fahrzeug", objektRef: geste("fuhrpark", "fz-erfunden-7", "tuev_eingetragen").objekt_ref, titel: "Panne am Fahrzeug" });
    aus();
    await stoerungMelden("panne", "fz-erfunden-7", { melden, an: () => true });
    expect(melden.mock.calls[1][0].objektRef).toBe("fz-erfunden-7");
  });
  it("la Sperrpause (Schicht) n'est pas touchée : sa référence reste celle d'hier, AN comme AUS", async () => {
    const melden = vi.fn(async () => ({ id: "x" }));
    karte(AN);
    await stoerungMelden("sperrpause", "s1-abc", { melden, an: () => true });
    expect(melden.mock.calls[0][0].objektRef).toBe("s1-abc");
  });
});

describe("④ projet", () => {
  it("le Neuer Auftrag porte la référence du geste projekte { projektId }", () => {
    karte(AN);
    expect(projektEreignis({ id: "p-erfunden-3", name: "Projekt Erfunden" }).objektRef).toBe(geste("projekte", { projektId: "p-erfunden-3" }).objekt_ref);
  });
});

describe("⑤ les chaînes canoniques", () => {
  it("formes sûres seulement ; sinon \"\"", () => {
    expect(OS.schichtKette(WT, 0, 6)).toBe(`schicht:${WT}|0|6`);
    expect(OS.schichtKette(WT, 0, 7)).toBe("");
    expect(OS.schichtKette("", 0, 1)).toBe("");
    expect(OS.schichtKette(WT, "x", 1)).toBe("");
    expect(OS.schichtKetteAusSchluessel("a|b|1|2")).toBe("schicht:a|b|1|2");
    expect(OS.schichtKetteAusSchluessel("ohne")).toBe("");
    expect(OS.schichtKetteAusAbgleich(WT, "b2:t3", 3)).toBe(`schicht:${WT}|2|3`);
    expect(OS.schichtKetteAusAbgleich(WT, "b2:t3:p1", 4)).toBe("");
    expect(OS.fahrzeugKette("a:b")).toBe("");
    expect(OS.fahrzeugIdAusFakt({ regel: "fahrzeug_bedarf", id: "fahrzeug_bedarf:s1-x" })).toBe("");
  });
  it("le module ne nomme ni personne, ni absence, ni paie, ni santé (hors commentaires)", async () => {
    const fs = await import("node:fs");
    const code = fs.readFileSync("src/modules/zwillingZustand/objektSchluessel1213.js", "utf8").split("\n").filter((l) => !/^\s*\/\/|^\s*\/\*\*?|^\s*\*/.test(l)).join("\n");
    expect(code).not.toMatch(/person|abwesen|urlaub|krank|lohn|gehalt|zeitbefund|unfall|gesund|diagnos/i);
  });
});
