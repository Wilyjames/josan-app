// A1 24.12 — l'écran et la porte : l'Einsatzleitung tient et clôt SES leçons, pas celles des autres ; clé AUS : comme avant. Données inventées.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const { Z } = vi.hoisted(() => ({ Z: { an: true, kv: {}, konto: "konto-1" } }));
vi.mock("../../lib/schalterKarte.js", async (orig) => { const o = await orig(); return { ...o, schalterAn: (k) => (k === "erfahrung:lehren_eigene_1224" ? Z.an : o.schalterAn(k)) }; });
vi.mock("../../lib/storage.js", async (orig) => { const o = await orig(), klon = (x) => (x == null ? x : structuredClone(x));
  return { ...o, frischGelesen: () => true, sGet: async (k, d) => klon(k in Z.kv ? Z.kv[k] : d), sSet: async (k, v) => { Z.kv[k] = klon(v); return true; },
    seriellesRepository: (_k, roh, { wache, nurLesen = [] } = {}) => Object.fromEntries(Object.entries(roh).map(([n, f]) => [n, async (...a) => { const nein = !nurLesen.includes(n) && wache ? wache(n) : null; if (nein) throw new Error(nein); return f(...a); }])) }; });
vi.mock("../../modules/notifications/repository.js", async (orig) => ({ ...(await orig()), notificationsRepository: { sende: async () => {} } }));
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { lehrenRepository } from "../../lib/erfahrung/repository.js";
import { darfLehre, nurEigeneLehren } from "../../lib/erfahrung/lehrenEigen1224.js";

const neu = (text) => ({ text, bereich: "ln", geltung: { kunde: "Beispielbahn" }, quelle: { verlaufIds: ["v1"], dokumente: [] } });
const als = (drole, konto) => { Z.konto = konto; setVerlaufAkteur({ name: `Person ${drole}`, rolle: drole, drole }); };
beforeEach(() => { Z.an = true; Z.kv = { "state:lehren": [] }; globalThis.window = globalThis.window || {}; Z.alt = window.storage; window.storage = { ...(window.storage || {}), kontoId: () => Z.konto }; });
afterEach(() => { window.storage = Z.alt; setVerlaufAkteur(null); });

describe("Eigene Lehren", () => {
  it("clé AN : elle tient, clôt et rouvre la sienne ; celle d'un autre dit Nein, sans écrire", async () => {
    als("teamleiter", "konto-t"); const t = (await lehrenRepository.lehreSchreiben(neu("Fremde Lehre"))).lehre;
    als("einsatzleiter", "konto-e"); expect(nurEigeneLehren()).toBe(true);
    const e = (await lehrenRepository.lehreSchreiben(neu("Meine Lehre"))).lehre;
    expect([darfLehre(e), darfLehre(t)]).toEqual([true, false]);
    expect((await lehrenRepository.lehreSchliessen({ id: e.id, grund: "überholt" })).art).toBe("geschlossen");
    expect((await lehrenRepository.lehreWiederoeffnen({ id: e.id, grund: "doch" })).art).toBe("wiedergeoeffnet");
    const vor = JSON.stringify(Z.kv); expect((await lehrenRepository.lehreSchliessen({ id: t.id, grund: "nein" })).refus.code).toBe("nicht_eigene"); expect(JSON.stringify(Z.kv)).toBe(vor);
    als("teamleiter", "konto-t"); expect((await lehrenRepository.lehreSchliessen({ id: e.id, grund: "Leitung" })).art).toBe("geschlossen");
  });
  it("clé AUS, ou un profil sans le droit : la porte refuse comme avant ; aucune trace de compte dans la leçon", async () => {
    Z.an = false; als("einsatzleiter", "konto-e"); await expect(lehrenRepository.lehreSchreiben(neu("x"))).rejects.toThrow(/Keine Berechtigung/);
    als("teamleiter", "konto-t"); expect("autorKonto" in (await lehrenRepository.lehreSchreiben(neu("y"))).lehre).toBe(false);
    Z.an = true; als("lnb", "konto-l"); await expect(lehrenRepository.lehreSchreiben(neu("z"))).rejects.toThrow(/Keine Berechtigung/);
    als("einsatzleiter", null); await expect(lehrenRepository.lehreSchreiben(neu("ohne Konto"))).rejects.toThrow(/Keine Berechtigung/);
  });
});
