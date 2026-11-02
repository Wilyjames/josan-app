// EGRESS-TOUT (#36 6498385156 ①) : 10 tours du filet sans changement → 0 lecture
// complète de `state:dokumente` ; un changement → sa seule clef.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { versionsTout } from "../versionsTout.js";
import { aenderungsAbgleich } from "../echtzeitAbgleich.js";

function welt() {
  const zeilen = [{ key: "state:dokumente", version: 7, updated_at: "2026-10-29T10:00:00Z" }, { key: "state:notifv2", version: 3, updated_at: "2026-10-29T10:00:00Z" }];
  const voll = new Map();
  const lies = (k) => voll.set(k, (voll.get(k) || 0) + 1);
  // `planifie({})` = l'ancienne relecture totale : chaque clef relue en entier.
  const planifie = (c) => { if (c && c.key) lies(c.key); else for (const z of zeilen) lies(z.key); };
  const storage = { aenderungenSeit: async () => zeilen.map((z) => ({ ...z })) };
  return { zeilen, voll, planifie, storage };
}

describe("EGRESS-TOUT · le filet lit les versions d'abord", () => {
  it("10 tours sans changement → 0 lecture complète de state:dokumente (après le tour de référence)", async () => {
    const w = welt();
    const tick = versionsTout({ storage: w.storage, abgleich: aenderungsAbgleich(), planifie: w.planifie });
    await tick();                       // tour de référence : relecture totale, une fois
    w.voll.clear();
    for (let i = 0; i < 10; i++) await tick();
    expect(w.voll.get("state:dokumente") || 0).toBe(0);
    expect(w.voll.size).toBe(0);
  });
  it("une clef changée → elle seule est relue", async () => {
    const w = welt();
    const tick = versionsTout({ storage: w.storage, abgleich: aenderungsAbgleich(), planifie: w.planifie });
    await tick(); w.voll.clear();
    w.zeilen[1] = { ...w.zeilen[1], version: 4 };
    const r = await tick();
    expect(r).toEqual({ art: "gezielt", keys: ["state:notifv2"] });
    expect(w.voll.get("state:dokumente") || 0).toBe(0);
    expect(w.voll.get("state:notifv2")).toBe(1);
  });
  it("relevé tombé ou hôte sans aenderungenSeit → repli sur la relecture totale", async () => {
    const w = welt();
    const tick = versionsTout({ storage: { aenderungenSeit: async () => { throw new Error("x"); } }, abgleich: aenderungsAbgleich(), planifie: w.planifie });
    expect((await tick()).art).toBe("alles");
    expect((await versionsTout({ storage: {}, abgleich: aenderungsAbgleich(), planifie: w.planifie })()).art).toBe("alles");
  });
  it("onglet caché → rien", async () => {
    const w = welt();
    const r = await versionsTout({ storage: w.storage, abgleich: aenderungsAbgleich(), planifie: w.planifie, versteckt: () => true })();
    expect(r.art).toBe("nichts"); expect(w.voll.size).toBe(0);
  });
  it("App.jsx : le filet de 120 s et le retour au premier plan passent par versionsTout", () => {
    const src = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    expect(src).not.toMatch(/document\.hidden\)return;refresh\(\{\}\);\},120000\)/);
    expect(src).toMatch(/setInterval\(toutTick,120000\)/);
    expect(src).toMatch(/!document\.hidden\)toutTick\(\{sichtbar:true\}\);/);   // TOUT-FEINSCHLIFF : le retour au premier plan se signale
  });
});

describe("EGRESS-TOUT · PRÜFER-13 ① : les racines des tables restent relues", () => {
  it("tour sans changement app_state → racines des tables invalidées, state:dokumente non", async () => {
    const w = welt(); const inv = [];
    const tick = versionsTout({ storage: w.storage, abgleich: aenderungsAbgleich(), planifie: w.planifie, invalidieren: (r) => inv.push(r) });
    await tick(); w.voll.clear(); inv.length = 0;
    await tick();
    expect(w.voll.get("state:dokumente") || 0).toBe(0);
    for (const r of ["bestaetigung", "unbestaetigt", "kraftstoff", "fuhrpark"]) expect(inv).toContain(r);
  });
  it("onglet caché → aucune racine invalidée", async () => {
    const w = welt(); const inv = [];
    await versionsTout({ storage: w.storage, abgleich: aenderungsAbgleich(), planifie: w.planifie, invalidieren: (r) => inv.push(r), versteckt: () => true })();
    expect(inv).toEqual([]);
  });
  it("App.jsx passe invalidieren au filet", () => {
    const src = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/invalidieren:r=>queryClient\.invalidateQueries\(\{queryKey:\[r\]\}\)\}\);const t=setInterval\(toutTick,120000\)/);
  });
});
