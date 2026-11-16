// HOTFIX 02.11.2026 (Inhaber : « corrige tous les écarts ») — ZEILE : eine id, ein Eintrag.
// kaskade_journal (Prod : 7 × « baustelle_geloescht:alles ») und baustelle_delete_audit
// (Staging : zwei Löschungen in derselben Millisekunde). Nichts wird entfernt.
import { describe, it, expect } from "vitest";
import { archivEindeutig } from "../lib/kaskade-journal.js";
import { auditIdFrei } from "../lib/baustelleCascade.js";

describe("archivEindeutig (kaskade_journal)", () => {
  const zu = (id, beendetAm) => ({ id, offen: false, beendetAm });
  it("die letzte geschlossene behält die id, die früheren heißen id@beendetAm — keiner fehlt", () => {
    const l = [zu("a", "2026-10-05T12:00:00Z"), zu("b", "2026-10-05T13:00:00Z"), zu("a", "2026-10-06T12:00:00Z")];
    const r = archivEindeutig(l);
    expect(r.map((e) => e.id)).toEqual(["a@2026-10-05T12:00:00Z", "b", "a"]);
    expect(r[0].archivVon).toBe("a");
    expect(r).toHaveLength(3);
  });
  it("öffnet sich die id neu, heißen ALLE geschlossenen dieser id um ; offene nie", () => {
    const l = [zu("a", "2026-10-05T12:00:00Z"), { id: "c", offen: true }];
    expect(archivEindeutig(l, "a").map((e) => e.id)).toEqual(["a@2026-10-05T12:00:00Z", "c"]);
    expect(archivEindeutig(l, "c").map((e) => e.id)).toEqual(["a", "c"]);
  });
  it("ohne Doppelte : derselbe Wert, Eintrag für Eintrag", () => {
    const l = [zu("a", "x"), zu("b", "y")];
    const r = archivEindeutig(l);
    expect(r[0]).toBe(l[0]); expect(r[1]).toBe(l[1]);
  });
  it("Gleichstand der Zeit : #2", () => {
    const l = [zu("a", "t"), zu("a", "t"), zu("a", "t")];
    expect(archivEindeutig(l).map((e) => e.id)).toEqual(["a@t", "a@t#2", "a"]);
  });
});

describe("auditIdFrei (baustelle_delete_audit)", () => {
  it("freie id bleibt, besetzte bekommt -2, -3", () => {
    expect(auditIdFrei([{ id: "bst-audit-1" }], "bst-audit-2")).toBe("bst-audit-2");
    expect(auditIdFrei([{ id: "bst-audit-1" }], "bst-audit-1")).toBe("bst-audit-1-2");
    expect(auditIdFrei([{ id: "bst-audit-1" }, { id: "bst-audit-1-2" }], "bst-audit-1")).toBe("bst-audit-1-3");
    expect(auditIdFrei(null, "x")).toBe("x");
  });
});
