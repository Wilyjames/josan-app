// LAUF 4 · lot ln-l123 · L-3 — ce qui ne change pas : le premier dépôt et le premier refus
// gardent leur texte ; un dépôt qui REMPLACE un fichier non jugé rallume la cloche du
// LN-Management ; un retrait refusé (LN accepté) ne retire pas la cloche.
// Données inventées. MEM + backend KV des notifications (comme ln-glocke-stumm).
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, sSet } from "../../lib/storage.js";
import { notificationsRepository, _resetDemo, _kvBackend as kv } from "../../modules/notifications/repository.js";
import { istOffen } from "../../modules/notifications/logic.js";
import { lnRepository } from "../../modules/ln/repository.js";
import { lnManagementRepository } from "../../modules/ln/managementRepository.js";

const LNB = { art: "dispo", drole: "lnb" };
const MA = { art: "ma", id: "audit-ln-ma-02" };
let n = 0;
const neueKey = () => `12.10-18.10.26|1|${n++ % 5}`;
const finde = async (who, id) => (await kv.list(who)).find((x) => x.id === id);
const dep = (key, fid) => lnRepository.einreichen({ key, fileId: fid, fname: "ln.pdf", wer: "Sakra Test", quelle: "sakra", baustelle: "AUDIT-BAU", datumLabel: "Di 13.10." });

beforeEach(() => {
  setDemo(true); _resetDemo(); Object.keys(MEM).forEach((k) => delete MEM[k]);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(notificationsRepository, "sende").mockImplementation((x) => kv.sende(x));
  vi.spyOn(notificationsRepository, "zurueckziehen").mockImplementation((id) => kv.zurueckziehen(id));
});

describe("LN · cloches : les chemins d'avant tiennent", () => {
  it("premier dépôt : même titre et même texte qu'avant, le ziel nomme le LN", async () => {
    const key = neueKey();
    await dep(key, "l3-f1");
    const g = await finde(LNB, `ln-eingereicht:${key}`);
    expect(g.titel).toBe("Leistungsnachweis eingereicht");
    expect(g.text).toBe("AUDIT-BAU · Di 13.10. · Sakra Test");
    expect(g.ziel.lnKey).toBe(key);
  });
  it("remplacer un fichier non jugé (sans retrait) rallume la cloche du LN-Management", async () => {
    const key = neueKey();
    await dep(key, "l3-f1");
    await kv.markGelesen(LNB, `ln-eingereicht:${key}`);
    await new Promise((r) => setTimeout(r, 5));
    await dep(key, "l3-f2");
    expect(istOffen(await finde(LNB, `ln-eingereicht:${key}`))).toBe(true);
  });
  it("premier refus : le texte du Sakra n'a pas de compteur", async () => {
    const key = neueKey();
    await dep(key, "l3-g1");
    await lnManagementRepository.ablehnen({ key, rec: (await lnRepository.list())[key], grundId: "unleserlich", note: "",
      akteur: "LNB", baustelle: "AUDIT-BAU", wer: "Sakra Test", maId: MA.id, sprache: "de" });
    const g = await finde(MA, `ln-abgelehnt:${key}`);
    expect(g.text).not.toMatch(/×/);
  });
  it("un retrait refusé (LN accepté) laisse la cloche", async () => {
    const key = neueKey();
    await dep(key, "l3-h1");
    const ln = await lnRepository.list();
    await sSet("state:ln", { ...ln, [key]: { ...ln[key], st: "geprueft" } });
    const r = await lnRepository.entfernen({ key, grund: "falsche Datei" });
    expect(r.verweigert).toBe(true);
    expect(await finde(LNB, `ln-eingereicht:${key}`)).toBeDefined();
  });
});
