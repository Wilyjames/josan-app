// ============================================================
//  Planspiel 1215 · H2 — banc du geste « Wie selbstständig bei diesem Signal » (autonomie.js). Données inventées.
//  REPRISE 16.12. (Chefin) : la Stufe 1–5 d'UNE ligne du catalogue, par reglerPorten().autonomieSetzen (le setter réel).
//  LE DROIT SERVEUR GAGNE : zwilling_autonomie_setzen n'accepte que la Geschäftsführung (42501). Un rpc simulé tient
//  la place du serveur : aucune base, aucun réseau.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../../../lib/verlauf.js", () => ({ logEreignis: vi.fn(async () => {}), verlaufAkteur: () => ({ name: "Person A", drole: "chefin" }) }));

import { reglerPorten, REFUS } from "../../../zwillingRegler/etape7/stand.js";
import * as autonomie from "../autonomie.js";
import { geste, zuordnen } from "../index.js";

const LESEN = { darf_autonomie: true, zeilen: [
  { id: "a1", d: "planung", m: "einsatz", art: "aktion", stufe: 2, grenze: 4, gesetzt: false, verlauf: { ausgefuehrt: 0, korrigiert: 0, fehler: 0, erlaubt: 2 } },
  { id: "g1", d: "geld", m: "rechnung", art: "aktion", stufe: 2, grenze: 3, gesetzt: false, verlauf: { erlaubt: 2 } },
  { id: "l1", d: "personal", m: "lohn", art: "aktion", stufe: 1, grenze: 1, gesetzt: false, verlauf: { erlaubt: 2 } },
] };
const CHEFIN = { profil: "chefin", rechte: { autonomieDarf: true } };

/** Un serveur simulé : zwilling_autonomie_setzen avec les refus nommés de la migration. */
function rpcSimuliert({ als = "chefin" } = {}) {
  const stand = new Map(LESEN.zeilen.map((z) => [z.id, { ...z }]));
  const fehler = (code) => { const e = new Error(code); e.code = code; throw e; };
  const rpc = vi.fn(async (name, args) => {
    if (name === "zwilling_autonomie_lesen") return { zeilen: [...stand.values()].map((z) => ({ ...z })), darf_autonomie: als === "chefin" };
    if (name !== "zwilling_autonomie_setzen") fehler("42883");
    if (als !== "chefin") fehler("42501");
    const z = stand.get(args.p_id);
    if (!z || !Number.isInteger(args.p_stufe) || args.p_stufe < 1 || args.p_stufe > 5) fehler("22023");
    if (args.p_stufe === 5) fehler("0A000");
    if (args.p_stufe > z.grenze) fehler("23514");
    if (args.p_stufe > 2 && args.p_stufe > z.stufe && args.p_stufe > z.verlauf.erlaubt) fehler("23P01");
    const vorher = z.stufe; z.stufe = args.p_stufe; z.gesetzt = true;
    return { id: z.id, stufe: z.stufe, vorher, grenze: z.grenze };
  });
  return { rpc, porten: reglerPorten(rpc), stand };
}

beforeEach(() => { vi.clearAllMocks(); });

describe("autonomie · le tableau", () => {
  it("geste « autonomie », chefin seule, recht autonomieDarf ; clé autonomie.<katalogId>", () => {
    const g = geste("autonomie");
    expect(g).toBeTruthy();
    expect(g.rechte).toMatchObject({ profile: ["chefin"], recht: "autonomieDarf" });
    expect(g.rpc).toEqual(["zwilling_autonomie_setzen"]);
    expect(zuordnen("autonomie.75626bf8d8").geste.id).toBe("autonomie");
    expect(zuordnen("autonomie.lohn.75626bf8d8").grau.id).toBe("lohn");
  });
});

describe("autonomie · darf (der Server gewinnt : nur die Geschäftsführung)", () => {
  it("Geschäftsführung mit darf_autonomie : ja ; ohne : nein", () => {
    expect(autonomie.darf("chefin", { autonomieDarf: true })).toBe(true);
    expect(autonomie.darf("chefin", { autonomieDarf: false })).toBe(false);
    expect(autonomie.darf("chefin", {})).toBe(false);
  });
  it("Administrator und alle anderen : nein, auch mit geliehenem Recht", () => {
    for (const p of ["master", "teamleiter", "einsatzleiter", "lohn", "qm"]) expect(autonomie.darf(p, { autonomieDarf: true }), p).toBe(false);
  });
});

describe("autonomie · probe schreibt nichts", () => {
  it("Stufe 2 → 1 : der Satz, keine Porte, kein rpc", () => {
    const { rpc } = rpcSimuliert();
    const r = autonomie.probe({ id: "a1", stufe: 1 }, { lesen: LESEN });
    expect(r).toMatchObject({ ok: true, geschrieben: false, vorher: 2, nachher: 1, grenze: 4 });
    expect(r.satz).toBe("Probe · nichts wird gespeichert: Stufe 2 · Vorschlagen → Stufe 1 · Informieren");
    expect(rpc).not.toHaveBeenCalled();
  });
  it("die Lesung selbst als quellen (porten.quellen.autonomie) ; nicht gelesen → « nicht gelesen »", () => {
    expect(autonomie.probe({ id: "a1", stufe: 3 }, LESEN)).toMatchObject({ ok: true, vorher: 2, nachher: 3 });
    expect(autonomie.probe({ id: "a1", stufe: 3 }, {}).satz).toBe("Probe · nichts wird gespeichert: nicht gelesen → Stufe 3 · Nach Ja ausführen");
  });
  it("über der Grenze (23514), Stufe 5 (0A000), gleiche Stufe, Lohn : abgelehnt", () => {
    expect(autonomie.probe({ id: "g1", stufe: 4 }, LESEN).nein).toBe(REFUS["23514"]);
    expect(autonomie.probe({ id: "a1", stufe: 5 }, LESEN).nein).toBe(REFUS["0A000"]);
    expect(autonomie.probe({ id: "a1", stufe: 2 }, LESEN).nein).toBe("Diese Stufe gilt schon.");
    expect(autonomie.probe({ id: "l1", stufe: 2 }, LESEN).nein).toBe("Lohn bleibt immer bei dir: immer Stufe 1.");
    expect(autonomie.probe({ id: "a1", stufe: 0 }, LESEN).ok).toBe(false);
    expect(autonomie.probe({ id: "a 1", stufe: 1 }, LESEN).ok).toBe(false);
  });
});

describe("autonomie · ja ruft reglerPorten().autonomieSetzen wie die Regler-Seite", () => {
  it("chefin : zwilling_autonomie_setzen { p_id, p_stufe, p_grund null } ; danach liest die Lesung die neue Stufe", async () => {
    const { rpc, porten } = rpcSimuliert();
    const r = await autonomie.ja({ id: "a1", stufe: 1 }, { ...CHEFIN, porten, lesen: LESEN });
    expect(r).toEqual({ id: "a1", stufe: 1, vorher: 2, grenze: 4 });
    expect(rpc).toHaveBeenCalledWith("zwilling_autonomie_setzen", { p_id: "a1", p_stufe: 1, p_grund: null });
    const neu = await porten.autonomieLesen();
    expect(neu.zeilen.find((z) => z.id === "a1").stufe).toBe(1);
  });
  it("Administrator : 42501 lokal, kein Aufruf", async () => {
    const { rpc, porten } = rpcSimuliert();
    const r = await autonomie.ja({ id: "a1", stufe: 1 }, { profil: "master", rechte: { autonomieDarf: true }, porten, lesen: LESEN });
    expect(r).toMatchObject({ fehler: true, code: "42501", lokal: true });
    expect(autonomie.neinText(r)).toBe("Nur die Geschäftsführung stellt das ein.");
    expect(rpc).not.toHaveBeenCalled();
  });
  it("über der Grenze : 23514 lokal, kein Aufruf", async () => {
    const { rpc, porten } = rpcSimuliert();
    const r = await autonomie.ja({ id: "g1", stufe: 4 }, { ...CHEFIN, porten, lesen: LESEN });
    expect(r).toMatchObject({ fehler: true, code: "23514", lokal: true });
    expect(autonomie.neinText(r)).toBe(REFUS["23514"]);
    expect(rpc).not.toHaveBeenCalled();
  });
  it("Ablehnung des Servers → refusText : 23514 (Lesung veraltet), 42501 (Recht entzogen), 23P01", async () => {
    const s1 = rpcSimuliert();
    const r1 = await autonomie.ja({ id: "g1", stufe: 4 }, { ...CHEFIN, porten: s1.porten, lesen: null });   // ohne Lesung : der Server urteilt
    expect(r1).toEqual({ fehler: true, code: "23514" });
    expect(autonomie.neinText(r1)).toBe("Diese Stufe liegt über der Grenze dieser Zeile.");
    const s2 = rpcSimuliert({ als: "master" });
    const r2 = await autonomie.ja({ id: "a1", stufe: 1 }, { ...CHEFIN, porten: s2.porten, lesen: LESEN });
    expect(r2).toEqual({ fehler: true, code: "42501" });
    expect(autonomie.neinText(r2)).toBe("Dafür fehlt dir das Recht — die Leitung stellt das ein.");
    const r3 = await autonomie.ja({ id: "a1", stufe: 3 }, { ...CHEFIN, porten: rpcSimuliert().porten, lesen: LESEN });
    expect(autonomie.neinText(r3)).toBe(REFUS["23P01"]);
  });
});
