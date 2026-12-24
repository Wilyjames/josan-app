// JUMEAU-2 · 24.12.2026 — die gesammelte Anforderung durch das ECHTE Repository (Warteschlange, Schreibwache, Verlauf). Erfundene Namen.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { verwaltungRepository as vw } from "../repository.js";
import { notificationsRepository } from "../../notifications/repository.js";

const glocken = async (ma) => (await notificationsRepository.meldungenVomTyp(["dokument_angefordert"])).filter((n) => n.an === `ma:${ma}`);
describe("dokumenteAnfordern", () => {
  beforeEach(async () => { setDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; setVerlaufAkteur(null); for (const n of ["A-Schein", "B-Schein", "C-Schein", "D-Schein"]) await vw.dokumentTypSpeichern({ name: n, kategorie: "schein", pflicht: false }); });
  it("drei Dokumente : eine Glocke ; ein einzelnes : die Form von früher ; noch einmal : nichts Neues", async () => {
    const t = (await vw.uebersicht()).dokumentTypen.filter((x) => x && !x.deletedAt).slice(0, 4); expect(t).toHaveLength(4); const s = t.slice(0, 3).map((x) => ({ typId: x.id }));
    expect((await vw.dokumenteAnfordern({ mitarbeiterId: "ma-x1", stuecke: s })).map((r) => r.typId)).toEqual(s.map((x) => x.typId));
    let g = await glocken("ma-x1"); expect(g).toHaveLength(1); expect(g[0].stuecke).toHaveLength(3); expect(g[0].text).toContain("3 Dokumente");
    expect((await verlaufListe()).filter((v) => v.aktion === "dokument_angefordert")).toHaveLength(3);
    await vw.dokumenteAnfordern({ mitarbeiterId: "ma-x1", stuecke: s }); expect(await glocken("ma-x1")).toHaveLength(1);
    await vw.dokumenteAnfordern({ mitarbeiterId: "ma-x2", stuecke: [{ typId: t[3].id }] }); g = await glocken("ma-x2"); expect(g).toHaveLength(1); expect(g[0].id).toBe(`dokument-angefordert:ma-x2:${t[3].id}`); expect(g[0].stuecke).toBe(undefined);
  });
});
