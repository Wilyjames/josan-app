import { describe, expect, it, vi } from "vitest";
import { letzteSchreibfolge } from "../letzteSchreibfolge.js";

const deferred = () => {
  let resolve;
  const promise = new Promise((r) => { resolve = r; });
  return { promise, resolve };
};

describe("letzteSchreibfolge — saisie rapide des Stammdaten", () => {
  it("ne lance jamais deux écritures ensemble et ne garde que la dernière frappe", async () => {
    const erste = deferred();
    const gesehen = [];
    let gleichzeitig = 0;
    let maximum = 0;
    const file = letzteSchreibfolge({
      schreiben: async (wert) => {
        gesehen.push(wert);
        gleichzeitig += 1;
        maximum = Math.max(maximum, gleichzeitig);
        if (gesehen.length === 1) await erste.promise;
        gleichzeitig -= 1;
        return true;
      },
    });

    const fertig = file.plane("N");
    file.plane("Ne");
    file.plane("Neu");
    expect(gesehen).toEqual(["N"]);
    expect(file.offenerWert()).toBe("Neu");

    erste.resolve();
    await fertig;
    expect(gesehen).toEqual(["N", "Neu"]);
    expect(maximum).toBe(1);
    expect(file.hatOffene()).toBe(false);
  });

  it("abandonne les instantanés périmés après une vraie collision", async () => {
    const erste = deferred();
    const gesehen = [];
    const abbruch = vi.fn();
    const file = letzteSchreibfolge({
      schreiben: async (wert) => {
        gesehen.push(wert);
        await erste.promise;
        return false;
      },
      aufAbbruch: abbruch,
    });

    const fertig = file.plane("alt");
    file.plane("encore plus périmé");
    erste.resolve();
    await fertig;

    expect(gesehen).toEqual(["alt"]);
    expect(abbruch).toHaveBeenCalledOnce();
    expect(file.hatOffene()).toBe(false);
  });

  it("annonce une panne une seule fois puis demande une relecture", async () => {
    const fehler = new Error("kaputt");
    const aufFehler = vi.fn();
    const aufAbbruch = vi.fn();
    const file = letzteSchreibfolge({
      schreiben: async () => { throw fehler; },
      aufFehler,
      aufAbbruch,
    });

    await file.plane("wert");
    expect(aufFehler).toHaveBeenCalledWith(fehler, "wert");
    expect(aufAbbruch).toHaveBeenCalledWith(fehler, "wert");
  });
});
