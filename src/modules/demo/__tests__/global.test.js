// ============================================================
//  LES DEUX INTERRUPTEURS DU MASTER — Wortlaut 41/41bis/42 (Bloc 6)
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet, setGlobalDemo, istGlobalDemo } from "../../../lib/storage.js";
import {
  globalDemoAktivieren, globalDemoDeaktivieren, globalDemoStatus,
  werksReset, GLOBAL_DEMO_KEY, WERKSRESET_BACKUP_KEY,
} from "../global.js";

beforeEach(() => { setDemo(true); setGlobalDemo(false); Object.keys(MEM).forEach((k) => delete MEM[k]); });
afterEach(() => setGlobalDemo(false));

describe("la démo GLOBALE — le monde parallèle du master (42)", () => {
  it("seul le master branche et débranche", async () => {
    await expect(globalDemoAktivieren("GF", "chefin")).rejects.toThrow(/Master/);
    await expect(globalDemoDeaktivieren("GF", "chefin")).rejects.toThrow(/Master/);
  });

  it("brancher photographie le réel ; les écritures partent dans demo: ; débrancher rend le réel INTACT", async () => {
    await sSet("state:msgs", [{ id: "echt-1", text: "réelle" }]);
    await sSet("app:stammdaten", { mitarbeiter: [{ id: "m1", name: "Anna" }] });
    await globalDemoAktivieren("Admin", "master");
    expect(istGlobalDemo(), "① le drapeau est levé").toBe(true);
    expect((await globalDemoStatus()).aktiv, "② …et visible de tous").toBe(true);

    // Dans la démo : on lit la photographie, on écrit dans le monde parallèle.
    expect((await sGet("state:msgs", [])).length, "③ la copie est là").toBe(1);
    await sSet("state:msgs", [{ id: "demo-1", text: "n'existe que dans la démo" }]);
    expect((await sGet("state:msgs", []))[0].id).toBe("demo-1");

    // Débrancher : le réel n'a pas bougé d'un octet.
    await globalDemoDeaktivieren("Admin", "master");
    expect(istGlobalDemo()).toBe(false);
    expect((await sGet("state:msgs", []))[0].id, "④ le réel est INTACT").toBe("echt-1");
  });

  it("les comptes et préférences restent RÉELS même en démo (pas de préfixe)", async () => {
    await sSet("app:ui", { theme: "hell" });
    setGlobalDemo(true);
    expect(await sGet("app:ui", null), "app:ui traverse sans préfixe").toEqual({ theme: "hell" });
    expect(await sGet(GLOBAL_DEMO_KEY, null), "le drapeau vit dans le réel").toBeNull();
  });
});

describe("la SORTIE D'USINE — zéro saisie, pas zéro configuration (41/41bis)", () => {
  it("le grand ménage garde les bases, vide l'exploitation, et sauvegarde D'ABORD", async () => {
    // Un monde avec configuration ET saisies de test.
    await sSet("app:stammdaten", { mitarbeiter: [{ id: "m1", name: "Anna" }], loehne: { m1: { std: 15 } } });
    await sSet("state:material", { inventar: [{ id: "a1", name: "ATWS", bestand: 4 }],
      bewegungen: [{ id: "b1" }], audit: [{ id: "x" }], rueckgaben: [], vorschlagEntscheidungen: {} });
    await sSet("state:fuhrpark", { fahrzeuge: [{ id: "f1", kennzeichen: "KL-J 100" }], ereignisse: [{ id: "e1" }] });
    await sSet("state:unterkunft", { unterkuenfte: [{ id: "u1", name: "WG", belegungen: [{ id: "b" }], zahlungen: [{ id: "z" }] }] });
    await sSet("state:msgs", [{ id: "test-msg" }]);
    await sSet("state:conf2", { "KW1_Anna": { schichten: {} } });
    await sSet("plan:index", ["KW1"]);
    await sSet("plan:week:KW1", { tag: "KW1", blocks: [] });

    const r = await werksReset("Admin", "master");
    expect(r.backup).toBe(WERKSRESET_BACKUP_KEY);
    expect(await sGet(WERKSRESET_BACKUP_KEY, null), "① la sauvegarde existe — réversible").toBeTruthy();

    // La CONFIGURATION est intacte…
    expect((await sGet("app:stammdaten", {})).mitarbeiter, "② Mitarbeiter restent").toHaveLength(1);
    expect((await sGet("state:material", {})).inventar, "③ le Lager reste").toHaveLength(1);
    expect((await sGet("state:fuhrpark", {})).fahrzeuge, "④ les véhicules restent").toHaveLength(1);
    expect((await sGet("state:unterkunft", {})).unterkuenfte[0].name, "⑤ les logements restent").toBe("WG");

    // …les SAISIES sont parties.
    expect((await sGet("state:material", {})).bewegungen, "⑥ mouvements vidés").toEqual([]);
    expect((await sGet("state:fuhrpark", {})).ereignisse).toEqual([]);
    expect((await sGet("state:unterkunft", {})).unterkuenfte[0].belegungen, "⑦ occupations vidées").toEqual([]);
    expect(await sGet("state:msgs", [])).toEqual([]);
    expect(await sGet("state:conf2", {})).toEqual({});
    expect(await sGet("plan:index", []), "⑧ le plan de test est parti").toEqual([]);
    expect(await sGet("plan:week:KW1", null)).toBeNull();

    // Le journal ne garde que l'acte fondateur.
    const log = await sGet("state:eventlog", []);
    expect(log, "⑨ une seule entrée : le Werksreset lui-même").toHaveLength(1);
    expect(log[0].aktion).toBe("werksreset");
  });

  it("master seul — et jamais pendant la démo globale", async () => {
    await expect(werksReset("GF", "chefin")).rejects.toThrow(/Master/);
    await sSet(GLOBAL_DEMO_KEY, { aktiv: true });
    await expect(werksReset("Admin", "master")).rejects.toThrow(/Demo/);
  });
});
