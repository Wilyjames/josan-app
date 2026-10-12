// ============================================================
//  LAUF 4 · K9 · L'ORDRE DES GESTES D'UN JOUR À L'ÉCRAN (Wortlaut 540, Wortlaut 541).
//
//  Le joueur de l'écran lit le même Drehbuch que le banc (liesDrehbuch) et
//  ordonne un jour par `uhr`, puis par `nach`, puis par l'ordre des sources
//  (l'histoire avant les essais), puis par le rang dans le fichier. Ce banc
//  garde cette règle, le refus d'un cycle, la journée de chaque profil d'un
//  bloc, et la retenue d'un geste dont le prédécesseur n'est pas vert.
// ============================================================
import { describe, it, expect } from "vitest";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { ordneTag, tagesplan, fensterTage, agendaNachProfil, vorgaengerOffen } from "../../../scripts/v10/lauf4/ecran/tagesplan.mjs";

const g = (id, uhr, extra = {}) => ({
  id: `2026-11-26|${id}`, tag: "2026-11-26", uhr: `2026-11-26T${uhr}`, quelle: "v3",
  akteur: { profil: "einsatzleiter", konto: "p-rolle-einsatzleiter" }, tor: "x.y",
  erwartet: { ergebnis: "ok" }, deckt: ["tor:x.y"], text: id, ...extra,
});

describe("LAUF 4 · K9 · l'ordre d'un jour", () => {
  it("① par l'heure d'abord, puis par nach à heure égale, puis l'histoire avant les essais", () => {
    const a = g("a", "08:00");
    const b = g("b", "06:00", { quelle: "kontrolle" });
    const c = g("c", "06:00", { quelle: "v3", nach: ["2026-11-26|d"] });
    const d = g("d", "06:00", { quelle: "regression" });
    const e = g("e", "06:00", { quelle: "woche3" });
    const { plan, fehler } = ordneTag([a, b, c, d, e, { ...g("x", "06:00"), tag: "2026-11-27", id: "2026-11-27|x" }], "2026-11-26");
    expect(fehler).toEqual([]);
    expect(plan.map((x) => x.id.split("|")[1])).toEqual(["e", "b", "d", "c", "a"]);
  });

  it("② un cycle dans nach est une faute nommée, jamais un ordre deviné", () => {
    const a = g("a", "06:00", { nach: ["2026-11-26|b"] });
    const b = g("b", "06:00", { nach: ["2026-11-26|a"] });
    const { plan, fehler } = ordneTag([a, b], "2026-11-26");
    expect(plan).toEqual([]);
    expect(fehler.join()).toMatch(/cycle/);
  });

  it("③ un nach vers un autre jour n'ordonne rien ici ; un nach du jour non vert retient le geste", () => {
    const heute = new Set(["2026-11-26|a", "2026-11-26|b"]);
    expect(vorgaengerOffen(g("b", "07:00", { nach: ["2026-11-25|z"] }), new Map(), heute)).toBe(null);
    expect(vorgaengerOffen(g("b", "07:00", { nach: ["2026-11-26|a"] }), new Map([["2026-11-26|a", "PASS"]]), heute)).toBe(null);
    expect(vorgaengerOffen(g("b", "07:00", { nach: ["2026-11-26|a"] }), new Map([["2026-11-26|a", "BLOCKED"]]), heute)).toBe("2026-11-26|a");
    expect(vorgaengerOffen(g("b", "07:00", { nach: ["2026-11-26|a"] }), new Map(), heute)).toBe("2026-11-26|a");
  });

  it("④ la fenêtre a 21 jours ; la journée de chaque profil se lit d'un bloc", () => {
    const t = fensterTage();
    expect(t).toHaveLength(21);
    expect([t[0], t[5], t[20]]).toEqual(["2026-11-26", "2026-12-01", "2026-12-16"]);
    const m = agendaNachProfil([g("a", "06:00"), g("b", "07:00", { akteur: { profil: "lohn", konto: "p-rolle-lohn" } }), g("c", "08:00")]);
    expect([...m.keys()]).toEqual(["einsatzleiter", "lohn"]);
    expect(m.get("einsatzleiter").map((x) => x.id)).toEqual(["2026-11-26|a", "2026-11-26|c"]);
  });

  it("⑤ un Drehbuch faux ne se joue pas : les fautes du schéma remontent avec celles de l'ordre", () => {
    const dir = mkdtempSync(join(tmpdir(), "lauf4-k9-"));
    try {
      writeFileSync(join(dir, "2026-11-26.v3.json"), JSON.stringify({ tag: "2026-11-26", quelle: "v3", gesten: [g("a", "06:00"), g("b", "05:00")] }));
      writeFileSync(join(dir, "2026-11-26.kontrolle.json"), JSON.stringify({ tag: "2026-11-26", quelle: "kontrolle", gesten: [g("k", "05:00", { quelle: "kontrolle" })] }));
      let r = tagesplan("2026-11-26", dir);
      expect(r.fehler).toEqual([]);
      expect(r.plan.map((x) => x.id.split("|")[1])).toEqual(["b", "k", "a"]);
      writeFileSync(join(dir, "2026-11-26.stoerung.json"), JSON.stringify({ tag: "2026-11-26", quelle: "stoerung", gesten: [{ ...g("s", "06:00", { quelle: "stoerung" }), erwartet: { ergebnis: "refus" } }] }));
      r = tagesplan("2026-11-26", dir);
      expect(r.fehler.join()).toMatch(/motif/);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
});
