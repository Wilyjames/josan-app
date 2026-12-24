// MA-2 · 24.12.2026 — les défauts trouvés en lisant les fichiers de paie récents. Monde inventé.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { welt, platte, ladeStorage } from "../../../__tests__/h2/_fusion-welt.js";
import { betraegeGeaendert, geaendertText } from "../lohnStandGeaendert.js";
import { lohnStandText } from "../lohnStand.js";
import { lohnKette } from "../kette1223/kette.js";

const MONAT = "2026-11", K = "state:lohnfreigabe";
describe("la cloche « Lohn freigegeben » ne se perd pas", () => {
  let W, S, WA, SF, kaputt, sendenKaputt, lesenKaputt, glocken;
  beforeEach(async () => {
    W = welt(); const P = platte(); kaputt = sendenKaputt = lesenKaputt = false; glocken = [];
    for (const f of ["set", "setIfVersion"]) { const alt = W.teamSpeicher[f]; if (alt) W.teamSpeicher[f] = async (k, ...a) => { if (kaputt && k === K) throw Object.assign(new Error("Störung"), { status: 503 }); return alt(k, ...a); }; }
    S = await ladeStorage(W, P);
    vi.doMock("../../../lib/leseFehler.js", async (o) => { const e = await o(); return { ...e, leseFehlerFuer: (k) => (lesenKaputt && [].concat(k).includes(K) ? { key: K } : e.leseFehlerFuer(k)) }; });
    vi.doMock("../../notifications/repository.js", async (o) => ({ ...(await o()), notificationsRepository: { sende: async (n) => { glocken.push(n.id); }, sendeAlle: async (l) => { if (sendenKaputt) throw new Error("Netz"); glocken.push(...l.map((n) => n.id)); }, zurueckziehen: async () => {}, zurueckziehenAlle: async () => {} } }));
    vi.doMock("../../../lib/verlauf.js", async (o) => ({ ...(await o()), logEreignis: async () => {} }));
    SF = await import("../sammelfreigabe.js"); WA = await import("../freigabeWartet.js");
    W.legeAn("app:stammdaten", { mitarbeiter: [] }); W.legeAn("state:monatsabschluss", {}); W.legeAn(K, {}); W.legeAn("state:lohnklaerung", []);
  }, 60000);
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.doUnmock("../../../lib/leseFehler.js"); vi.resetModules(); });
  const wartend = async () => {
    kaputt = true;
    const res = { rows: [{ name: "Anna Test", maId: "a", brutto: 640, rows: [], count: 1 }] };
    expect((await SF.lohnSammelRepository.sammelFreigeben({ monat: MONAT, kandidaten: [{ name: "Anna Test", mitarbeiterId: "a" }], drole: "lohn", akteur: "L", lohnRes: res })).wartet).toBe(true);
    kaputt = false; await S.ausstandSenden(); vi.useFakeTimers();
  };
  for (const [name, an, aus] of [["l'envoi tombe", () => { sendenKaputt = true; }, () => { sendenKaputt = false; }], ["la lecture tombe", () => { lesenKaputt = true; }, () => { lesenKaputt = false; }]])
    it(`${name} : elle repart plus tard, une seule fois, et la ligne n'est plus en attente`, async () => {
      await wartend(); an(); await WA.freigabeGlockenNachholen();
      expect(glocken).toEqual([]); expect(WA.freigabeWartetStand()).toBe("");
      aus(); await vi.advanceTimersByTimeAsync(31000); expect(glocken).toHaveLength(1);
      await vi.advanceTimersByTimeAsync(120000); expect(glocken).toHaveLength(1);
    });
  it("en panne pour longtemps : dix essais, puis elle reste gardée pour la prochaine ouverture", async () => {
    await wartend(); sendenKaputt = true; await WA.freigabeGlockenNachholen(); await vi.advanceTimersByTimeAsync(30 * 60000);
    expect(glocken).toEqual([]); expect(localStorage.getItem("ausstand:lohnfreigabe_zeilen")).toContain("lohn-freigabe");
  });
});

it("Brutto changé, versement égal : la phrase montre le Brutto, jamais « 640 → 640 »", () => {
  const id = (A) => A.maId, a = { maId: "a", name: "Anna", brutto: 700, auszahlung: 640 };
  expect(geaendertText(betraegeGeaendert([a], [{ ...a, brutto: 740 }], id), (x) => `${x} €`)).toBe("Anna: Brutto 700 € → 740 €");
});
it("l'heure de la dernière lecture est celle de Berlin, quel que soit l'appareil", () => {
  const alt = process.env.TZ; process.env.TZ = "America/New_York";
  try { expect(lohnStandText(Date.UTC(2026, 11, 24, 0, 5))).toContain("24.12.2026 um 01:05 Uhr"); } finally { process.env.TZ = alt; }
});

describe("la chaîne du mois : deux personnes du même nom", () => {
  const sd = { mitarbeiter: [{ id: "a", name: "Max Test" }, { id: "b", name: "Max Test" }] };
  const D = (mehr) => ({ darf: true, sd, jePerson: true, abschluss: {}, freigaben: {}, exporte: [], klaerungen: [], antraege: [], res: { rows: [{ name: "Max Test", maId: "a", brutto: 1, auszahlung: 1 }, { name: "Max Test", maId: "b", brutto: 2, auszahlung: 2 }] }, abrechnungen: [], kraftstoffOffen: [], fuhrparkOffen: [], ...mehr });
  const von = (d, id) => lohnKette(d, { monat: MONAT, heute: "2026-12-10", profil: "lohn" }).schritte.find((s) => s.id === id);
  it("la fiche de paie de l'un ne compte pas pour l'autre ; sans maId, le nom compte comme avant", async () => {
    vi.resetModules();
    expect(von(D({ abrechnungen: [{ monat: MONAT, maId: "b", name: "Max Test" }] }), "abrechnung").personen.map((p) => p.maId)).toEqual(["a"]);
    expect(von(D({ abrechnungen: [{ monat: MONAT, name: "Max Test" }] }), "abrechnung").zahl).toBe(0);
    expect(von(D({ abrechnungen: [{ monat: MONAT, maId: "ancienne-fiche", name: "Max Test" }] }), "abrechnung").zahl).toBe(0);
  });
  it("une retenue ouverte chez l'un n'arrête pas l'autre", () => {
    const p = von(D({ kraftstoffOffen: [{ maId: "b", maName: "Max Test", betrag: 5 }] }), "freigabe").personen;
    expect(p.find((x) => x.maId === "b").text).toBe("noch etwas offen"); expect(p.find((x) => x.maId === "a").text).not.toBe("noch etwas offen");
  });
});

describe("ce que la chaîne lit : une retenue Kraftstoff d'un mois passé, jamais décidée", () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
  it("elle attend encore dans le mois suivant, comme à l'écran Abzüge ; un mois à venir et une retenue tranchée n'attendent pas", async () => {
    vi.resetModules(); const W = welt(); await ladeStorage(W, platte());
    const l = (id, monat, status = "vorgeschlagen") => ({ id, maId: "a", maName: "Anna Test", monat, status, betrag: 10, createdAt: "2026-10-05T10:00:00Z" });
    W.legeAn("app:stammdaten", { mitarbeiter: [{ id: "a", name: "Anna Test" }], baustellen: [] });
    W.legeAn("state:fuelreq", { anfragen: [], bewegungen: [], lohnabzuege: [l("alt", "2026-10"), l("jetzt", "2026-11"), l("kommt", "2026-12"), l("fertig", "2026-10", "bestaetigt")] });
    const { lohnKetteLesen } = await import("../kette1223/lesen.js");
    const D = await lohnKetteLesen({ monat: "2026-11", profil: "lohn", heute: "2026-12-10", welt: { weeks: [], stammdaten: { mitarbeiter: [{ id: "a", name: "Anna Test" }], baustellen: [] } } });
    expect(D.darf).toBe(true); expect(D.kraftstoffOffen.map((x) => x.id).sort()).toEqual(["alt", "jetzt"]);
  }, 60000);
});
