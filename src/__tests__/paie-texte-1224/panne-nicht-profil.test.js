// 24.12.2026 — serveur en panne : le Monatsabschluss n'est pas lu. Le refus dit la panne, il n'accuse pas un profil qui, mois ouvert, a le droit.
import { describe, it, expect, vi, beforeEach } from "vitest";
const welt = vi.hoisted(() => ({ tot: false, magasin: {} }));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), sGet: async (k, fb) => (welt.tot ? fb : welt.magasin[k] ?? fb), frischGelesen: () => !welt.tot }));
vi.mock("../../lib/leseFehler.js", async (orig) => ({ ...(await orig()), leseFehlerFuer: () => (welt.tot ? { key: "x" } : null) }));
let zuAn = true; vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => zuAn && k === "lohn:sperre_failclosed" }));
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { _monatUngelesenVergessen, UNGELESEN_SATZ } from "../../lib/monatUngelesen1224.js";
import { korrekturKontext } from "../../modules/durchfuehrung/repository.js";
import { ABSCHLUSS_KEY } from "../../modules/abschluss/repository.js";

const M = "2026-11", frage = (rolle, notiz = "") => korrekturKontext({ schichtDatum: `${M}-05`, rolle, notiz });
beforeEach(() => { _monatUngelesenVergessen(); welt.tot = false; welt.magasin = {}; zuAn = true; schalterLeserSetzen(() => ({})); });
describe("Durchführung · le motif du refus", () => {
  it("panne (verrou fermé par prudence, ou non) : la panne, jamais le profil", async () => {
    welt.tot = true;
    for (const an of [true, false]) { zuAn = an; _monatUngelesenVergessen(); const k = await frage("lohn", "Uhr falsch"); expect(k.erlaubt).toBe(false); expect(k.fehler.join()).toMatch(/nicht lesbar.*erneut versuchen/); expect(k.fehler.join()).not.toMatch(/Profil|Grund ist Pflicht/); }
  });
  it("mois ouvert et lu : ce profil passe ; mois vraiment clos : le refus du profil reste, mot pour mot", async () => {
    expect(await frage("lohn", "Uhr falsch")).toBe(null);
    welt.magasin[ABSCHLUSS_KEY] = { [M]: { status: "geschlossen" } };
    expect((await frage("lohn", "Uhr falsch")).fehler).toEqual(["dieses Profil darf eine abgeschlossene Schicht nicht ändern"]);
  });
  it("fix:monat_ungelesen_1224 allumée : sa phrase, inchangée", async () => {
    schalterLeserSetzen(() => ({ "fix:monat_ungelesen_1224": "an" })); welt.tot = true; expect((await frage("lohn", "Uhr falsch")).fehler).toEqual([UNGELESEN_SATZ]);
  });
});
