// A2-TERRAIN · lot 24 (23.12.2026) — Verbandbuch : la décision BG d'abord, avec son échéance, sans détail de santé. Personnes inventées.
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { zaehlen } from "../../gemeinsam/info/info.js";
import { unfallLage, unfallLageAn, UNFALL_LAGE_SCHALTER } from "../unfallLage.js";
const u = (id, tag, x = {}) => ({ id, ma_name: `Person ${id}`, baustelle: "Musterstadt Gbf", unfall_am: `${tag}T09:00:00Z`, hergang: "GEHEIM Leiter", koerperteil: "GEHEIM Knie", arbeitsunfaehig: false, ...x }), AU = { arbeitsunfaehig: true };
describe("Verbandbuch : was jetzt zählt", () => {
  afterEach(() => _readFromFuerBank({}));
  it("ausgeliefert AUS", () => { _readFromFuerBank({}); expect(unfallLageAn()).toBe(false); _readFromFuerBank({ [UNFALL_LAGE_SCHALTER]: "an" }); expect(unfallLageAn()).toBe(true); });
  it("jeder Unfall steht in höchstens einer Zeile ; die nächste Frist zuerst ; kein Wort zur Gesundheit", () => {
    const l = unfallLage([u("1", "2026-12-22", AU), u("2", "2026-12-21", AU), u("3", "2026-12-20"), u("4", "2026-12-01", { bearbeitet_am: "2026-12-02T08:00:00Z" }), u("5", "2026-12-01", { archiviert_am: "2026-12-03" })], "2026-12-23");
    expect(l.punkte.map((p) => [p.id, p.anzahl, p.eintraege.map((e) => e.id)])).toEqual([["bg", 2, ["2", "1"]], ["offen", 1, ["3"]]]);
    expect(l.satz).toBe("1 von 4 gemeldeten Arbeitsunfällen sind fertig bearbeitet, bei 3 fehlt noch etwas.");
    expect(l.punkte[0]).toMatchObject({ gruppe: "woche", bis: "24.12.2026" }); expect(zaehlen(l.punkte[0])).toBe(7); expect(JSON.stringify(l)).not.toContain("GEHEIM");
  });
  it("Frist vorbei : gesagt, nicht « bis »", () => { const [p] = unfallLage([u("1", "2026-12-10", AU)], "2026-12-23").punkte; expect([p.gruppe, p.bis, p.folge]).toEqual(["heute", "überfällig seit 13.12.2026", "Die gesetzliche Frist von drei Tagen ist vorbei"]);
    expect(unfallLage([u("1", "2026-12-10", AU), u("2", "2026-12-22", AU)], "2026-12-23").punkte[0].folge).toBe("Bei 1 von 2 ist die gesetzliche Frist von drei Tagen vorbei"); });
  it("nicht gelesen ist nicht « keiner »", () => { expect(unfallLage(null, "2026-12-23")).toBe(null); expect(unfallLage([], "2026-12-23")).toEqual({ punkte: [], satz: "Noch kein Arbeitsunfall ist gemeldet." }); });
});
