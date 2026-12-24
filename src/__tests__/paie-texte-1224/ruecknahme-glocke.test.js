// 24.12.2026 — ce qui a été annoncé à la personne et qu'on reprend lui est dit aussi : Kürzung de l'Urlaub, Sonderfall.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const { MAG, GLOCKE, PANNE } = vi.hoisted(() => ({ MAG: new Map(), GLOCKE: [], PANNE: { an: false } }));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), sGet: async (k, d) => (MAG.has(k) ? structuredClone(MAG.get(k)) : d), sSet: async (k, v) => { MAG.set(k, structuredClone(v)); return true; }, sSeriell: async (_k, fn) => fn() }));
vi.mock("../../lib/verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: async () => {}, zugriffVerweigert: async () => {} }));
vi.mock("../../modules/abschluss/repository.js", () => ({ abschlussRepository: { istGeschlossen: async () => false } }));
vi.mock("../../modules/notifications/repository.js", () => ({ notificationsRepository: { sende: async (n) => { if (PANNE.an) throw new Error("weg"); GLOCKE.push(n); return n; } } }));
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { urlaubKuerzungEntscheidungSetzen, URLAUB_KUERZUNG_KEY } from "../../modules/lohn/urlaubKuerzung.js";
import { urlaubKuerzungRepository as U } from "../../modules/lohn/urlaubKuerzungRepository.js";
import { sonderfallRepository as S } from "../../modules/lohn/sonderfall.js";

const A = { maId: "m1", name: "MA-Probe", jahr: 2026, monat: "2026-12", vorschlag: { tage: 20, kuerzung: 1.84 }, entscheidung: "anwenden", tage: 2, grund: "geprüft", anspruch: 24, drole: "lohn" };
const F = { name: "MA-Probe", maId: "m1", datum: "2026-12-07", grund: "Kurzeinsatz" };
beforeEach(() => { MAG.clear(); GLOCKE.length = 0; PANNE.an = false; urlaubKuerzungEntscheidungSetzen(true); setVerlaufAkteur({ person: "Lora Lohn", drole: "lohn" }); });
afterEach(() => urlaubKuerzungEntscheidungSetzen(null));

describe("la reprise sonne aussi", () => {
  it("Kürzung reprise : la personne l'apprend, avec l'année et les jours", async () => {
    await U.entscheiden(A); await U.zuruecknehmen({ ...A, grund: "Irrtum" });
    expect(GLOCKE).toHaveLength(2); expect(GLOCKE[1]).toMatchObject({ an: "ma:m1", typ: "urlaub_kuerzung", text: "2026: Kürzung zurückgenommen (2 Tag(e))" }); expect(GLOCKE[1].id).not.toBe(GLOCKE[0].id);
  });
  it("Sonderfall levé : la personne l'apprend, avec le jour et le motif ; sans fiche, personne", async () => {
    await S.setzen(F); await S.aufheben({ ...F, grund: "Irrtum" });
    expect(GLOCKE).toHaveLength(2); expect(GLOCKE[1]).toMatchObject({ an: "ma:m1", typ: "lohn_sonderfall" }); expect(GLOCKE[1].text).toMatch(/07\.12\.2026: Sonderfall aufgehoben.*Irrtum/);
    await S.setzen({ ...F, maId: null }); await S.aufheben({ ...F, maId: null, grund: "x" }); expect(GLOCKE).toHaveLength(2);
  });
  it("cloche en panne : la reprise reste écrite", async () => {
    await U.entscheiden(A); await S.setzen(F); PANNE.an = true;
    await U.zuruecknehmen({ ...A, grund: "Irrtum" }); await S.aufheben({ ...F, grund: "Irrtum" });
    expect(MAG.get(URLAUB_KUERZUNG_KEY)["m1|2026"].status).toBe("zurueckgenommen"); expect(await S.alle()).toEqual({});
  });
});
