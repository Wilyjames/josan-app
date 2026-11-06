// AUDIT-NOTIFICATIONS · A5 — l'Absage d'un salarié est enregistrée (magasin,
// file hors ligne comprise) mais si SA cloche vers l'Einsatzleitung échoue
// (réseau du chantier), elle est perdue : `melde` (bestaetigung/repository.js:57)
// avale l'erreur dans console.warn, aucune reprise, aucune trace.
// Wortlaut 169 : « la notif d'absage … reçue EN PRIORITÉ par l'Einsatzplanung ».
// ROUGE attendu sur a1f95e4a4.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const faux = vi.hoisted(() => ({ versuche: 0 }));
vi.mock("../../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async () => { faux.versuche += 1; throw new Error("Failed to fetch"); },
    sendeAlle: async () => { faux.versuche += 1; throw new Error("Failed to fetch"); } } };
});

import { MEM, setDemo, sGet } from "../../../../lib/storage.js";
import { bestaetigungRepository, CONF2_KEY } from "../../repository.js";
import { setBestaetigungsTor } from "../../../../lib/woche.js";

const TAG = "31.08-06.09.26";
const MA = "P-AUD-MA";
const leereMem = () => { for (const k of Object.keys(MEM)) delete MEM[k]; };

describe("A5 · une Absage dont la cloche échoue n'est pas perdue en silence", () => {
  beforeEach(() => { leereMem(); setDemo(true); setBestaetigungsTor(null); faux.versuche = 0; });
  afterEach(() => { setDemo(false); leereMem(); });

  it("Absage enregistrée + cloche refusée → une reprise ou une trace existe", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    let wurf = null;
    try {
      await bestaetigungRepository.antwort({ tag: TAG, name: MA, maId: "p-aud", schichtKey: "b0:t0:0",
        status: "abgelehnt", grund: "krank", baustelle: "B1", quelle: "app", ziel: { bi: 0, tag: 0 } });
    } catch (e) { wurf = e; }
    const gewarnt = warn.mock.calls.map((c) => String(c[0])).join(" | ");
    warn.mockRestore();
    const conf2 = await sGet(CONF2_KEY, {});
    const gespeichert = JSON.stringify(conf2).includes("abgelehnt");
    expect(gespeichert, "l'Absage est bien dans le magasin").toBe(true);
    expect(faux.versuche, "la cloche a été tentée").toBeGreaterThan(0);
    // l'écran du salarié ou une file doit le savoir — pas seulement la console
    expect({ wurf: !!wurf, nurConsole: !wurf && /\[bestaetigung\] notification/.test(gewarnt) })
      .toMatchObject({ nurConsole: false });
  });
});
