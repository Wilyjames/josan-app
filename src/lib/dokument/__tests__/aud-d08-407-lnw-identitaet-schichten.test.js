// ============================================================
//  04.11.2026 · AUD-D08-407 (Business-Audit) — une même Schicht « couverte »
//  par 2 à 7 LNW : la chaîne se reconnaissait par la position du Kasten
//  (`<semaine>|<index>`). Le concept §6.1 : l'identité suit les Schichten
//  persistantes, jamais la position d'une ligne du plan.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
vi.mock("../../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));
const { MEM, setDemo, sGet } = await import("../../storage.js");
const { setVerlaufAkteur } = await import("../../verlauf.js");
const { dokumentAblage, DOKUMENTE_KEY, gleicheSchichten, nachfuehrenLetzte } = await import("../ablage.js");

const ZR = { von: "2026-10-26", bis: "2026-11-01" };
const auftrag = (extra = {}) => ({
  vorlage: "LNW-INFRAGO", vorlageVersion: "1", baustelle: "26.10-01.11.26|15", sids: ["s1-aaa", "s1-bbb"], zeitraum: ZR,
  felder: { lnNr: { wert: "LN-1", schicht: "plan" } }, tabellen: null, zuErgaenzen: null, von: "Wochenplan", grund: "Plan", ...extra,
});
beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setVerlaufAkteur({ name: "Anna Muster", drole: "teamleiter" });
});

describe("AUD-D08-407 · une seule racine par prestation", () => {
  it("le bloc change d'index (|15 → |16) : la même chaîne, pas une seconde racine", async () => {
    const a = await dokumentAblage.nachfuehren(auftrag());
    expect(a.art).toBe("angelegt");
    const b = await dokumentAblage.nachfuehren(auftrag({ baustelle: "26.10-01.11.26|16" }));
    expect(b.art).toBe("unveraendert");
    const c = await dokumentAblage.nachfuehren(auftrag({ baustelle: "26.10-01.11.26|16", felder: { lnNr: { wert: "LN-2", schicht: "plan" } } }));
    expect(c.art).toBe("neue_version");
    expect(c.dokument.wurzel || c.dokument.id).toBe(a.dokument.id);
    expect(c.dokument.baustelle, "la version neuve range sous la clé d'aujourd'hui").toBe("26.10-01.11.26|16");
    const alle = (await sGet(DOKUMENTE_KEY, [])).filter((d) => d.zustand !== "archiviert");
    expect(new Set(alle.map((d) => d.wurzel || d.id)).size).toBe(1);
  });
  it("le pont positionnel s0-… n'identifie rien ; une autre période reste une autre chaîne", async () => {
    expect(gleicheSchichten(["s0-12345678"], ["s0-12345678"])).toBe(false);
    expect(gleicheSchichten(["s1-x", "s0-1"], ["s1-x"])).toBe(true);
    expect(gleicheSchichten(null, ["s1-x"])).toBe(false);
    await dokumentAblage.nachfuehren(auftrag());
    const autre = await dokumentAblage.nachfuehren(auftrag({ baustelle: "02.11-08.11.26|3", zeitraum: { von: "2026-11-02", bis: "2026-11-08" } }));
    expect(autre.art).toBe("angelegt");
  });
  it("le comparatif du planFolger (nachfuehrenLetzte) suit la même règle", async () => {
    const a = await dokumentAblage.nachfuehren(auftrag());
    const liste = await sGet(DOKUMENTE_KEY, []);
    expect(nachfuehrenLetzte(liste, auftrag({ baustelle: "26.10-01.11.26|16" })).id).toBe(a.dokument.id);
  });
});
