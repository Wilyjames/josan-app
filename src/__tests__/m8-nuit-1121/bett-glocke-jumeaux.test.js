// ============================================================
//  NUIT 21.11.2026 (M8.projektierung, n°232) — « Bett doppelt belegt » : UNE cloche par conflit, pas deux.
//  B saisi sur le lit de A sonne `uk-bett-doppelt:<haus>:B` ; modifier A sans lever le chevauchement sonnait
//  aussi `…:A`. Clé AUS `unterkunft:bett_glocke_ein_traeger_1121` ("an" seul allume) : la cloche porte l'id du
//  séjour saisi le plus tard — la modification remplace la cloche existante. Monde inventé, backend démo.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
const { MEM, setDemo } = await import("../../lib/storage.js");
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const { notificationsRepository, _resetDemo } = await import("../../modules/notifications/repository.js");
const { unterkunftRepository: U, UNTERKUNFT_BELEGUNG_EMPFAENGER, _ukGlockenRuhe } = await import("../../modules/unterkunft/repository.js");

const KLE = "unterkunft:bett_glocke_ein_traeger_1121";
const A = "N232-Banc";
beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); _resetDemo(); });
afterEach(() => { _readFromFuerBank(null); });
async function bett() {
  const out = new Map();
  for (const drole of new Set(["unterkunft", ...UNTERKUNFT_BELEGUNG_EMPFAENGER]))
    for (const n of await notificationsRepository.list({ art: "dispo", drole })) if (n && n.typ === "unterkunft_bett_doppelt") out.set(n.id, n);
  return [...out.values()];
}
async function szenario() {
  const u = await U.anlegen({ name: "Haus Zwilling", adresse: "Weg 9", plaetze: 2 }, A); await _ukGlockenRuhe();
  const eins = await U.belegen(u.id, { name: "Gast Eins", von: "2099-05-01", bis: "2099-05-10", bett: "B1" }, A); await _ukGlockenRuhe();
  const zwei = await U.belegen(u.id, { name: "Gast Zwei", von: "2099-05-03", bis: "2099-05-08", bett: "B1" }, A); await _ukGlockenRuhe();
  const nachBelegen = await bett();
  await U.belegungAendern(u.id, eins.id, { bis: "2099-05-05" }, A); await _ukGlockenRuhe();
  return { u, eins, zwei, nachBelegen, nachAendern: await bett() };
}

describe("NUIT 21.11 · n°232 — une seule cloche « Bett doppelt belegt » par conflit (clé AUS)", () => {
  it("clé « an » : belegen inchangé (1 cloche sur B) ; modifier A REMPLACE cette cloche — toujours UNE", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const { u, zwei, nachBelegen, nachAendern } = await szenario();
    expect(nachBelegen.map((n) => n.id)).toEqual([`uk-bett-doppelt:${u.id}:${zwei.id}`]);
    expect(nachAendern.map((n) => n.id), "une seule cloche, sur le séjour saisi le plus tard").toEqual([`uk-bett-doppelt:${u.id}:${zwei.id}`]);
    expect(nachAendern[0].text, "et elle dit la modification").toContain("bleibt eingetragen");
  });

  it("clé « an » : la modification qui lève le conflit retire la cloche (le retrait voit cet id)", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const { u, eins } = await szenario();
    await U.belegungAendern(u.id, eins.id, { bis: "2099-05-02" }, A); await _ukGlockenRuhe();
    await new Promise((r) => { setTimeout(r, 50); });
    expect(await bett()).toEqual([]);
  });

  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`TÉMOIN — clé ${name} : aujourd'hui, les deux jumelles sonnent`, async () => {
      _readFromFuerBank(wert === undefined ? {} : { [KLE]: wert });
      const { u, eins, zwei, nachAendern } = await szenario();
      expect(nachAendern.map((n) => n.id).sort()).toEqual([`uk-bett-doppelt:${u.id}:${eins.id}`, `uk-bett-doppelt:${u.id}:${zwei.id}`].sort());
    });

  it("pur : départage par rang ; sans conflit ou clé éteinte = le séjour touché", async () => {
    const { bettGlockeTraeger } = await import("../../modules/unterkunft/bettGlocke.js");
    const u = { belegungen: [{ id: "a" }, { id: "b" }, { id: "c" }] };
    expect(bettGlockeTraeger(u, { id: "a" }, [{ belegungId: "c" }, { belegungId: "b" }])).toBe("a");
    _readFromFuerBank({ [KLE]: "an" });
    expect(bettGlockeTraeger(u, { id: "a" }, [{ belegungId: "c" }, { belegungId: "b" }])).toBe("c");
    expect(bettGlockeTraeger(u, { id: "c" }, [{ belegungId: "a" }])).toBe("c");
    expect(bettGlockeTraeger(u, { id: "a" }, [])).toBe("a");
    expect(bettGlockeTraeger(u, { id: "a" }, [{ belegungId: "fremd" }])).toBe("a");
  });
});
