// P-INNEN-QUELLEN-A · 20.12.2026 — banc des sources Berichte.tbStand et Fuhrpark.fahrten (host/innenQuellen1220.js, clé fix:planspiel_innen_quellen_1220).
// DONNÉES INVENTÉES. Les dépôts sont des doublures sans aucune écriture.
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";

const D = vi.hoisted(() => ({ stand: null, uebersicht: null, leitstand: null, aufrufe: [], fenster: null }));
vi.mock("../../../tagesbericht/repository.js", () => ({
  istFehler: (r) => !!r && typeof r === "object" && typeof r.fehler === "string",
  tagesberichtRepository: { standLesen: async (f) => { D.aufrufe.push("standLesen"); D.fenster = f; return D.stand; } },
}));
vi.mock("../../../fuhrpark/repository.js", () => ({
  FUHRPARK_KEY: "state:fuhrpark",
  fuhrparkRepository: { uebersicht: async () => { D.aufrufe.push("uebersicht"); return D.uebersicht; } },
}));
vi.mock("../../../kraftstoff/repository.js", () => ({
  FUELREQ_KEY: "state:fuelreq",
  kraftstoffRepository: { leitstand: async () => { D.aufrufe.push("leitstand"); return D.leitstand; }, fahrzeuge: async () => [] },
}));
import { innenQuellenJe, INNEN_QUELLEN_SCHALTER } from "../innenQuellenJe.js";
import { JE_QUELLEN_1220, QUELLEN_1220_SCHALTER, standFenster, fahrtenSummen } from "../innenQuellen1220.js";
import { leseFehlerMelden, leseFehlerFrei } from "../../../../lib/leseFehler.js";

const STAND = { heute: "2026-12-20", personen: [{ profil_id: "p1", soll: 5, erfasst: 3, offen: ["2026-12-16"], letzter_tag: "2026-12-15", email: "x@y.z" }] };
const UEB = { fahrzeuge: [{ id: "f1", kennzeichen: "B-JS 101" }], zuordnungen: [], versicherungen: [] };
const LEIT = { anfragen: [{ id: "a1", fahrzeugId: "f1", status: "angenommen", createdAt: "2026-12-16T08:00:00Z", name: "Person A", km: 12, betrag: 5 }], lohnabzuege: [{ betrag: 9 }] };
const nur = (...an) => (k) => an.includes(k);
const AN = nur(INNEN_QUELLEN_SCHALTER, QUELLEN_1220_SCHALTER);
const basis = () => ({ karte: {} });
const BER = { ANSICHTEN: ["berichte", "ln"] }, FUH = { ANSICHTEN: ["fzliste"] };
afterEach(() => { D.stand = D.uebersicht = D.leitstand = D.fenster = null; D.aufrufe.length = 0; leseFehlerFrei("state:fuhrpark"); leseFehlerFrei("state:fuelreq"); });

describe("P-INNEN-QUELLEN-A : Berichte.tbStand", () => {
  it("AUS (clé 1220 ou porte 1218) : le même objet, rien n'est lu", async () => {
    D.stand = STAND; const b = basis();
    expect(await innenQuellenJe("berichte", b, { an: nur(INNEN_QUELLEN_SCHALTER), rechte: ["berichte"], mod: BER })).toBe(b);
    expect(await innenQuellenJe("berichte", b, { an: nur(QUELLEN_1220_SCHALTER), rechte: ["berichte"], mod: BER })).toBe(b);
    expect(D.aufrufe).toEqual([]);
  });
  it("AN : lu, fenêtre ≤ 62 jours, heure de lecture posée", async () => {
    D.stand = STAND;
    const q = await innenQuellenJe("berichte", basis(), { an: AN, rechte: ["berichte"], mod: BER, jetzt: () => "T" });
    expect(q.tbStand).toEqual(STAND); expect(q.quellenAm.tbStand).toBe("T");
    expect(D.aufrufe).toEqual(["standLesen"]);
    expect((Date.parse(D.fenster.bis) - Date.parse(D.fenster.von)) / 864e5).toBeLessThanOrEqual(62);
  });
  it("fenêtre : lundi −28 j → dimanche de la semaine du jour (Berlin)", () => {
    expect(standFenster(new Date("2026-12-20T10:00:00Z"))).toEqual({ von: "2026-11-16", bis: "2026-12-20" });
    expect(standFenster(new Date("2026-12-14T00:30:00Z"))).toEqual({ von: "2026-11-16", bis: "2026-12-20" });
  });
  it("tombé (fehler, rien, pas de liste) ou sans la vue « berichte » → « nicht gelesen » (source non posée)", async () => {
    for (const s of [{ fehler: "x" }, null, { personen: "x" }]) {
      D.stand = s;
      const q = await innenQuellenJe("berichte", basis(), { an: AN, rechte: ["berichte"], mod: BER });
      expect("tbStand" in q).toBe(false);
    }
    D.stand = STAND; D.aufrufe.length = 0;
    const q = await innenQuellenJe("berichte", basis(), { an: AN, rechte: ["ln"], mod: BER });
    expect("tbStand" in q).toBe(false); expect(D.aufrufe).toEqual([]);
  });
});

describe("P-INNEN-QUELLEN-A : Fuhrpark.fahrten", () => {
  it("AUS : le même objet, rien n'est lu", async () => {
    D.uebersicht = UEB; D.leitstand = LEIT; const b = basis();
    // porte 1218 seule : la lecture d'avant (uebersicht) ; ni fahrten ni Leitstand (la clé 1220 n'est pas là)
    const q = await innenQuellenJe("fuhrpark", b, { an: nur(INNEN_QUELLEN_SCHALTER), rechte: ["fzliste"], mod: FUH });
    expect("fahrten" in q).toBe(false); expect(D.aufrufe).toEqual(["uebersicht"]);
    D.aufrufe.length = 0;
    expect(await innenQuellenJe("fuhrpark", b, { an: nur(QUELLEN_1220_SCHALTER), rechte: ["fzliste"], mod: FUH })).toBe(b);
    expect(D.aufrufe).toEqual([]);
  });
  it("AN : sommes par véhicule seulement (ni trajets, ni nom, ni paie)", async () => {
    D.uebersicht = UEB; D.leitstand = LEIT;
    const q = await innenQuellenJe("fuhrpark", basis(), { an: AN, rechte: ["fzliste"], mod: FUH });
    expect(q.fahrten).toHaveLength(1); expect(q.fahrten[0].fahrzeug).toEqual({ id: "f1" }); expect(q.fahrten[0].summe.anzahl).toBe(1); expect(Object.keys(q.fahrten[0]).sort()).toEqual(["fahrzeug", "summe"]);
    const s = JSON.stringify(q.fahrten);
    for (const w of ["Person A", "lohnabzuege", "B-JS", "fahrten\":["]) expect(s).not.toContain(w);
    expect(D.aufrufe).toContain("leitstand"); expect(D.aufrufe.every((x) => ["leitstand", "uebersicht"].includes(x))).toBe(true);
  });
  it("tombé : uebersicht ou leitstand illisible, ou state:fuhrpark / state:fuelreq tombée → « nicht gelesen »", async () => {
    for (const [u, l] of [[null, LEIT], [UEB, null], [{ fahrzeuge: "x" }, LEIT], [UEB, { anfragen: "x" }]]) {
      D.uebersicht = u; D.leitstand = l;
      expect("fahrten" in (await innenQuellenJe("fuhrpark", basis(), { an: AN, rechte: ["fzliste"], mod: FUH }))).toBe(false);
    }
    D.uebersicht = UEB; D.leitstand = LEIT;
    for (const k of ["state:fuhrpark", "state:fuelreq"]) {
      leseFehlerMelden(k, new Error("503"));
      expect("fahrten" in (await innenQuellenJe("fuhrpark", basis(), { an: AN, rechte: ["fzliste"], mod: FUH }))).toBe(false);
      leseFehlerFrei(k);
    }
  });
  it("sans la vue du lecteur : rien n'est lu ; fahrtenSummen refuse ce qui n'est pas une liste", async () => {
    D.uebersicht = UEB; D.leitstand = LEIT; const b = basis();
    expect(await innenQuellenJe("fuhrpark", b, { an: AN, rechte: ["material"], mod: FUH })).toBe(b);
    expect(D.aufrufe).toEqual([]);
    expect(fahrtenSummen(null)).toBe(null);
  });
});

describe("P-INNEN-QUELLEN-A : le fichier", () => {
  it("lecture seule, aucune paie, aucun Projekte ; entrées présentes", () => {
    expect(Object.keys(JE_QUELLEN_1220.berichte)).toEqual(["tbStand"]);
    expect(Object.keys(JE_QUELLEN_1220.fuhrpark)).toEqual(["fahrten"]);
    const src = fs.readFileSync(path.resolve(__dirname, "../innenQuellen1220.js"), "utf8");
    const code = src.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
    expect(code).not.toMatch(/lohn\//i); expect(code).not.toMatch(/projekte/i);
    expect(code).not.toMatch(/sSet|sEntfernen|\.rpc\(|insert|update\(|upsert|delete\(/);
    expect(code).not.toMatch(/materialRepository/);
    expect([...new Set([...code.matchAll(/tagesberichtRepository\.([a-zA-Z]+)/g)].map((m) => m[1]))]).toEqual(["team", "standLesen"]);   // + team (P-INNEN-LIEN-MA : Mitarbeiter.tagesberichte, lecture)
    expect([...new Set([...code.matchAll(/fuhrparkRepository\.([a-zA-Z]+)/g)].map((m) => m[1]))]).toEqual(["uebersicht"]);
  });
});

// ---- Mitarbeiter.antraege (P-INNEN-QUELLEN-A, lot 2) ----
import { antraegeFlach } from "../innenQuellen1220.js";
describe("P-INNEN-QUELLEN-A : Mitarbeiter.antraege", () => {
  it("sans la vue « antr » : null, rien n'est lu ; avec : plat, sans motif ni montant ni paie", async () => {
    expect(await JE_QUELLEN_1220.mitarbeiter.antraege({ rechte: ["material"] })).toBe(null);
    expect(await JE_QUELLEN_1220.mitarbeiter.antraege({})).toBe(null);
    const z = antraegeFlach([
      { mitarbeiterId: "m1", name: "Person A", typ: "Urlaub", status: "offen", createdAt: "2026-12-10T08:00:00Z" },
      { mitarbeiterId: "m2", typ: "Schichttausch", status: "genehmigt", createdAt: "2026-12-11" },
      { name: "sans id", typ: "x" },
    ]);
    expect(z).toEqual([{ ma: "m1", art: "Abwesenheit", status: "offen", datum: "2026-12-10" }, { ma: "m2", art: "Schichttausch", status: "genehmigt", datum: "2026-12-11" }]);
    expect(JSON.stringify(z)).not.toMatch(/Urlaub|Person A/);
    expect(antraegeFlach(null)).toBe(null);
  });
  it("la lecture : KV state:sonstige_antraege par sGet, lecture tombée → null", async () => {
    const src = fs.readFileSync(path.resolve(__dirname, "../innenQuellen1220.js"), "utf8");
    expect(src).toContain("sGet(A.ANTRAEGE_KEY");
    const code = src.split("\n").map((l) => l.replace(/\/\/.*$/, "")).join("\n");
    expect(code).not.toMatch(/sonstigeAntraegeRepository/);
  });
});
