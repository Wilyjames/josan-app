// ============================================================
//  M8 · nuit du 22.11.2026 — la sortie d'usine et `state:unterkunft_probleme`.
//  DÉFAUT : la clé (les cas signalés d'un logement, T03) n'est pas dans KOMPLETT_LEEREN
//  (demo/global.js) : retirée par le revert du train 37 (7d49d3b0ba), jamais remise. Après
//  werksReset, une maison neuve montrait encore les cas d'avant. Banc d'origine : r7xm
//  (m1/ba-18-t03-v2-1113, src/__tests__/r7xm-1112/werksreset-unterkunft-probleme.test.js), adapté.
//  CORRECTIF sous l'interrupteur AUS read_from["demo:werksreset_uk_probleme_1122"] :
//   · AUS (absent, ou toute valeur autre que "an") = aujourd'hui, octet pour octet ;
//   · "an" = la clé est vidée à l'étape 2, la photo d'avant le ménage la porte.
//  Sur 1b24 : ③④⑤ ROUGES (la clé survit même sous "an"), ①② VERTS.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import * as G from "../../modules/demo/global.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const { werksReset, WERKSRESET_BACKUP_KEY, KOMPLETT_LEEREN } = G;
const KEY = "state:unterkunft_probleme";
const SCHALTER = "demo:werksreset_uk_probleme_1122";
const FALL = { probleme: [{ id: "up-m8", maId: "ma-m8", von: "Probe M8", text: "Heizung kalt", status: "offen" }] };

async function journalBereiche() {
  const log = await sGet("state:eventlog", []);
  const e = (Array.isArray(log) ? log : []).filter((x) => x && x.aktion === "werksreset").pop();
  return e && e.details ? e.details.bereiche : undefined;
}

describe("M8 1122 · werksReset × state:unterkunft_probleme, sous demo:werksreset_uk_probleme_1122", () => {
  beforeEach(async () => {
    setDemo(true);
    for (const k of Object.keys(MEM)) delete MEM[k];
    await sSet(KEY, FALL);
    await sSet("state:fahrgemeinschaft_probleme", { probleme: [{ id: "fp-m8" }] });
  });
  afterEach(() => { _readFromFuerBank(null); });

  for (const [titel, karte] of [["absent", {}], ["« aus »", { [SCHALTER]: "aus" }], ["« ein » (pas « an »)", { [SCHALTER]: "ein" }]]) {
    it(`① AUS (${titel}) : la clé survit, octet pour octet ; la liste et le compte du journal sont ceux d'hier`, async () => {
      _readFromFuerBank(karte);
      const vorher = JSON.stringify(await sGet(KEY, null));
      await werksReset("Administrator", "master");
      expect(JSON.stringify(await sGet(KEY, null))).toBe(vorher);
      expect(Object.keys(await sGet("state:fahrgemeinschaft_probleme", null))).toHaveLength(0);
      expect(KOMPLETT_LEEREN).not.toContain(KEY);
      if (typeof G.komplettLeerenListe === "function") expect(G.komplettLeerenListe()).toBe(KOMPLETT_LEEREN);
      expect(await journalBereiche()).toBe(KOMPLETT_LEEREN.length + G.GEMISCHTE_BEREICHE + 1);
    });
  }

  it("② AUS : la photo d'avant le ménage porte déjà la clé (rien ne change de ce côté)", async () => {
    _readFromFuerBank({});
    await werksReset("Administrator", "master");
    expect((await sGet(WERKSRESET_BACKUP_KEY, null)).keys[KEY]).toEqual(FALL);
  });

  it("③ AN : après werksReset, state:unterkunft_probleme est vide (comme sa sœur) et lisible", async () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    await werksReset("Administrator", "master");
    const v = await sGet(KEY, null);
    expect(v, "jamais null : la forme reste lisible").toBeTruthy();
    expect(Array.isArray(v.probleme) ? v.probleme : [], "aucun cas d'avant").toEqual([]);
    expect(Object.keys(v)).toHaveLength(0);
    expect(Object.keys(await sGet("state:fahrgemeinschaft_probleme", null))).toHaveLength(0);
  });

  it("④ AN : la photo prise AVANT le ménage porte les cas — l'acte reste réversible", async () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    await werksReset("Administrator", "master");
    expect((await sGet(WERKSRESET_BACKUP_KEY, null)).keys[KEY]).toEqual(FALL);
    expect(await sGet(KEY, null)).toEqual({});
  });

  it("⑤ AN : le journal compte une zone de plus, la liste exportée d'hier ne bouge pas", async () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    await werksReset("Administrator", "master");
    expect(await journalBereiche()).toBe(KOMPLETT_LEEREN.length + 1 + G.GEMISCHTE_BEREICHE + 1);
    expect(KOMPLETT_LEEREN).not.toContain(KEY);
    expect(G.komplettLeerenListe()).toContain(KEY);
  });
});
