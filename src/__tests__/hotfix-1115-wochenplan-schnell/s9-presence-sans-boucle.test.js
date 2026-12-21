// ============================================================
//  HOTFIX 15.11.2026 · lenteur — LA PRÉSENCE DU PLAN NE BOUCLE PLUS.
//  Mesure prod (M4/PERF, 11:21-11:23Z) : 98 kv_zeilen_setzen de la même ligne
//  plan:praesenz:* en 2 min (un par ≈ 394 ms, chacun précédé d'une lecture), et
//  15 à 25 kv_zeilen_lesen unitaires en série à chaque ouverture. Cause : l'effet
//  « WER PLANT GERADE » de PlanEdit retirait puis reposait la pastille à chaque
//  relance (une lettre du nom du Kasten, un remontage).
//  Le banc joue la règle (lib/planPraesenzTakt.js) avec les compteurs des trois
//  portes, comme l'effet d'App.jsx les branche.
//   ① ouverture, 12 relances de l'effet sans Kasten : UN battement, aucun départ ;
//   ② Kasten ouvert, le nom tapé en 6 relances : un battement par NOM, jamais un
//      départ entre deux ; même nom relancé : rien ;
//   ③ le rythme : un battement toutes les 30 s, pas plus ;
//   ④ l'effet s'arrête pour de bon : départ après 400 ms, une fois, seulement si
//      une pastille a été posée ; relancé avant : pas de départ ;
//   ⑤ pagehide : départ tout de suite ; autre semaine : l'ancienne part tout de suite ;
//   ⑥ Kasten refermé : un battement (il rend la pastille), puis plus de départ à faire ;
//   ⑦ App.jsx : l'effet passe par le coordinateur (lignes remplacées, 22520 lignes).
//  ROUGE SANS LE FIX : le module n'existe pas ; ⑦ trouve l'ancien effet.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const TAG = "09.11-15.11.26";
let takt, z;
const fn = (tag, kasten) => ({
  schlag: async () => { z.setzen.push(tag + "|" + kasten); z.lesen.push(tag); return [{ sitzung: "andere", kasten: "Bank Nord" }]; },
  verlassen: async () => { z.verlassen.push(tag); },
  hoerer: (l) => { z.listen.push(l.length); },
});
beforeEach(async () => {
  vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-15T11:00:00Z"));
  z = { setzen: [], lesen: [], verlassen: [], listen: [] };
  takt = (await import("../../lib/planPraesenzTakt.js")).praesenzTaktBauen();
});
afterEach(() => { vi.useRealTimers(); });
const ruhe = (ms) => vi.advanceTimersByTimeAsync(ms);

describe("hotfix 15.11 · la présence du plan ne boucle plus", () => {
  it("① 12 relances de l'effet à l'ouverture, sans Kasten : un battement, aucun départ", async () => {
    let stopp = takt.start(TAG, "", fn(TAG, ""));
    for (let i = 0; i < 11; i++) { await ruhe(100); stopp(); stopp = takt.start(TAG, "", fn(TAG, "")); }
    await ruhe(2000);
    expect(z.setzen).toEqual([TAG + "|"]);
    expect(z.verlassen).toEqual([]);
    expect(z.listen.length).toBeGreaterThan(0);   // chaque relance reçoit la liste déjà lue
  });

  it("② le nom du Kasten tapé : un battement par nom, jamais un départ entre deux ; même nom : rien", async () => {
    let stopp = takt.start(TAG, "Halle", fn(TAG, "Halle"));
    await ruhe(50);
    for (const nom of ["Halle N", "Halle No", "Halle Nor", "Halle Nord"]) { stopp(); stopp = takt.start(TAG, nom, fn(TAG, nom)); await ruhe(120); }
    stopp(); takt.start(TAG, "Halle Nord", fn(TAG, "Halle Nord")); await ruhe(120);   // remontage, même nom
    expect(z.setzen).toEqual(["Halle", "Halle N", "Halle No", "Halle Nor", "Halle Nord"].map((n) => TAG + "|" + n));
    expect(z.verlassen).toEqual([]);
  });

  it("③ le rythme : un battement toutes les 30 s", async () => {
    takt.start(TAG, "Halle", fn(TAG, "Halle"));
    await ruhe(29999); expect(z.setzen.length).toBe(1);
    await ruhe(1); expect(z.setzen.length).toBe(2);
    await ruhe(60000); expect(z.setzen.length).toBe(4);
    expect(z.verlassen).toEqual([]);
  });

  it("④ arrêt pour de bon : départ après 400 ms, une fois ; relancé avant : pas de départ ; sans pastille : rien", async () => {
    let stopp = takt.start(TAG, "Halle", fn(TAG, "Halle")); await ruhe(10);
    stopp(); await ruhe(399); expect(z.verlassen).toEqual([]);
    stopp = takt.start(TAG, "Halle", fn(TAG, "Halle")); await ruhe(1000);
    expect(z.verlassen).toEqual([]); expect(z.setzen.length).toBe(1);
    stopp(); await ruhe(400); expect(z.verlassen).toEqual([TAG]);
    await ruhe(120000); expect(z.verlassen).toEqual([TAG]); expect(z.setzen.length).toBe(1);   // plus de battement après l'arrêt
    // sans Kasten, aucune pastille posée : l'arrêt ne lit ni n'écrit rien
    const s2 = takt.start(TAG, "", fn(TAG, "")); await ruhe(10); s2(); await ruhe(1000);
    expect(z.verlassen).toEqual([TAG]);
  });

  it("⑤ pagehide : départ tout de suite ; autre semaine : l'ancienne pastille part tout de suite", async () => {
    takt.start(TAG, "Halle", fn(TAG, "Halle")); await ruhe(10);
    takt.sofortWeg(); expect(z.verlassen).toEqual([TAG]);
    const stopp = takt.start(TAG, "Halle", fn(TAG, "Halle")); await ruhe(10);
    stopp(); takt.start("16.11-22.11.26", "Depot", fn("16.11-22.11.26", "Depot")); await ruhe(10);
    expect(z.verlassen).toEqual([TAG, TAG]);
    expect(z.setzen.at(-1)).toBe("16.11-22.11.26|Depot");
  });

  it("⑥ Kasten refermé : un battement (il rend la pastille), et l'arrêt qui suit n'a plus rien à retirer", async () => {
    let stopp = takt.start(TAG, "Halle", fn(TAG, "Halle")); await ruhe(10);
    stopp(); stopp = takt.start(TAG, "", fn(TAG, "")); await ruhe(10);
    expect(z.setzen).toEqual([TAG + "|Halle", TAG + "|"]);
    stopp(); await ruhe(1000);
    expect(z.verlassen).toEqual([]);
  });

  it("⑦ App.jsx : l'effet de présence passe par le coordinateur (lignes remplacées)", () => {
    const app = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
    const zeilen = app.split("\n");
    expect(zeilen.length - (zeilen[zeilen.length - 1] === "" ? 1 : 0)).toBe(22520);
    const i = app.indexOf("await planungRepository.praesenzSetzen(weekTag,offenerKasten);");
    const block = app.slice(i - 900, i + 1800);
    expect(block).toContain("praesenzTakt().start(weekTag,offenerKasten,{");
    expect(block).toContain("praesenzTakt().sofortWeg()");
    expect(block).not.toContain("setInterval(schlag,30000)");
    expect(block).toMatch(/\},\[weekTag,offenerKasten,praesenzAn\]\);/);
  });
});
