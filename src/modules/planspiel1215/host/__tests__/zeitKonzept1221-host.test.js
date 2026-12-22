// ============================================================
//  PLANSPIEL · KONZEPT P4 — host/zeitKonzept1221.js, branchements (spaet.js, ville). INVENTÉ.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { zeitKonzeptAnlegen, stundenAus, lesungenAus, naechsteStand, ZEIT_KONZEPT_SCHALTER } from "../zeitKonzept1221.js";

describe("hôte P4", () => {
  it("clé AUS : rien n'est posé ni recouvert", () => {
    const get = () => "p1";
    const app = { a: 1 }; Object.defineProperty(app, "engagement", { enumerable: false, configurable: true, get });
    zeitKonzeptAnlegen(app, { an: () => false });
    expect("zeitKonzept" in app).toBe(false); expect(Object.getOwnPropertyDescriptor(app, "engagement").get).toBe(get);
    expect(Object.keys(app)).toEqual(["a"]);
  });
  it("clé AN : non énumérable ; « Jetzt » rend l'accesseur de P1 tel quel", () => {
    const app = { a: 1, _q: {}, _heute: "2026-12-16" }; Object.defineProperty(app, "engagement", { enumerable: false, configurable: true, get: () => "p1" });
    zeitKonzeptAnlegen(app, { an: () => true });
    expect(Object.keys(app)).toEqual(["a", "_q", "_heute"]);
    expect(app.engagement).toBe("p1");
    app.zeit = { jetzt: true };
    expect(app.engagement).toBe("p1");
    expect(app.zeitKonzept.bezug.text).toBe("Jetzt · Stand 16.12.2026");
    expect(app.zeitKonzept.quellen.gesamt.text).toBe("Nicht aktuell: Wochenplan, Durchführung");
  });
  it("hors « Jetzt » sans Leitstand lu : les Einsatzzusagen disent « nicht gelesen » (null), jamais la semaine d'aujourd'hui", () => {
    const app = { _q: {}, _heute: "2026-12-16", zeit: { jetzt: false, wert: "w:-2", art: "vergangenheit", montag: "2026-11-30", text: "KW 49" } };
    Object.defineProperty(app, "engagement", { enumerable: false, configurable: true, get: () => ({ engagements: ["heute"] }) });
    zeitKonzeptAnlegen(app, { an: () => true });
    expect(app.engagement).toBe(null);
    expect(app.zeitKonzept.bezug.nurLesen).toBe(true);
  });
  it("les lectures DÉJÀ faites : historique en heures, sources, semaine suivante", () => {
    expect(stundenAus({})).toBe(null);
    expect(stundenAus({ leitstand: { historie: { zeilen: [{ montag: "2026-12-07T00:00:00", glied: 4, stunden: 0 }, { montag: "2026-12-07", glied: 5, stunden: null }] } } })).toEqual({ "2026-12-07": { 4: 0, 5: null } });
    expect(lesungenAus({}, "2026-12-16").map((l) => l.gelesen)).toEqual([false, false, false, false, false, false]);
    expect(naechsteStand({ leitstand: { weeks: [] } }, "2026-12-14")).toEqual({ stand: "nicht_veroeffentlicht", montag: "2026-12-21" });
    expect(naechsteStand({}, "2026-12-14")).toEqual({ stand: null, montag: null });
  });
  it("aucune écriture ; branché dans spaet.js par alias (lignes épinglées intactes) ; la ville générée porte P4", () => {
    expect(ZEIT_KONZEPT_SCHALTER).toBe("planspiel:konzept_zeit_1221");
    for (const f of ["../zeitKonzept1221.js", "../../lesen/zeit1221.js"]) expect(fs.readFileSync(new URL(f, import.meta.url), "utf8")).not.toMatch(/supabase|\.rpc\(|\binsert\b|\bupsert\b|\bupdate\(/);
    const sp = fs.readFileSync(new URL("../spaet.js", import.meta.url), "utf8");
    expect(sp).toMatch(/const entscheidungAnlegen = \(app\) => zeitKonzeptAnlegen\(lernenAnlegen\(entscheidung0\(app\)\)\)/);
    expect(sp).toMatch(/datenLaden0\(engagementAnlegen\(flussAnlegen\(app\)\), \.\.\.r\)/);
    expect(sp.trimEnd().split("\n")).toHaveLength(7);
    const gen = fs.readFileSync(new URL("../planspiel.gen.js", import.meta.url), "utf8");
    expect(gen).toMatch(/KONZEPT P4 \(clé planspiel:konzept_zeit_1221\)/);
    const ville = fs.readFileSync(new URL("../../../../../docs/planspiel-1215/plan/p9-zeit.js", import.meta.url), "utf8");
    expect(ville).not.toMatch(/<select/); expect(ville.replace(/\b1px\b/g, "")).not.toMatch(/\dpx/);
  });
});
