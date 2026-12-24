// ZWILLING-SMART-4 · 24.12 — les boutons des Meldungen et des Abläufe : exactement les lignes montrées, relu avant d'être « fait », repris quand la porte le sait. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { LOESUNGEN, loesungenFuer, glockenIds, schrittVon, profilVon, meldungenSchliessen, meldungenPorten } from "../u-meldungen.js";

/** Une cloche en mémoire, avec les règles de la vraie : on ne touche que ce qu'on voit. */
function haus({ glocken = [], ketten = [], drole = "chefin", stumm = false } = {}) {
  const g = new Map(glocken.map((n) => [n.id, { bestaetigt_am: null, gelesen_am: null, ...n }])), log = [], todos = new Map();
  const repo = { list: async () => (stumm ? Promise.reject(new Error("503")) : [...g.values()].map((x) => ({ ...x }))),
    bestaetigen: async (_w, id) => { log.push(["bestaetigen", id]); if (id === "kaputt") throw new Error("42501"); if (id !== "stumm") g.get(id).bestaetigt_am = "x"; }, markGelesen: async (_w, id) => { g.get(id).gelesen_am = "x"; },
    quittungZuruecknehmen: async (_w, id, o) => { if (!o.grund) throw new Error("Grund"); g.get(id).bestaetigt_am = null; }, markUngelesen: async (_w, id, o) => { if (!o.grund) throw new Error("Grund"); g.get(id).gelesen_am = null; },
    sende: async (n) => { log.push(["sende", n]); g.set(n.id, { ...n, bestaetigt_am: null }); }, zurueckziehenAlle: async (ids) => { let e = 0; ids.forEach((i) => { if (g.delete(i)) e++; }); return { entfernt: e }; } };
  const P = { ...meldungenPorten({ wer: () => ({ art: "dispo", drole, name: "Übungsleitung" }), heute: () => "2026-12-24", bis: () => "2026-12-28", bisText: () => "28.12.2026", profilName: (p) => ({ fuhrpark: "Fuhrpark", verwaltung: "Verwaltung", chefin: "Geschäftsführung" })[p] || p, darfAufgabe: () => true }),
    glocke: async () => repo, aufgaben: async () => ({ aufgabeAnlegen: async (a) => { todos.set(a.ruf, a); return { ok: true, id: a.ruf }; }, aufgabeWeg: async ({ ergebnis }) => (todos.delete(ergebnis.id) ? { ok: true } : { ok: false, text: "wird schon bearbeitet" }) }),
    ablaeufe: async () => ({ liste: async () => ({ ketten }), weitergeben: async ({ aufgabeId, ich }) => { log.push(["weitergeben", aufgabeId]); return ich.drole === "fuhrpark" ? { erledigt: aufgabeId, weitergegeben: "n" } : { refus: { code: "nicht_dein_schritt", text: "Dieser Schritt ist nicht deine Aufgabe." } }; } }) };
  return { P, g, log, todos };
}
const M = (id, dran = "Fuhrpark", auch = []) => ({ id: `signal:${id}`, auch: auch.map((x) => `signal:${x}`), name: `Meldung ${id}`, dran });
const nimm = (u, id, d, P) => loesungenFuer(u, d, P).find((x) => x.id === id);

describe("les identifiants", () => {
  it("les copies réunies comptent, un groupe sans cloche non ; une chaîne porte ses « : » ; le profil vient des mots de la page", () => {
    expect(glockenIds(M("a", "", ["a", "b"]))).toEqual(["a", "b"]); expect(glockenIds({ id: "signal:abwesenheit", auch: ["signal:c"] })).toEqual(["c"]); expect(glockenIds({ id: "ablauf:x:1" })).toEqual([]);
    expect(schrittVon({ id: "ablauf:kette:funktion_folge:tuev:2026:3" })).toEqual({ ketteId: "kette:funktion_folge:tuev:2026", nr: 3 }); expect(schrittVon({ id: "ablauf:fertig:k:1" })).toBeNull();
    expect(["Geschäftsführung", "LN-Management", "Statistik und Rechnung", "Lohnbuchhaltung", "Eva Muster"].map(profilVon)).toEqual(["chefin", "lnb", "statistiker", null, null]);
  });
});

describe("chaque fenêtre a son bouton", () => {
  it("les sept causes : un seul principal, avec le nombre ; jamais vide", () => {
    const { P } = haus({ glocken: [{ id: "a" }, { id: "b" }] });
    for (const u of ["ablauf", "spaet", "offen", "alt", "nachricht", "anders", "kenntnis"]) {
      const d = u === "ablauf" ? [{ id: "ablauf:k:1", name: "TÜV", dran: "Fuhrpark" }, { id: "ablauf:k2:1", name: "ADAC", dran: "Verwaltung" }] : [M("a"), M("b", "Verwaltung")], l = loesungenFuer(u, d, P);
      expect(l.length, u).toBeGreaterThan(1); expect(l.filter((x) => x.haupt).length, u).toBe(1); expect(l[0].haupt).toBe(true);
      for (const x of l) { expect(x.knopf(2, d, P), x.id).toMatch(/2/); expect(x.wirkung(2, d, P)).toMatch(/\.$/); expect(x.knopf(1, [d[0]], P)).not.toMatch(/undefined|#|\b1 /); }
    }
    expect(new Set(LOESUNGEN.map((x) => x.id)).size).toBe(LOESUNGEN.length);
  });
  it("un Ablauf chez un autre : le principal est « Fuhrpark jetzt erinnern » ; chez moi : « Schritt erledigt »", () => {
    const d = [{ id: "ablauf:k:1", name: "TÜV", dran: "Fuhrpark" }];
    expect(loesungenFuer("ablauf", d, haus().P)[0].knopf(1, d, haus().P)).toBe("Fuhrpark jetzt erinnern"); const f = haus({ drole: "fuhrpark" }).P; expect(loesungenFuer("ablauf", d, f)[0].knopf(1, d, f)).toBe("Schritt erledigt, weitergeben");
  });
});

describe("un appui", () => {
  it("« Alle 3 bestätigen » : les lignes montrées et leurs copies, rien d'autre ; puis « Rückgängig »", async () => {
    const h = haus({ glocken: ["a", "a2", "b", "c", "fremde"].map((id) => ({ id })) }), d = [M("a", "", ["a", "a2"]), M("b"), M("c")], x = nimm("alt", "alt_bestaetigen", d, h.P); expect(x.knopf(3)).toBe("Alle 3 bestätigen");
    const r = await x.tun(d, h.P); expect(r).toMatchObject({ getan: d.map((y) => y.id), nicht: [], text: "3 Meldungen bestätigt" }); expect(h.g.get("fremde").bestaetigt_am).toBeNull(); expect(h.g.get("a2").bestaetigt_am).toBe("x");
    expect(await x.zurueck(r.zurueck, h.P)).toMatchObject({ ok: true }); expect([...h.g.values()].every((n) => !n.bestaetigt_am)).toBe(true);
  });
  it("refus, silence, cloche d'un autre : chaque ligne dit sa raison, et n'est pas « faite »", async () => {
    const h = haus({ glocken: ["gut", "kaputt", "stumm"].map((id) => ({ id })) }), d = ["gut", "kaputt", "stumm", "weg"].map((i) => M(i)), r = await nimm("offen", "offen_bestaetigen", d, h.P).tun(d, h.P);
    expect(r.getan).toEqual(["signal:gut"]); expect(r.nicht).toEqual([["signal:kaputt", "42501"], ["signal:stumm", "Nicht bestätigt: Die Antwort des Servers fehlt."], ["signal:weg", "Diese Meldung gehört jemand anderem."]]); expect(r.zurueck).toEqual({ ids: ["gut"] });
    const s = haus({ stumm: true }); expect(await nimm("offen", "offen_bestaetigen", d, s.P).tun(d, s.P)).toMatchObject({ getan: [], text: "Nichts bestätigt" }); expect(s.log).toEqual([]);
  });
  it("erinnern : une Nachricht par Abteilung, qui nomme tout ; deux appuis, une seule ; Rückgängig la retire", async () => {
    const h = haus(), d = [M("a"), M("b"), M("c", "Verwaltung")], x = nimm("spaet", "spaet_erinnern", d, h.P); expect(x.knopf(3, d, h.P)).toBe("2 Abteilungen jetzt erinnern");
    const r = await x.tun(d, h.P); await x.tun(d, h.P); expect(h.g.size).toBe(2); const f = h.log[0][1]; expect([f.an, f.text]).toEqual(["dispo:fuhrpark", "Übungsleitung erinnert dich: Meldung a, Meldung b."]);
    expect(r).toMatchObject({ getan: d.map((y) => y.id), text: "Fuhrpark, Verwaltung erinnert" }); await x.zurueck(r.zurueck, h.P); expect(h.g.size).toBe(0);
  });
  it("Aufgabe : une par Abteilung, avec sa Frist ; Rückgängig la supprime tant que personne n'y travaille", async () => {
    const h = haus(), d = [M("a"), M("b")], x = nimm("anders", "anders_aufgabe", d, h.P), r = await x.tun(d, h.P); expect(h.todos.size).toBe(1); expect([...h.todos.values()][0]).toMatchObject({ an: "fuhrpark", titel: "2 Punkte klären: Meldung a, Meldung b", bis: "2026-12-28", profil: "chefin" });
    expect(await x.zurueck(r.zurueck, h.P)).toMatchObject({ ok: true }); expect(await x.zurueck(r.zurueck, h.P)).toMatchObject({ ok: false });
  });
  it("Schritt erledigt : la porte des Abläufe juge ; un pas d'un autre reste, avec sa raison ; pas de faux « Rückgängig »", async () => {
    const ketten = [{ kette: { id: "k:1" }, lage: [{ nr: 1, stand: "erledigt" }, { nr: 2, stand: "offen", aufgabe: { id: "t2" } }] }], d = [{ id: "ablauf:k:1:2", name: "TÜV", dran: "Fuhrpark" }, { id: "ablauf:k:9:1", name: "Weg", dran: "Fuhrpark" }], h = haus({ ketten, drole: "fuhrpark" });
    const r = await nimm("ablauf", "ablauf_erledigen", d, h.P).tun(d, h.P); expect(r).toEqual({ getan: ["ablauf:k:1:2"], nicht: [["ablauf:k:9:1", "Diesen Schritt gibt es nicht mehr."]], text: "1 Schritt erledigt und weitergegeben", zurueck: null });
    const f = haus({ ketten }); expect((await LOESUNGEN[0].tun([d[0]], f.P)).nicht[0][1]).toBe("Dieser Schritt ist nicht deine Aufgabe.");
  });
  it("une chose réglée ailleurs emporte ses Meldungen", async () => { const h = haus({ glocken: [{ id: "a" }, { id: "b" }] }); expect(await meldungenSchliessen([M("a"), { id: "fahrzeug:1" }], h.P)).toEqual({ ids: ["a"], entfernt: 1 }); expect([...h.g.keys()]).toEqual(["b"]); });
});
