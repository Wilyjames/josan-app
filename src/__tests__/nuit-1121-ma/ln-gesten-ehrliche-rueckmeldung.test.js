// 21.11.2026 · nuit 1121 · M8.ma (n°69, EMPILÉ sur ln-upload-ehrlich) — « LN DIGITAL » ET « LN ENTFERNEN » LISENT LE VERDICT.
//  Les deux gestes de la carte du Plan (maDesign2/plan/Plan.jsx → planGesten.js lnDigital / lnEntfernen) écrivaient
//  state:ln sans attendre le setter : « LN entfernt » (et, mois clos, « digital erfasst ✓ · … ») se disait tout de suite —
//  aussi quand le magasin REFUSE (le refus a déjà sa phrase : deux avis qui se contredisent, et la ligne de Verlauf
//  « ln_entfernt » partait pour un retrait qui n'a pas eu lieu) et aussi en file HORS LIGNE.
//  Règle W1-f (lib/ehrlicheRueckmeldung.js) : refusé → le geste se tait ; en file → « Noch nicht gesendet … » ;
//  écrit → les phrases d'avant, octet pour octet. state:ln reçoit les mêmes octets.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

let WARTET = false, ZU = false;
const verlauf = [];
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), ausstehendeSchreibungen: () => (WARTET ? [{ key: "state:ln", grund: "netz" }] : []) }));
vi.mock("../../lib/frage.js", () => ({ frage: async () => true }));
vi.mock("../../lib/files.js", async (orig) => ({ ...(await orig()), dateiEntfernen: async () => true }));
vi.mock("../../lib/schrumpfRefus.js", async (orig) => ({ ...(await orig()), entfernenAnkuendigen: () => {} }));
vi.mock("../../lib/verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: (e) => { verlauf.push(e); return Promise.resolve(); } }));
vi.mock("../../modules/abschluss/repository.js", () => ({ abschlussRepository: { istGeschlossen: async () => ZU } }));

const { lnDigital, lnEntfernen } = await import("../../modules/maDesign2/plan/planGesten.js");
const { WARTET_TEXT } = await import("../../lib/ehrlicheRueckmeldung.js");
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const SCHALTER = "ln:gesten_ehrlich_1121";   // condition de M6 (n°69) : la part VERLAUF sous clé, AUS par défaut ; les toasts restent sans clé
const { lnLohnWirkungText, lnNachAbschlussText } = await import("../../modules/ln/lnMonatSperre.js");

const KEY = "09.11-15.11.26|0|2", DD = new Date(2026, 10, 11, 12), MK = "2026-11";
const REC = { st: "digital", wer: "MA-13", quelle: "mitarbeiter" };
beforeEach(() => { WARTET = false; ZU = false; verlauf.length = 0; _readFromFuerBank(null); });

async function digital(urteil) {
  const avis = []; let geschrieben = null;
  await lnDigital({ key: KEY, dd: DD, name: "MA-13", toast: (t, a) => avis.push([String(t), a || ""]), setLnState: (f) => { geschrieben = f({}); return urteil; } });
  return { avis, geschrieben };
}
async function entfernen(urteil) {
  const avis = []; let geschrieben = null;
  await lnEntfernen({ e: { baustelle: "BS-01" }, d: 2, dd: DD, key: KEY, rec: REC, lnState: { [KEY]: REC }, name: "MA-13",
    toast: (t, a) => avis.push([String(t), a || ""]), setLnState: (f) => { geschrieben = f({ [KEY]: REC, autre: 1 }); return urteil; } });
  return { avis, geschrieben };
}

describe("nuit 1121 · LN digital / LN entfernen — le geste attend le verdict", () => {
  it("témoin : écrit (true ou setter sans verdict) → les phrases d'avant, les mêmes octets dans state:ln", async () => {
    for (const u of [Promise.resolve(true), undefined]) {
      const a = await digital(u);
      expect(a.avis).toEqual([]);                                   // mois ouvert : « digital » ne disait rien, la pastille suffit
      expect(a.geschrieben[KEY]).toMatchObject({ st: "digital", wer: "MA-13", quelle: "mitarbeiter" });
      const b = await entfernen(u);
      expect(b.avis).toEqual([["LN entfernt", ""]]);
      expect(b.geschrieben).toEqual({ autre: 1 });
    }
    ZU = true;
    expect((await digital(Promise.resolve(true))).avis).toEqual([[`digital erfasst ✓ · ${lnLohnWirkungText(MK)}`, ""]]);
    expect((await entfernen(Promise.resolve(true))).avis).toEqual([[`LN entfernt · ${lnNachAbschlussText(MK)}`, ""]]);
    expect(verlauf.map((v) => v.aktion)).toEqual(["ln_entfernt"]);
  });
  it("ROUGE sur la base : « entfernen » REFUSÉ (false) → pas de « LN entfernt » (sans clé) ; sous la clé « an », pas de ligne de Verlauf non plus", async () => {
    ZU = true; _readFromFuerBank({ [SCHALTER]: "an" });
    const r = await entfernen(Promise.resolve(false));
    expect(r.avis).toEqual([]);
    expect(verlauf).toEqual([]);
  });
  it.each([["carte absente", null], ["carte vide", {}], ["« aus »", { [SCHALTER]: "aus" }], ["« ein »", { [SCHALTER]: "ein" }], ["true", { [SCHALTER]: true }]])(
    "témoin AUS (%s) : « entfernen » REFUSÉ, mois clos → la ligne ln_entfernt part comme sur f1f589cd4e, octet pour octet ; le toast, lui, se tait", async (_n, karte) => {
      ZU = true; _readFromFuerBank(karte);
      const r = await entfernen(Promise.resolve(false));
      expect(r.avis).toEqual([]);
      expect(verlauf).toEqual([{ domaene: "ln", aktion: "ln_entfernt", akteur: "MA-13", ref: KEY, vorher: "digital", nachher: null,
        details: { key: KEY, nachAbschluss: MK, vermerk: lnNachAbschlussText(MK) } }]);
    });
  it("la clé ne change rien quand l'écriture est acceptée : la ligne de Verlauf part, AUS comme « an »", async () => {
    ZU = true;
    for (const karte of [null, { [SCHALTER]: "an" }]) {
      verlauf.length = 0; _readFromFuerBank(karte);
      expect((await entfernen(Promise.resolve(true))).avis).toEqual([[`LN entfernt · ${lnNachAbschlussText(MK)}`, ""]]);
      expect(verlauf.map((v) => v.aktion)).toEqual(["ln_entfernt"]);
    }
  });
  it("ROUGE sur la base : « digital » REFUSÉ (false), mois clos → pas de « digital erfasst ✓ »", async () => {
    ZU = true;
    expect((await digital(Promise.resolve(false))).avis).toEqual([]);
  });
  it("ROUGE sur la base : en file hors ligne → « Noch nicht gesendet — wird übertragen, sobald wieder Netz da ist. » pour les deux gestes", async () => {
    WARTET = true;
    expect((await digital(Promise.resolve(true))).avis).toEqual([[WARTET_TEXT, ""]]);
    expect((await entfernen(Promise.resolve(true))).avis).toEqual([[WARTET_TEXT, ""]]);
  });
  it("l'écran est MONTÉ : Plan.jsx appelle les deux gestes de planGesten.js, et MaPlan rend Plan (MQ2.plan)", () => {
    const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
    const plan = lies("../../modules/maDesign2/plan/Plan.jsx");
    expect(plan).toMatch(/import \{[^}]*\blnDigital\b[^}]*\blnEntfernen\b[^}]*\} from "\.\/planGesten\.js"/);
    expect(plan.match(/lnDigital\(\{/g).length).toBe(2);
    expect(plan.match(/lnEntfernen\(\{/g).length).toBe(1);
    expect(lies("../../modules/maDesign2/mq.js")).toMatch(/plan: true/);
    expect(lies("../../modules/ma/MaPlan.jsx")).toContain("return(MQ2.plan?<Plan k={{");
  });
});
