// ============================================================
//  05.11.2026 · Lot E5 (décision 4a) — LA CLOCHE SE LIT AU PLUS DEUX FOIS
//  AU DÉMARRAGE, même sous une rafale de 72 invalidations.
//
//  Montage reproduit sans React : deux observateurs de LA requête de la
//  cloche (la cloche et la coque Dispo / l'assistant, même clé), puis les
//  invalidations que posent les sentinelles et le temps réel au démarrage.
//  Avant (queryFn nue) : TanStack annulait et relançait à chaque invalidation
//  dès que la première liste était là — une lecture par invalidation.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { QueryObserver } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { notificationsRepository } from "../repository.js";
import { glockeAbfrage, glockeGeteiltLesen, _glockeImFlug } from "../hooks.js";

const WHO = { art: "ma", id: "sverre-morgental", kontoId: "k1" };
const warte = (ms) => new Promise((r) => setTimeout(r, ms));

let lesungen = 0;
let stand = 0;
beforeEach(() => {
  lesungen = 0; stand = 0;
  vi.spyOn(notificationsRepository, "list").mockImplementation(async () => {
    lesungen++;
    const meinStand = stand;
    await warte(20);
    return [{ id: "n" + meinStand, an: "ma:sverre-morgental", titel: "Stand " + meinStand,
      created_at: new Date().toISOString(), gelesen_am: null }];
  });
});
afterEach(() => { vi.restoreAllMocks(); queryClient.clear(); });

function beobachten() {
  const a = new QueryObserver(queryClient, glockeAbfrage(WHO));
  const b = new QueryObserver(queryClient, glockeAbfrage({ ...WHO }));   // objet neuf, même clé
  const ende = [a.subscribe(() => {}), b.subscribe(() => {})];
  return { a, ende: () => ende.forEach((f) => f()) };
}

describe("E5 · 4a — la cloche au démarrage", () => {
  it("72 invalidations pendant la PREMIÈRE lecture → au plus 2 lectures, et la dernière voit l'écriture", async () => {
    const { a, ende } = beobachten();
    await warte(1);
    stand = 1;   // une sentinelle écrit pendant la lecture
    for (let i = 0; i < 72; i++) queryClient.invalidateQueries({ queryKey: ["notifications"] });
    await warte(120);
    expect(lesungen).toBeLessThanOrEqual(2);
    expect(lesungen).toBeGreaterThanOrEqual(1);
    // la rafale n'est pas perdue : la liste montrée est celle d'après l'écriture
    expect(a.getCurrentResult().data[0].titel).toBe("Stand 1");
    ende();
  });

  it("72 invalidations quand la liste est DÉJÀ là (cancelRefetch) → une lecture de plus, deux au plus", async () => {
    const { ende } = beobachten();
    await warte(60);
    expect(lesungen).toBe(1);
    lesungen = 0;
    for (let i = 0; i < 72; i++) queryClient.invalidateQueries({ queryKey: ["notifications"] });
    await warte(150);
    expect(lesungen).toBeLessThanOrEqual(2);
    expect(lesungen).toBeGreaterThanOrEqual(1);
    ende();
  });

  it("un résultat TERMINÉ ne se réutilise pas : une invalidation après la fin relit", async () => {
    const { ende } = beobachten();
    await warte(60);
    expect(_glockeImFlug()).toBe(0);
    lesungen = 0;
    await queryClient.invalidateQueries({ queryKey: ["notifications"] });
    await warte(60);
    expect(lesungen).toBe(1);
    ende();
  });

  it("glockeGeteiltLesen : deux appels en vol = une requête ; un appel en vol commande UNE relecture", async () => {
    let n = 0;
    const lesen = async () => { n++; await warte(5); return n; };
    const qc = { invalidateQueries: vi.fn(async () => {}) };
    const [x, y, z] = await Promise.all([glockeGeteiltLesen("k", lesen, { qc }),
      glockeGeteiltLesen("k", lesen, { qc }), glockeGeteiltLesen("k", lesen, { qc })]);
    expect(n).toBe(1);
    expect([x, y, z]).toEqual([1, 1, 1]);
    await warte(5);
    expect(qc.invalidateQueries).toHaveBeenCalledTimes(1);
    expect(qc.invalidateQueries).toHaveBeenCalledWith({ queryKey: ["notifications", "k"] });
  });
});
