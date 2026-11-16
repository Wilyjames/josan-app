// ============================================================
//  14.11.2026 · LAUF 4 / 41 (DIAG) — LE MOTIF EST DÛ À LA PORTE, ET LA PORTE LE REFUSE.
//
//  codeWiderspruch tranché le 14.11 : le registre du Gate Sweep dit « MISSING REASON :
//  ohne, G0 » pour urlaubKuerzungRepository.entscheiden — « cette porte ne défait rien,
//  aucun motif ne lui est dû ». La source dit le contraire : kuerzungFehler
//  (urlaubKuerzung.js:57) refuse sans motif, et la porte l'atteint par kuerzungEintragen
//  (l.68, throw l.69). Le G0 est un défaut de PORTÉE de l'instrument, qui ne lit que le
//  validateur APPELÉ dans le corps de la porte : la sœur zuruecknehmen, qui porte son
//  refus à l.85, est jugée verte (l.53). Même maison, même texte d'erreur, deux verdicts.
//
//  Ce banc joue le geste, il ne raisonne pas : clé AN, droit lohn, mois ouvert, et le
//  motif retiré de trois façons. Mesuré le 14.11 : 5 clauses vertes ; mutant, la seule
//  ligne 57 retirée, les 3 clauses du refus tombent (« promise resolved ») — la porte
//  accepte et écrit. La ligne 57 est donc seule juge.
//
//  Fiche : scripts/v10/lauf4/kontrollen.mjs, bloc « grund » de la porte.
//  Mocks repris du banc voisin b5-entscheidung.test.js (magasin et Verlauf en mémoire,
//  aucun réseau). Données inventées (m01).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const MAG = new Map();
vi.mock("../../../../lib/storage.js", async (orig) => ({ ...(await orig()),
  sGet: async (k, d) => (MAG.has(k) ? structuredClone(MAG.get(k)) : d),
  sSet: async (k, v) => { MAG.set(k, structuredClone(v)); return true; },
  sSeriell: async (_k, fn) => fn(),
}));
const SPUR = [];
vi.mock("../../../../lib/verlauf.js", async (orig) => ({ ...(await orig()),
  logEreignis: async (e) => { SPUR.push(e); },
  zugriffVerweigert: async (e) => { SPUR.push({ aktion: "zugriff_verweigert", ...e }); },
}));
const ZU = new Set();
vi.mock("../../../abschluss/repository.js", () => ({ abschlussRepository: { istGeschlossen: async (m) => ZU.has(m) } }));

import { urlaubKuerzungEntscheidungSetzen, URLAUB_KUERZUNG_KEY } from "../../urlaubKuerzung.js";
import { urlaubKuerzungRepository } from "../../urlaubKuerzungRepository.js";

const A = { maId: "m01", name: "Mitarbeiter 1", jahr: 2026, monat: "2026-12", vorschlag: { tage: 2, kuerzung: 0.5 },
  entscheidung: "anwenden", tage: 0.5, anspruch: 30, drole: "lohn", akteur: "Lohnbuchhaltung" };

beforeEach(() => { MAG.clear(); SPUR.length = 0; ZU.clear(); urlaubKuerzungEntscheidungSetzen(true); });
afterEach(() => urlaubKuerzungEntscheidungSetzen(null));

describe("MISSING REASON joué à la porte", () => {
  it("sans motif : refus « Grund ist Pflicht », rien d'écrit, aucune trace d'écriture", async () => {
    await expect(urlaubKuerzungRepository.entscheiden({ ...A, grund: "" })).rejects.toThrow("Grund ist Pflicht");
    expect(MAG.has(URLAUB_KUERZUNG_KEY), "le magasin reste vide").toBe(false);
    expect(SPUR.filter((e) => e.aktion === "urlaubkuerzung_entschieden")).toHaveLength(0);
  });
  it("motif de blancs seuls : même refus (clean)", async () => {
    await expect(urlaubKuerzungRepository.entscheiden({ ...A, grund: "   " })).rejects.toThrow("Grund ist Pflicht");
    expect(MAG.has(URLAUB_KUERZUNG_KEY)).toBe(false);
  });
  it("motif absent du tout (clé non passée) : même refus", async () => {
    await expect(urlaubKuerzungRepository.entscheiden({ ...A })).rejects.toThrow("Grund ist Pflicht");
    expect(MAG.has(URLAUB_KUERZUNG_KEY)).toBe(false);
  });
  it("TÉMOIN — le même geste AVEC motif écrit : seul le motif fait la différence", async () => {
    const e = await urlaubKuerzungRepository.entscheiden({ ...A, grund: "LAUF 4, essai : unbezahlter Urlaub, Kürzung angewendet" });
    expect(e).toMatchObject({ entscheidung: "anwenden", tage: 0.5, status: "gilt" });
    expect(MAG.has(URLAUB_KUERZUNG_KEY)).toBe(true);
    expect(SPUR.filter((x) => x.aktion === "urlaubkuerzung_entschieden")).toHaveLength(1);
  });
  it("et la reprise aussi exige son motif", async () => {
    await urlaubKuerzungRepository.entscheiden({ ...A, grund: "motif" });
    await expect(urlaubKuerzungRepository.zuruecknehmen({ maId: "m01", jahr: 2026, monat: "2026-12", grund: "", drole: "lohn" }))
      .rejects.toThrow(/Grund ist Pflicht|Grund/);
  });
});
