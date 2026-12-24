// ============================================================
//  14.11.2026 · P1 P36 (t41) — N1 : la décision du Lohnbüro sonne au Mitarbeiter.
//  urlaubKuerzungRepository.entscheiden ne sonnait aucune cloche (gate-sweep NOTIFICATION
//  rot N1). Décision MANUELLE du Lohnmanager (B5), pas le prorata automatique (AD-4).
//  Sous la clé de P36 `lohn:urlaub_kuerzung_entscheidung` : AUS, la porte refuse et rien ne sonne.
//  Données inventées (MA-B5). Aucun réseau.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const MAG = new Map();
vi.mock("../../../../lib/storage.js", async (orig) => ({ ...(await orig()),
  sGet: async (k, d) => (MAG.has(k) ? structuredClone(MAG.get(k)) : d),
  sSet: async (k, v) => { MAG.set(k, structuredClone(v)); return true; },
  sSeriell: async (_k, fn) => fn(),
}));
vi.mock("../../../../lib/verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: async () => {}, zugriffVerweigert: async () => {} }));
vi.mock("../../../abschluss/repository.js", () => ({ abschlussRepository: { istGeschlossen: async () => false } }));
const GLOCKE = [];
const PANNE = { an: false };
vi.mock("../../../notifications/repository.js", () => ({ notificationsRepository: {
  sende: async (n) => { if (PANNE.an) throw new Error("Glocke nicht erreichbar"); GLOCKE.push(n); return n; },
} }));

import { urlaubKuerzungEntscheidungSetzen, kuerzungTage, URLAUB_KUERZUNG_KEY } from "../../urlaubKuerzung.js";
import { urlaubKuerzungRepository } from "../../urlaubKuerzungRepository.js";

const A = { maId: "b5", name: "MA-B5", jahr: 2026, monat: "2026-10", vorschlag: { tage: 20, kuerzung: 1.84 }, entscheidung: "anwenden", tage: 2, grund: "geprüft", anspruch: 24, drole: "lohn", akteur: "Lohnbüro" };
beforeEach(() => { MAG.clear(); GLOCKE.length = 0; PANNE.an = false; });
afterEach(() => urlaubKuerzungEntscheidungSetzen(null));

describe("P36 · N1 — la cloche au Mitarbeiter", () => {
  it("clé AUS (défaut) : refus, aucune cloche", async () => {
    await expect(urlaubKuerzungRepository.entscheiden(A)).rejects.toThrow(/ausgeschaltet/);
    expect(GLOCKE).toEqual([]);
  });
  it("clé AN, « anwenden » : UNE cloche au Mitarbeiter (ma:<maId>), avec l'année et les jours", async () => {
    urlaubKuerzungEntscheidungSetzen(true);
    await urlaubKuerzungRepository.entscheiden(A);
    expect(GLOCKE).toHaveLength(1);
    expect(GLOCKE[0]).toMatchObject({ an: "ma:b5", typ: "urlaub_kuerzung", prioritaet: "info" });
    expect(GLOCKE[0].id).toMatch(/^urlaubkuerzung:b5\|2026:/);
    expect(GLOCKE[0].text).toMatch(/2026/);
    expect(GLOCKE[0].text).toMatch(/2/);
  });
  it("clé AN, « nicht » : la cloche dit qu'aucun jour n'est retiré", async () => {
    urlaubKuerzungEntscheidungSetzen(true);
    await urlaubKuerzungRepository.entscheiden({ ...A, entscheidung: "nicht", tage: 0 });
    expect(GLOCKE).toHaveLength(1);
    expect(GLOCKE[0]).toMatchObject({ an: "ma:b5", typ: "urlaub_kuerzung" });
  });
  it("un refus (seconde décision en vigueur) ne sonne pas une seconde fois", async () => {
    urlaubKuerzungEntscheidungSetzen(true);
    await urlaubKuerzungRepository.entscheiden(A);
    await expect(urlaubKuerzungRepository.entscheiden(A)).rejects.toThrow(/zuerst zurücknehmen/);
    expect(GLOCKE).toHaveLength(1);
  });
  it("reprise puis nouvelle décision : la reprise sonne, la nouvelle décision aussi, chacune sous sa clé", async () => {
    urlaubKuerzungEntscheidungSetzen(true);
    await urlaubKuerzungRepository.entscheiden(A);
    await urlaubKuerzungRepository.zuruecknehmen({ maId: "b5", jahr: 2026, monat: "2026-10", grund: "Irrtum", drole: "lohn" });
    await new Promise((r) => setTimeout(r, 2));
    await urlaubKuerzungRepository.entscheiden({ ...A, entscheidung: "nicht", tage: 0, grund: "Vereinbarung" });
    // 24.12 : la reprise sonne aussi (décision, reprise, nouvelle décision), chacune une fois et sous sa propre clé
    expect(GLOCKE).toHaveLength(3);
    expect(new Set(GLOCKE.map((g) => g.id)).size).toBe(3);
    expect(GLOCKE.map((g) => /zurückgenommen/.test(g.text))).toEqual([false, true, false]);
  });
  it("sans maId (vide ou absent) : aucune cloche vers « ma: » ou « ma:undefined », la décision reste écrite", async () => {
    urlaubKuerzungEntscheidungSetzen(true);
    const ohne = { ...A }; delete ohne.maId;
    await expect(urlaubKuerzungRepository.entscheiden(ohne)).resolves.toMatchObject({ status: "gilt", tage: 2 });
    await expect(urlaubKuerzungRepository.entscheiden({ ...A, maId: "", jahr: 2027 })).resolves.toMatchObject({ status: "gilt" });
    expect(GLOCKE).toEqual([]);
    expect(Object.keys(MAG.get(URLAUB_KUERZUNG_KEY))).toHaveLength(2);
  });
  it("une cloche en panne ne défait pas la décision déjà écrite", async () => {
    urlaubKuerzungEntscheidungSetzen(true);
    PANNE.an = true;
    await expect(urlaubKuerzungRepository.entscheiden(A)).resolves.toMatchObject({ status: "gilt", tage: 2 });
    expect(kuerzungTage(MAG.get(URLAUB_KUERZUNG_KEY), "b5", 2026)).toBe(2);
  });
});
