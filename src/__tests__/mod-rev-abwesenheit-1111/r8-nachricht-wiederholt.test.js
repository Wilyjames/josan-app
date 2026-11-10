// REVUE 1111 · P095-F2 — les bornes de la reprise du message de décision :
// deux refus puis succès → posé une fois ; refus permanent → trois essais, pas
// de boucle ; écriture acceptée du premier coup → un seul essai.
import { describe, it, expect, vi, afterEach } from "vitest";
import { abwesenheitWirkung } from "../../modules/abwesenheit/wirkung.js";

const MA = { id: "MA-R8", name: "Bank, Rita", sprache: "de" };
const data = { stammdaten: { mitarbeiter: [MA], zuschlaege: { feiertage: [] } }, weeks: [] };
const vorher = { id: "K-R8", typ: "krank", name: MA.name, maId: MA.id, status: "eingereicht", von: "2026-11-20", bis: "2026-11-20" };
const postfach = (refus) => { let magasin = []; let n = 0;
  return { n: () => n, liste: () => magasin, set: (f) => { n += 1; if (n <= refus) return Promise.resolve(false); magasin = f(magasin); return Promise.resolve(true); } }; };

afterEach(() => { vi.useRealTimers(); });

describe("P095-F2 · reprise bornée", () => {
  it("deux refus puis succès : le message est posé une fois", async () => {
    vi.useFakeTimers();
    const pf = postfach(2);
    await abwesenheitWirkung({ vorher, nachher: { ...vorher, status: "genehmigt" }, data, akteur: "Bank", setMsgs: pf.set });
    await vi.advanceTimersByTimeAsync(1000);
    expect(pf.n()).toBe(3);
    expect(pf.liste().map((m) => m.id)).toEqual(["abw:K-R8:genehmigt"]);
  });
  it("refus permanent : trois essais, puis on s'arrête", async () => {
    vi.useFakeTimers();
    const pf = postfach(99);
    await abwesenheitWirkung({ vorher, nachher: { ...vorher, status: "genehmigt" }, data, akteur: "Bank", setMsgs: pf.set });
    await vi.advanceTimersByTimeAsync(10000);
    expect(pf.n()).toBe(3);
  });
  it("accepté du premier coup : un seul essai (comme avant)", async () => {
    const pf = postfach(0);
    await abwesenheitWirkung({ vorher, nachher: { ...vorher, status: "genehmigt" }, data, akteur: "Bank", setMsgs: pf.set });
    await new Promise((r) => setTimeout(r, 20));
    expect(pf.n()).toBe(1);
  });
});
