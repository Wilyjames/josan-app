// ============================================================
//  LOT G 3 (11.11.2026) — LE CLIENT TOLÉRANT des numéros donnés par le serveur
//  (lib/serverNummer.js) et ses trois branchements : Lohn-Klärung (K-…),
//  Nachtrag (N-…), Audit-Mappe (AM-…). Le serveur est une porte feinte ici ;
//  le vrai serveur est joué par nummer-ziehen-pglite.test.js.
//   · interrupteur AUS : AUCUN appel, le numéro local d'avant, à l'octet ;
//   · fonction absente (PGRST202 / 42883) : numéro local, pas de nouvel essai
//     avant dix minutes ;
//   · réseau tombé, refus, réponse « aus », numéro ≤ plancher : numéro local ;
//   · EIN : le numéro du serveur, à la FORME de la maison ; le plancher envoyé
//     est le plus haut numéro vu ; un geste rejoué garde sa demande.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { nummerZiehen, anfrageFuer, anfrageErledigt, _nummernTuerFuerBank, NUMMERN_WIEDER_MS } from "../../lib/serverNummer.js";
import { nachtragNrVergeben, nachtragBoden } from "../../modules/projekte/nachtragNummer.js";
import { naechsteNachtragNr } from "../../modules/projekte/logic.js";
import { fallNummerVergeben, fallNummerErledigt, naechsteNummer } from "../../modules/lohn/klaerung.js";
import { mappeLaufVergeben, mappeLaufBoden } from "../../data/repositories/auditMappe.js";

afterEach(() => { _nummernTuerFuerBank(null); vi.restoreAllMocks(); });
const porte = (antwort, { an = true } = {}) => {
  const appels = [];
  _nummernTuerFuerBank({ an: () => an, rpc: async (name, args) => { appels.push({ name, ...args }); if (antwort instanceof Error) throw antwort; return typeof antwort === "function" ? antwort(args) : antwort; } });
  return appels;
};
const FAELLE = [{ id: "a", nummer: "K-2026-09-013", monat: "2026-09" }, { id: "b", nummer: "K-2026-09-014", monat: "2026-09" }, { id: "c", nummer: "K-2026-08-031", monat: "2026-08" }];

describe("LOT G 3 · lib/serverNummer.js — tolérant avant et après la migration", () => {
  it("interrupteur AUS : aucun appel, null", async () => {
    const appels = porte({ ok: true, nummer: 99 }, { an: false });
    expect(await nummerZiehen({ domaene: "nachtrag", bereich: "p", boden: 2, anfrage: "anfrage-0001" })).toBe(null);
    expect(appels).toEqual([]);
  });
  it("EIN : le numéro du serveur ; les arguments de la fonction", async () => {
    const appels = porte({ ok: true, nummer: 15, wiederholt: false });
    expect(await nummerZiehen({ domaene: "lohnklaerung", bereich: "2026-09", boden: 14, anfrage: "anfrage-0002" })).toBe(15);
    expect(appels).toEqual([{ name: "nummer_ziehen", p_domaene: "lohnklaerung", p_bereich: "2026-09", p_boden: 14, p_anfrage: "anfrage-0002" }]);
  });
  it("fonction absente (code parti avant la migration) : null, et pas de nouvel appel avant dix minutes", async () => {
    for (const code of ["PGRST202", "42883"]) {
      const appels = porte(Object.assign(new Error("Could not find the function public.nummer_ziehen"), { code }));
      const t = 1_000_000;
      expect(await nummerZiehen({ domaene: "nachtrag", bereich: "p", anfrage: "anfrage-0003" }, t)).toBe(null);
      expect(await nummerZiehen({ domaene: "nachtrag", bereich: "p", anfrage: "anfrage-0004" }, t + NUMMERN_WIEDER_MS - 1)).toBe(null);
      expect(appels.length, code).toBe(1);
      await nummerZiehen({ domaene: "nachtrag", bereich: "p", anfrage: "anfrage-0005" }, t + NUMMERN_WIEDER_MS + 1);
      expect(appels.length, code + " : réessayé après dix minutes").toBe(2);
    }
  });
  it("réseau tombé, refus de droit, « aus », réponse vide, numéro ≤ plancher : null, jamais d'exception", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    for (const antwort of [new TypeError("Failed to fetch"), Object.assign(new Error("kein Schreibrecht"), { code: "42501" }), { ok: false, grund: "aus" }, null, { ok: true, nummer: 14 }, { ok: true, nummer: 3 }, { ok: true, nummer: "abc" }, { ok: true, nummer: 15.5 }]) {
      porte(antwort);
      expect(await nummerZiehen({ domaene: "lohnklaerung", bereich: "2026-09", boden: 14, anfrage: "anfrage-0006" })).toBe(null);
    }
  });
  it("la demande d'un geste : même signature → même clé ; aboutie → clé neuve ; au-delà de cinq minutes → clé neuve", () => {
    const a = anfrageFuer("sig-1", 1000);
    expect(anfrageFuer("sig-1", 2000)).toBe(a);
    expect(anfrageFuer("sig-2", 2000)).not.toBe(a);
    anfrageErledigt("sig-1");
    const b = anfrageFuer("sig-1", 3000);
    expect(b).not.toBe(a);
    expect(anfrageFuer("sig-1", 3000 + 5 * 60 * 1000 + 1)).not.toBe(b);
    expect(a.length).toBeGreaterThanOrEqual(8);
  });
});

describe("LOT G 3 · Lohn-Klärung : K-<mois>-NNN", () => {
  it("AUS / repli : exactement le numéro d'avant", async () => {
    porte(null, { an: false });
    expect(await fallNummerVergeben(FAELLE, "2026-09", ["Muster", "", "Grund"])).toBe(naechsteNummer(FAELLE, "2026-09"));
    expect(naechsteNummer(FAELLE, "2026-09")).toBe("K-2026-09-015");
  });
  it("EIN : zone = le mois, plancher = le plus haut du mois, forme de la maison", async () => {
    const appels = porte({ ok: true, nummer: 17 });
    expect(await fallNummerVergeben(FAELLE, "2026-09", ["Muster", "", "Grund"])).toBe("K-2026-09-017");
    expect(appels[0]).toMatchObject({ p_domaene: "lohnklaerung", p_bereich: "2026-09", p_boden: 14 });
  });
  it("EIN : le même cas rejoué (collision → rejeu) porte la même demande ; après l'écriture, une demande neuve", async () => {
    const appels = porte((a) => ({ ok: true, nummer: a.p_boden + 1 }));
    await fallNummerVergeben(FAELLE, "2026-09", ["Muster", "S1", "Grund"]);
    await fallNummerVergeben(FAELLE, "2026-09", ["Muster", "S1", "Grund"]);
    expect(appels[1].p_anfrage).toBe(appels[0].p_anfrage);
    await fallNummerVergeben(FAELLE, "2026-09", ["Anderer", "S1", "Grund"]);
    expect(appels[2].p_anfrage).not.toBe(appels[0].p_anfrage);
    fallNummerErledigt("K-2026-09-015", ["Muster", "S1", "Grund"]);
    await fallNummerVergeben(FAELLE, "2026-09", ["Muster", "S1", "Grund"]);
    expect(appels[3].p_anfrage).not.toBe(appels[0].p_anfrage);
  });
  it("un mois illisible reste « 0000-00 », comme avant", async () => {
    const appels = porte({ ok: true, nummer: 1 });
    expect(await fallNummerVergeben([], "bald", [])).toBe("K-0000-00-001");
    expect(appels[0].p_bereich).toBe("0000-00");
  });
});

describe("LOT G 3 · Nachtrag : N-NNN par projet", () => {
  const N = [{ projektId: "p1", nr: "N-001" }, { projektId: "p1", nr: "N-007" }, { projektId: "p2", nr: "N-001" }];
  it("AUS / repli : exactement le numéro d'avant (nombre + 1)", async () => {
    porte(null, { an: false });
    expect(await nachtragNrVergeben(N, "p1", "anfrage-0010")).toBe(naechsteNachtragNr(N, "p1"));
  });
  it("EIN : le plancher est le plus haut numéro VU (7), pas le nombre (2) — jamais un numéro déjà porté", async () => {
    expect(nachtragBoden(N, "p1")).toBe(7);
    const appels = porte((a) => ({ ok: true, nummer: a.p_boden + 1 }));
    expect(await nachtragNrVergeben(N, "p1", "anfrage-0011")).toBe("N-008");
    expect(appels[0]).toMatchObject({ p_domaene: "nachtrag", p_bereich: "p1", p_boden: 7, p_anfrage: "anfrage-0011" });
  });
  it("un identifiant de projet hors forme : on ne demande pas, numéro local", async () => {
    const appels = porte({ ok: true, nummer: 50 });
    expect(await nachtragNrVergeben([], "projet avec espace", "anfrage-0012")).toBe("N-001");
    expect(appels).toEqual([]);
  });
});

describe("LOT G 3 · Audit-Mappe : AM-<jour>-NNNN", () => {
  const M = [{ id: "AM-20261001-0001" }, { id: "AM-20261015-0005" }];
  it("AUS / repli : le numéro d'avant (nombre + 1)", async () => {
    porte(null, { an: false });
    expect(await mappeLaufVergeben(M, "Audit Herbst")).toBe(3);
  });
  it("EIN : plancher = le plus haut suffixe vu (5), une seule suite (zone vide)", async () => {
    expect(mappeLaufBoden(M)).toBe(5);
    expect(mappeLaufBoden([])).toBe(0);
    const appels = porte((a) => ({ ok: true, nummer: a.p_boden + 1 }));
    expect(await mappeLaufVergeben(M, "Audit Herbst")).toBe(6);
    expect(appels[0]).toMatchObject({ p_domaene: "auditmappe", p_bereich: "", p_boden: 5 });
  });
});
