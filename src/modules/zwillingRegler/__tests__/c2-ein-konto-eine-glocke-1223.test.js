// 23.12.2026 — Eine Tatsache, ein Konto, eine Glocke. Der Absender schreibt eine Glocke je Profil ; der Katalog gibt sie alle demselben Konto.
import { afterEach, describe, expect, it } from "vitest";
import { katalogGlockeAnbringen, _zieleVergessen } from "../ueberall.js";
import { glockeZeile } from "../anker.js";

const K1 = "00000000-0000-4000-8000-000000000001", K2 = "00000000-0000-4000-8000-000000000002";
const TYP = "ln_abgelehnt_eskalation", ZEILE = glockeZeile(TYP);
function welt(konten = [K1], backend = "tables") {
  const raus = [];
  const repo = { async sende(n) { raus.push(n); return n; }, async sendeAlle(l) { raus.push(...l); return l; } };
  katalogGlockeAnbringen(repo, { an: () => true, backend: () => backend, ersetzen: () => true, rpc: async () => ({ [ZEILE]: { profile: ["einsatzleiter"], konten } }) });
  return { repo, raus };
}
const glocke = (profil, key = "KW|6|1", mehr = {}) => ({ an: "dispo:" + profil, typ: TYP, id: `ln-abgelehnt-esk:${profil}:${key}`, titel: "LN abgelehnt", text: "Probe", ...mehr });
const kurz = (l) => l.map((n) => `${n.an.slice(-1)} ${n.id}`);
afterEach(() => _zieleVergessen());

describe("gleicheIdJeKonto", () => {
  it("zwei Profile, ein Konto : dieselbe id (der Server hält eine Zeile)", async () => {
    const { repo, raus } = welt();
    await repo.sende(glocke("einsatzleiter")); await repo.sende(glocke("projektmanager"));
    expect(kurz(raus)).toEqual(["1 ln-abgelehnt-esk:einsatzleiter:KW|6|1", "1 ln-abgelehnt-esk:einsatzleiter:KW|6|1"]);
  });
  it("im Lot genauso, und für jedes Konto einmal", async () => {
    const { repo, raus } = welt([K1, K2]);
    await repo.sendeAlle([glocke("einsatzleiter"), glocke("projektmanager")]);
    expect(new Set(kurz(raus)).size).toBe(2); expect(raus).toHaveLength(4);
  });
  it("anderer Tag, anderer Text oder keine id : eigene Glocke", async () => {
    const { repo, raus } = welt();
    await repo.sende(glocke("einsatzleiter")); await repo.sende(glocke("projektmanager", "KW|6|2")); await repo.sende(glocke("projektmanager", "KW|6|1", { text: "Neu" })); await repo.sende(glocke("projektmanager", "x", { id: undefined }));
    expect(new Set(raus.map((n) => n.id)).size).toBe(4);
  });
  it("Speicher KV : unverändert", async () => {
    const { repo, raus } = welt([K1], "kv");
    await repo.sende(glocke("einsatzleiter")); await repo.sende(glocke("projektmanager"));
    expect(new Set(raus.map((n) => n.id)).size).toBe(2);
  });
});
