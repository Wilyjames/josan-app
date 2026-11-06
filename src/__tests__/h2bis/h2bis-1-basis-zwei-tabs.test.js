// ============================================================
//  H2-bis · point 1 — LA LECTURE DE DÉPART (`ausstand:basis`) SUIT AUSSI
//  LES AUTRES ONGLETS.
//
//  H2 · 934 a mis la file, `ausstand:fremd` et le Papierkorb sous contrôle
//  du disque (plattePruefen). `ausstand:basis` restait lu UNE fois par onglet
//  (basisCache) et réécrit EN ENTIER depuis cette copie : l'onglet B, en
//  retard, ramenait la base d'une entrée que A venait de fusionner et de
//  retirer (E), et effaçait la base que A venait de poser pour une autre
//  saisie (la fusion de A retombait alors sur « ganz, ohne Ausgangsstand »).
//
//  Deux onglets = deux instances du module sur le MÊME localStorage.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { stubWelt, stubLocalStorage, montieren, platte, TUNNEL, A } from "../h2/_file-konten-welt.js";

const basis = (ls) => JSON.parse(ls.getItem("ausstand:basis") || "{}");

describe("H2-bis · 1 — ausstand:basis entre onglets", () => {
  let welt, ls, TabA, TabB;
  beforeEach(async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "info").mockImplementation(() => {});
    welt = stubWelt(); ls = stubLocalStorage();
    ls.setItem("ausstand:schreiben", JSON.stringify({
      "state:e": { json: JSON.stringify({ w: "E, retenue" }), ts: 1, grund: "kollision", konto: A },
    }));
    ls.setItem("ausstand:basis", JSON.stringify({ "state:e": JSON.stringify({ w: "base de E" }) }));
    welt.anmelden(A);
    welt.wirf(TUNNEL());
    TabB = await montieren(welt, ls);
    await TabB.sSet("state:b1", { y: 1 });            // B lit (et met en cache) la base
    expect(basis(ls)["state:e"], "B a lu la base de E").toBeTruthy();
    TabA = await montieren(welt, ls);
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

  it("① A retire E ; une écriture de B, en retard, ne ramène pas la base de E (ni E en file)", async () => {
    // A fusionne E et la retire : ausstandErledigt + basisVergessen (storage.js:1335), c.-à-d. ces deux écritures du disque
    ls.setItem("ausstand:schreiben", JSON.stringify(Object.fromEntries(Object.entries(platte(ls)).filter(([k]) => k !== "state:e"))));
    ls.setItem("ausstand:basis", JSON.stringify(Object.fromEntries(Object.entries(basis(ls)).filter(([k]) => k !== "state:e"))));
    await TabB.sSet("state:b2", { y: 2 });
    expect(basis(ls)["state:e"], "E ne revient pas dans ausstand:basis").toBeUndefined();
    expect(platte(ls)["state:e"], "E ne revient pas dans la file").toBeUndefined();
  });

  it("② une base posée par A survit à l'écriture de B, en retard", async () => {
    ls.setItem("ausstand:basis", JSON.stringify({ ...basis(ls), "state:f": JSON.stringify({ w: "base de F posée par A" }) }));
    await TabB.sSet("state:b2", { y: 2 });
    expect(basis(ls)["state:f"], "la base de F est toujours là").toBe(JSON.stringify({ w: "base de F posée par A" }));
  });
});
