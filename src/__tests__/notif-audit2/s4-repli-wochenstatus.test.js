// B.notif · AUDIT-2 S4 — condition de C.aud-notif avant le train 26 : LE REPLI.
// En prod, App.jsx ne passe pas `h.bestaetigt` à planZuruecknehmenTuer : c'est
// `hatteBestaetigt` → wochenStatus (planZurueck.js) qui décide si le
// « Aus Schicht entfernt » kritisch part. Ce banc joue CE chemin, avec le dépôt
// de confirmation simulé : conf2 « bestaetigt » → 1 envoi ; conf2 vide → 0 ;
// lecture qui échoue → 0. Le mutant `return true` meurt sur les deux derniers.
// DONNÉES INVENTÉES.
import { describe, it, expect, vi, beforeEach } from "vitest";

const dep = vi.hoisted(() => ({ conf2: {}, wirft: false }));
vi.mock("../../modules/bestaetigung/repository.js", () => ({
  bestaetigungRepository: { list: async () => { if (dep.wirft) throw new Error("hors ligne"); return { conf: {}, conf2: dep.conf2 }; } },
}));
vi.mock("../../modules/notifications/repository.js", () => ({ schichtGlockenErledigen: async () => 0 }));

import { planZuruecknehmenTuer } from "../../lib/assistent/planZurueck.js";
import { wKey, sKey } from "../../modules/bestaetigung/logic.js";

const NAME = "Testperson Eins";
const zelle = (o = {}) => ({ funktion: "150 SA", gemeldet: "", abgerechnet: "", auto: "", maId: "", abMaId: "", zweitfunktion: "", ...o });
const woche = () => ({
  tag: "2026-KW41", monday: "2026-10-05",
  blocks: [{
    titles: ["Baustelle Test", "Baustelle Test", "", "", "", "", ""],
    days: Array(7).fill(null).map(() => ({ uhrzeit: "06:00-16:00", kunde: "Kunde Test", status: "" })),
    pers: [{ perDay: Array(7).fill(null).map((_, i) => (i === 1 ? zelle({ gemeldet: NAME, abgerechnet: NAME, maId: "ma-t1", abMaId: "ma-t1" }) : zelle())) }],
    mat: [],
  }],
});
const ERGEBNIS = {
  geschrieben: { woche: "2026-KW41", block: 0, zeile: 0, tag: 1 },
  patch: { gemeldet: NAME, maId: "ma-t1" },
  vorherFelder: { gemeldet: "", maId: "", abgerechnet: "", abMaId: "" },
  person: NAME, maId: "ma-t1", baustelle: "Baustelle Test",
};
const host = (w, sende) => ({   // SANS `bestaetigt` : le chemin de prod d'aujourd'hui
  weeks: () => [w], updateWeek: (i, mut) => mut(w), logEreignis: async () => {}, sende: async (n) => { sende.push(n); },
});
const entfernt = (l) => l.filter((n) => n.typ === "schicht_entfernt");

beforeEach(() => { dep.conf2 = {}; dep.wirft = false; });

describe("S4 · repli wochenStatus (sans h.bestaetigt)", () => {
  it("conf2 « bestaetigt » pour CETTE Schicht → un « Aus Schicht entfernt », avec son id", async () => {
    const w = woche();
    dep.conf2 = { [wKey(w.tag, NAME)]: { schichten: { [sKey({ block: 0, tag: 1, pi: 0 })]: { st: "bestaetigt", ts: "2026-10-01T10:00:00.000Z" } } } };
    const sende = [];
    const r = await planZuruecknehmenTuer(host(w, sende))({ von: "Disposition Test", ergebnis: ERGEBNIS });
    expect(r.ok).toBe(true);
    expect(entfernt(sende)).toHaveLength(1);
    expect(entfernt(sende)[0]).toMatchObject({ id: "schicht-entfernt:2026-KW41:0:1:0:ma-t1", an: "ma:ma-t1", prioritaet: "kritisch" });
    expect(r.glocke).toBe(true);
  });
  it("conf2 vide (jamais répondu) → aucun envoi", async () => {
    const w = woche();
    const sende = [];
    const r = await planZuruecknehmenTuer(host(w, sende))({ von: "Disposition Test", ergebnis: ERGEBNIS });
    expect(r.ok).toBe(true);
    expect(w.blocks[0].pers[0].perDay[1].gemeldet).toBe("");
    expect(entfernt(sende)).toHaveLength(0);
    expect(r.glocke).toBe(false);
  });
  it("conf2 « abgelehnt » sur cette Schicht → aucun envoi", async () => {
    const w = woche();
    dep.conf2 = { [wKey(w.tag, NAME)]: { schichten: { [sKey({ block: 0, tag: 1, pi: 0 })]: { st: "abgelehnt", ts: "2026-10-01T10:00:00.000Z", grund: "krank" } } } };
    const sende = [];
    await planZuruecknehmenTuer(host(w, sende))({ von: "Disposition Test", ergebnis: ERGEBNIS });
    expect(entfernt(sende)).toHaveLength(0);
  });
  it("confirmation d'une AUTRE Schicht (autre jour) → aucun envoi", async () => {
    const w = woche();
    dep.conf2 = { [wKey(w.tag, NAME)]: { schichten: { [sKey({ block: 0, tag: 3, pi: 0 })]: { st: "bestaetigt", ts: "2026-10-01T10:00:00.000Z" } } } };
    const sende = [];
    await planZuruecknehmenTuer(host(w, sende))({ von: "Disposition Test", ergebnis: ERGEBNIS });
    expect(entfernt(sende)).toHaveLength(0);
  });
  it("lecture du dépôt qui échoue → aucun kritisch sur une supposition", async () => {
    const w = woche();
    dep.wirft = true;
    const sende = [];
    const r = await planZuruecknehmenTuer(host(w, sende))({ von: "Disposition Test", ergebnis: ERGEBNIS });
    expect(r.ok).toBe(true);
    expect(entfernt(sende)).toHaveLength(0);
  });
});
