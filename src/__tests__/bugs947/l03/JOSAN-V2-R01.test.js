// BUGS-947 / L03 — JOSAN-V2-R01
// `datumsIntervalle` mesurait la suite des jours en 86 400 000 ms. Les bornes
// etant des minuits LOCAUX, l ecart entre deux jours consecutifs vaut 23 h au
// passage a l heure d ete (29.03.2026) et 25 h au retour (25.10.2026) a Berlin.
// Deux jours consecutifs se coupaient donc en deux plages distinctes.
import { describe, it, expect, afterAll } from "vitest";

import { datumsIntervalle } from "../../../lib/checkliste.js";

// Le defaut ne se voit qu a Berlin : sous TZ=UTC aucun jour ne dure 23 h.
// Le fuseau est donc pose pour CE fichier, et rendu a la fin — il est
// commun au processus, et les autres bancs de la maison lisent UTC.
const alterTz = globalThis.process ? globalThis.process.env.TZ : undefined;
if (globalThis.process) globalThis.process.env.TZ = "Europe/Berlin";

const tag = (y, m, d) => new Date(y, m - 1, d);

describe("JOSAN-V2-R01 — datumsIntervalle traverse le changement d heure", () => {
  it("garde une seule plage au passage a l heure d ete (29.03 -> 30.03)", () => {
    const iv = datumsIntervalle([tag(2026, 3, 28), tag(2026, 3, 29), tag(2026, 3, 30)]);
    expect(iv.spannen.length).toBe(1);
    expect(iv.spannen[0].von.getDate()).toBe(28);
    expect(iv.spannen[0].bis.getDate()).toBe(30);
  });

  it("garde une seule plage au retour a l heure d hiver (25.10 -> 26.10)", () => {
    const iv = datumsIntervalle([tag(2026, 10, 24), tag(2026, 10, 25), tag(2026, 10, 26)]);
    expect(iv.spannen.length).toBe(1);
    expect(iv.spannen[0].von.getDate()).toBe(24);
    expect(iv.spannen[0].bis.getDate()).toBe(26);
  });

  it("coupe toujours une vraie interruption", () => {
    const iv = datumsIntervalle([tag(2026, 3, 28), tag(2026, 3, 30)]);
    expect(iv.spannen.length).toBe(2);
  });

  it("verifie que l ecart civil n est pas de 24 h ces jours-la", () => {
    expect((tag(2026, 3, 30) - tag(2026, 3, 29)) / 3600000).toBe(23);
    expect((tag(2026, 10, 26) - tag(2026, 10, 25)) / 3600000).toBe(25);
  });
});

afterAll(() => {
  if (!globalThis.process) return;
  if (alterTz === undefined) delete globalThis.process.env.TZ;
  else globalThis.process.env.TZ = alterTz;
});
