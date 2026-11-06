// ============================================================
//  LENTEUR 06.11 · POINT 3 — LE PREMIER TIC (T+2 min) NE RELIT PLUS TOUT.
//  Avant : le premier tic de `versionsTout` n'avait pas de relevé de référence
//  et lançait `planifie({})` : ≈ 1,0–1,2 Mo décodés, 22 lectures de semaines et
//  3–5 lectures groupées par onglet, deux minutes après le démarrage qui venait
//  de tout lire (audit 3-lenteur §3.1).
//  Maintenant : il compare chaque ligne du relevé (marge de 10 min, qui couvre
//  le démarrage) à la version que la page a LUE (`gelesenVersion`) ; seules les
//  clés à version différente ou inconnue sont relues. La passe complète des
//  30 min reste (horloges en retard, S060-2), comptée depuis ce premier tic.
// ============================================================
import { describe, it, expect } from "vitest";
import { versionsTout, VERSIONS_TOUT_MAX_ZEILEN, BOOT_SCHLUESSEL } from "../../lib/versionsTout.js";
import { aenderungsAbgleich } from "../../lib/echtzeitAbgleich.js";

function welt({ bekannt } = {}) {
  const w = { uhr: Date.parse("2026-11-06T10:00:00Z"), alles: 0, gezielt: [] };
  w.zeilen = [
    { key: "state:msgs", version: 129, updated_at: "2026-11-06T09:58:00Z" },
    { key: "state:conf2", version: 502, updated_at: "2026-11-06T09:58:30Z" },
    { key: "plan:week:2026-11-02", version: 40, updated_at: "2026-11-06T09:59:00Z" },
  ];
  w.bekannt = bekannt || new Map([["state:msgs", 129], ["state:conf2", 502], ["plan:week:2026-11-02", 40]]);
  w.tick = versionsTout({
    storage: { aenderungenSeit: async () => w.zeilen.map((z) => ({ ...z })) },
    abgleich: aenderungsAbgleich({ jetztMs: () => w.uhr }),
    planifie: (c) => { if (c && c.key) w.gezielt.push(c.key); else w.alles++; },
    // démarrage sain : chaque clé lue au démarrage a sa version (les lectures tombées : l3b-lecture-tombee)
    bekannt: (k) => (w.bekannt.has(k) ? { da: true, v: w.bekannt.get(k) } : BOOT_SCHLUESSEL.includes(k) ? { da: true, v: 1 } : null),
    gefallen: () => false,
    jetztMs: () => w.uhr,
  });
  return w;
}

describe("lenteur · point 3 · premier tic ciblé", () => {
  it("rien n'a bougé depuis le démarrage → 0 relecture complète, 0 clé", async () => {
    const w = welt();
    const r = await w.tick();
    expect(w.alles).toBe(0);
    expect(r).toEqual({ art: "gezielt", keys: [] });
  });
  it("une clé écrite par un autre entre le démarrage et le tic → elle seule", async () => {
    const w = welt();
    w.zeilen[1] = { ...w.zeilen[1], version: 503 };
    const r = await w.tick();
    expect(w.alles).toBe(0);
    expect(r.keys).toEqual(["state:conf2"]);
    expect(w.gezielt).toEqual(["state:conf2"]);
  });
  it("version inconnue de la page (null) → relue, jamais supposée à jour", async () => {
    const w = welt({ bekannt: new Map([["state:msgs", 129], ["state:conf2", 502]]) });
    const r = await w.tick();
    expect(w.alles).toBe(0);
    expect(r.keys).toEqual(["plan:week:2026-11-02"]);
  });
  it("le tic suivant reste ciblé, et la passe complète revient à 30 min", async () => {
    const w = welt();
    await w.tick();
    for (let i = 0; i < 14; i++) { w.uhr += 120_000; await w.tick(); }
    expect(w.alles).toBe(0);
    w.uhr += 120_000; await w.tick();
    expect(w.alles).toBe(1);
  });
  it("relevé plein au premier tic → relecture complète (peut-être tronqué)", async () => {
    const w = welt();
    w.zeilen = Array.from({ length: VERSIONS_TOUT_MAX_ZEILEN }, (_, i) => ({ key: "k" + i, version: 1, updated_at: "2026-11-06T09:59:00Z" }));
    expect((await w.tick()).art).toBe("alles");
  });
  it("sans `bekannt` utilisable → repli sur l'ancien comportement (tout)", async () => {
    const w = welt();
    const t = versionsTout({ storage: { aenderungenSeit: async () => w.zeilen }, abgleich: aenderungsAbgleich(), planifie: () => {}, bekannt: null });
    expect((await t()).art).toBe("alles");
  });
});
