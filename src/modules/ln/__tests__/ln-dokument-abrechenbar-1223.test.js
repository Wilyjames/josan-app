// P4-LN-AUTO (23.12.2026) — un LN document accepté au Postfach dit « abrechenbar » au LN-Management, comme un dépôt papier ; retiré par la Korrektur. DONNÉES INVENTÉES.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
const S = vi.hoisted(() => ({ an: true, gl: [], weg: [] }));
vi.mock("../../../data/backendFlag.js", async (o) => ({ ...(await o()), schalterAn: () => S.an }));
vi.mock("../../notifications/repository.js", () => ({ notificationsRepository: { sende: async (g) => { S.gl.push(g); }, zurueckziehen: async (id) => { S.weg.push(id); } } }));
const { dokumentAbrechenbar, lnDokumentAbrechenbar } = await import("../abrechenbarGlocke.js");

const T = "14.12-20.12.26";
const block = (mehr = {}) => ({ titles: Array(7).fill("P-Baustelle"), days: Array.from({ length: 7 }, () => ({})), ...mehr });
const weeks = (...blocks) => [{ tag: T, monday: "2026-12-14", blocks }];
const DOK = { id: "d1", baustelle: `${T}|0`, baustellen: [`${T}|0`], zeitraum: { von: "2026-12-15", bis: "2026-12-16" }, entscheidungen: [{ art: "angenommen" }] };
const keys = (dok, w, zuordnung) => dokumentAbrechenbar(dok, { weeks: w, zuordnung }).map((x) => x.e.key);
beforeEach(() => { S.an = true; S.gl = []; S.weg = []; });
afterEach(() => vi.restoreAllMocks());

describe("dokumentAbrechenbar", () => {
  it("une entrée par Kasten, au premier jour couvert", () => {
    expect(keys(DOK, weeks(block()))).toEqual([`${T}|0|1`]);
    expect(keys({ ...DOK, baustellen: [`${T}|0`, `${T}|1`] }, weeks(block(), block()))).toEqual([`${T}|0|1`, `${T}|1|1`]);
  });
  it("lundi gardé comme minuit local (Date ou instant ISO) : le même jour, jamais celui d'avant", () => {
    const lokal = new Date(2026, 11, 14);
    for (const monday of [lokal, lokal.toISOString()]) expect(keys(DOK, [{ ...weeks(block())[0], monday }])).toEqual([`${T}|0|1`]);
  });
  it("facture déjà là (numéro au plan, confirmée, RE cochée) → rien ; proposition refusée → la cloche reste", () => {
    const re = block(); re.days[2] = { re: "X" };
    expect(keys(DOK, weeks(block({ rechnr: "RE-1" })))).toEqual([]);
    expect(keys(DOK, weeks(re))).toEqual([]);
    expect(keys(DOK, weeks(block()), { [`${T}|0`]: { nr: "RE-1", bestaetigt: true } })).toEqual([]);
    expect(keys(DOK, weeks(block()), { [`${T}|0`]: { bestaetigt: false, abgelehnt: true } })).toEqual([`${T}|0|1`]);
  });
  it("Kasten absent du plan, sans période, hors semaine → rien d'inventé", () => {
    expect(keys(DOK, [])).toEqual([]); expect(keys({ ...DOK, zeitraum: null }, weeks(block()))).toEqual([]);
    expect(keys({ ...DOK, zeitraum: { von: "2026-12-28", bis: "2026-12-28" } }, weeks(block()))).toEqual([]);
  });
});
describe("lnDokumentAbrechenbar", () => {
  const opt = { weeks: weeks(block()), zuordnungLesen: async () => ({}) };
  it("acceptation → la cloche au LN-Management, même id que le dépôt papier du même jour", async () => {
    await lnDokumentAbrechenbar({ dokument: DOK, annahme: {} }, opt);
    expect(S.gl).toHaveLength(1);
    expect(S.gl[0]).toMatchObject({ an: "dispo:lnb", typ: "ln_abrechenbar", id: `ln-abrechenbar:${T}|0|1`, text: "P-Baustelle · 15.12.2026 – 16.12.2026 · Rechnung zuordnen" });
  });
  it("Korrektur après acceptation → retirée ; sans acceptation, autre geste, refus ou clé AUS → rien", async () => {
    await lnDokumentAbrechenbar({ dokument: { ...DOK, entscheidungen: [] }, korrektur: {} }, opt);
    await lnDokumentAbrechenbar({ dokument: DOK, wiederholung: true }, opt);
    await lnDokumentAbrechenbar({ refus: { code: "x" } }, opt);
    S.an = false; await lnDokumentAbrechenbar({ dokument: DOK, annahme: {} }, opt); await lnDokumentAbrechenbar({ dokument: DOK, korrektur: {} }, opt); S.an = true;
    expect([S.gl, S.weg]).toEqual([[], []]);
    await lnDokumentAbrechenbar({ dokument: DOK, korrektur: {} }, opt);
    expect(S.weg).toContain(`ln-abrechenbar:${T}|0|1`);
  });
  it("factures illisibles → elle se tait, sans lever", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    await lnDokumentAbrechenbar({ dokument: DOK, annahme: {} }, { ...opt, zuordnungLesen: async () => { throw new Error("x"); } });
    expect(S.gl).toEqual([]);
  });
  it("le Postfach l'appelle après chaque geste réussi, l'écran du document après une Korrektur", () => {
    expect(fs.readFileSync("src/modules/ln/components/LnPostfach.jsx", "utf8")).toMatch(/setFehler\(""\); lnDokumentAbrechenbar\(r, \{ weeks:/);
    expect(fs.readFileSync("src/modules/phasec/PhaseCSchirme.jsx", "utf8")).toMatch(/korrekturAnfordern\([^;]+; lnDokumentAbrechenbar\(r\);/);
  });
});
