// ============================================================
//  06.11.2026 · LAUF 4 · lot notfall-sakra, TOUR 2 — le Notfall ne dépend
//  plus de la recherche du Sakra.
//
//   P1 un réseau qui ne répond pas ne retient PAS l'alerte à l'Einsatzleitung ;
//      la recherche du Sakra a un délai, les Stammdaten aussi, et l'échec
//      est journalisé ;
//   P2 les Stammdaten ne sont lues que pour le recours par nom ; une lecture
//      qui jette n'efface pas le Sakra porté par la cellule ;
//   P3 homonymes : deux fiches actives de même nom → personne par ce
//      recours, et l'Einsatzleitung lit « Sakra nicht eindeutig » ;
//   P4 deux Schichten le même jour → celle qui est en cours, sinon la plus
//      proche ;
//   P5 Sakra sans compte (le serveur dévie `ma:<id>`) → l'Einsatzleitung lit
//      « Sakra ohne App-Konto ».
//  Les cas avec la vraie base (droit de colonne, aktiv, id = source_key) sont
//  dans `notfall-sakra-spalten-pglite.test.js`.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import * as M from "../../modules/notifications/maMeldung.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";

// Le VRAI chemin (sans `finden`) sur un réseau qui ne répond pas : la porte du
// plan ne rend jamais la main.
vi.mock("../../data/repositories/planung.js", () => ({
  planungRepository: { listWeeks: () => new Promise(() => {}), readWeek: () => new Promise(() => {}) },
}));
import * as S from "../../modules/notifications/notfallSakra.js";

afterEach(() => { vi.restoreAllMocks(); });

const MONTAG = new Date(2026, 10, 23);
const DI = (h, m = 0) => new Date(Date.UTC(2026, 10, 24, h - 1, m));   // Berlin = UTC+1 en novembre
const zelle = (name, maId, funktion) => ({ gemeldet: name, maId, funktion });
const person = (name, maId, funktion) => ({
  name, perDay: Array.from({ length: 7 }, (_, d) => (d === 1 ? zelle(name, maId, funktion) : {})),
});
const block = (titel, uhrzeit, pers) => ({
  titles: ["", titel, "", "", "", "", ""],
  days: Array.from({ length: 7 }, (_, d) => (d === 1 ? { uhrzeit } : {})),
  pers,
});
const woche = (blocks) => ({ tag: "23.11-29.11.26", monday: MONTAG.toISOString(), blocks });
const HELFER = { maId: "ma-helfer", name: "Helfer Zwei" };
const nie = () => new Promise(() => {});
const tore = (week, sdLesen) => ({ listWeeks: async () => [week.tag], readWeek: async () => week, sdLesen });
const repoSpion = (bericht) => {
  const lots = [];
  return {
    lots,
    async sendeAlle(l) {
      lots.push(l);
      const r = [...l];
      if (bericht) Object.defineProperty(r, "serverBericht", { value: bericht(l), enumerable: false });
      return r;
    },
  };
};
const RECHTE = { plan: ["einsatzleiter"] };
const EL = () => M.maMeldungEmpfaenger(RECHTE).map((r) => "dispo:" + r);
const an = (repo) => repo.lots.flat().map((n) => n.an);

describe("P1 — le Notfall n'attend pas le Sakra", () => {
  it("vrai chemin, plan pendu → l'alerte à l'Einsatzleitung part quand même, sans attendre", async () => {
    setVerlaufAkteur(HELFER);
    try {
      const repo = repoSpion();
      const ok = await Promise.race([
        M.maMeldungSenden(repo, "notfall", { msgId: "m1", text: "Notfall", rechte: RECHTE }),
        new Promise((r) => setTimeout(() => r("PENDU"), 1000)),
      ]);
      expect(ok).toBe(true);
      expect(an(repo)).toEqual(EL());
    } finally { setVerlaufAkteur(null); }
  });

  it("recherche du Sakra pendue → l'alerte à l'Einsatzleitung part tout de suite", async () => {
    const repo = repoSpion();
    const debut = Date.now();
    const ok = await Promise.race([
      M.maMeldungSenden(repo, "notfall", { msgId: "m1", text: "Notfall", rechte: RECHTE, finden: nie }),
      new Promise((r) => setTimeout(() => r("PENDU"), 1000)),
    ]);
    expect(ok).toBe(true);
    expect(Date.now() - debut).toBeLessThan(500);
    expect(an(repo)).toContain("dispo:einsatzleiter");
    expect(an(repo).some((a) => a.startsWith("ma:"))).toBe(false);
  });

  it("recherche pendue → délai, l'alerte est restée seule, et c'est journalisé", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const repo = repoSpion();
    let nach;
    await M.maMeldungSenden(repo, "notfall", { msgId: "m1", text: "Notfall", rechte: RECHTE, finden: nie, frist: 30, nachlauf: (p) => { nach = p; } });
    expect(await nach).toBe(false);
    expect(repo.lots.length).toBe(1);
    expect(warn.mock.calls.some((c) => /OHNE Sakra/.test(String(c[0])))).toBe(true);
  });

  it("Sakra trouvé à temps → l'Einsatzleitung d'abord, puis SA glocke dans un lot à part", async () => {
    const repo = repoSpion();
    let nach;
    await M.maMeldungSenden(repo, "notfall", { msgId: "m1", text: "Notfall", rechte: RECHTE,
      finden: async () => ({ id: "ma-sakra", name: "Sakra Eins" }), nachlauf: (p) => { nach = p; } });
    expect(await nach).toBe(true);
    expect(repo.lots.map((l) => l.map((n) => n.an))).toEqual([EL(), ["ma:ma-sakra"]]);
  });

  it("Stammdaten pendues (semaine sans maId) → la recherche rend null après le délai", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const w = woche([block("Nord", "07:00-16:00", [person("Sakra Eins", "", "150 SAKRA"), person("Helfer Zwei", "ma-helfer", "200 HELFER")])]);
    const debut = Date.now();
    const r = await S.notfallSakraFinden({ jetzt: DI(12), akteur: HELFER, tore: tore(w, nie), sdFrist: 30 });
    expect(r).toBe(null);
    expect(Date.now() - debut).toBeLessThan(1000);
    expect(warn).toHaveBeenCalled();
  });

  it("le délai par défaut des Stammdaten est court (≤ 3 s)", () => {
    expect(S.STAMMDATEN_FRIST_MS).toBeGreaterThan(0);
    expect(S.STAMMDATEN_FRIST_MS).toBeLessThanOrEqual(3000);
  });
});

describe("P2 — Stammdaten seulement pour le recours par nom", () => {
  it("cellule avec maId + sdLesen qui jette → Sakra trouvé, Stammdaten jamais lues", async () => {
    const sd = vi.fn(async () => { throw new Error("403"); });
    const w = woche([block("Nord", "07:00-16:00", [person("Sakra Eins", "ma-sakra", "150 SAKRA"), person("Helfer Zwei", "ma-helfer", "200 HELFER")])]);
    expect(await S.notfallSakraFinden({ jetzt: DI(12), akteur: HELFER, tore: tore(w, sd) })).toEqual({ id: "ma-sakra", name: "Sakra Eins" });
    expect(sd).not.toHaveBeenCalled();
  });

  it("semaine sans maId + sdLesen qui jette → null, sans exception, journalisé", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const w = woche([block("Nord", "07:00-16:00", [person("Sakra Eins", "", "150 SAKRA"), person("Helfer Zwei", "ma-helfer", "200 HELFER")])]);
    const r = await S.notfallSakraFinden({ jetzt: DI(12), akteur: HELFER, tore: tore(w, async () => { throw new Error("403"); }) });
    expect(r).toBe(null);
    expect(warn).toHaveBeenCalled();
  });

  it("semaine sans maId + Stammdaten lisibles → id de la fiche", async () => {
    const w = woche([block("Nord", "07:00-16:00", [person("Sakra Eins", "", "150 SAKRA"), person("Helfer Zwei", "ma-helfer", "200 HELFER")])]);
    const sd = { mitarbeiter: [{ id: "ma-sakra", name: "Sakra Eins" }, { id: "ma-helfer", name: "Helfer Zwei" }] };
    expect(await S.notfallSakraFinden({ jetzt: DI(12), akteur: HELFER, tore: tore(w, async () => sd) })).toEqual({ id: "ma-sakra", name: "Sakra Eins" });
  });
});

describe("P3 — homonymes", () => {
  const w = woche([block("Nord", "07:00-16:00", [person("Sakra Eins", "", "150 SAKRA"), person("Helfer Zwei", "ma-helfer", "200 HELFER")])]);
  const SD2 = { mitarbeiter: [{ id: "ma-sakra-a", name: "Sakra Eins" }, { id: "ma-sakra-b", name: "sakra  eins" }, { id: "ma-helfer", name: "Helfer Zwei" }] };

  it("deux fiches actives de même nom → mehrdeutig, aucune id", () => {
    expect(S.sakraFuerMeldung({ week: w, tag: 1, wer: HELFER, sd: SD2 })).toEqual({ name: "Sakra Eins", mehrdeutig: true });
  });

  it("une fiche inactive du même nom ne rend pas le nom ambigu", () => {
    const sd = { mitarbeiter: [{ id: "ma-sakra-a", name: "Sakra Eins" }, { id: "ma-alt", name: "Sakra Eins", aktiv: false }] };
    expect(S.sakraFuerMeldung({ week: w, tag: 1, wer: HELFER, sd })).toEqual({ id: "ma-sakra-a", name: "Sakra Eins" });
  });

  it("l'alerte : personne par le recours, l'Einsatzleitung lit « Sakra nicht eindeutig »", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const repo = repoSpion();
    let nach;
    await M.maMeldungSenden(repo, "notfall", { msgId: "m1", text: "Notfall", rechte: RECHTE,
      finden: () => S.notfallSakraFinden({ jetzt: DI(12), akteur: HELFER, tore: tore(w, async () => SD2) }), nachlauf: (p) => { nach = p; } });
    expect(await nach).toBe(false);
    expect(an(repo).some((a) => a.startsWith("ma:"))).toBe(false);
    const hinweis = repo.lots.flat().filter((n) => /Sakra nicht eindeutig/.test(n.text));
    expect(hinweis.map((n) => n.an)).toEqual(EL());
    expect(hinweis[0].text).toMatch(/Sakra Eins/);
  });
});

describe("P4 — deux Schichten le même jour", () => {
  const w = woche([
    block("Früh", "06:00-10:00", [person("Sakra Früh", "ma-sakra-f", "150 SAKRA"), person("Helfer Zwei", "ma-helfer", "200 HELFER")]),
    block("Spät", "12:00-18:00", [person("Sakra Spät", "ma-sakra-s", "150 SAKRA"), person("Helfer Zwei", "ma-helfer", "200 HELFER")]),
  ]);
  const sakra = (h, m) => S.sakraFuerMeldung({ week: w, tag: 1, wer: HELFER, sd: null, jetzt: DI(h, m) });

  it("à 13 h, la Schicht en cours est celle de l'après-midi", () => {
    expect(sakra(13)).toEqual({ id: "ma-sakra-s", name: "Sakra Spät" });
  });
  it("à 8 h, celle du matin", () => {
    expect(sakra(8)).toEqual({ id: "ma-sakra-f", name: "Sakra Früh" });
  });
  it("à 11 h 30, aucune en cours → la plus proche (12 h)", () => {
    expect(sakra(11, 30)).toEqual({ id: "ma-sakra-s", name: "Sakra Spät" });
  });
  it("à 10 h 20, aucune en cours → la plus proche (fin à 10 h)", () => {
    expect(sakra(10, 20)).toEqual({ id: "ma-sakra-f", name: "Sakra Früh" });
  });
  it("Nachtschicht : 22:00-06:00 est en cours à 23 h", () => {
    expect(S.abstandZurSchicht({ von: "22:00", bis: "06:00" }, 23 * 60)).toBe(0);
    expect(S.abstandZurSchicht({ von: "07:00", bis: "16:00" }, 23 * 60)).toBe(7 * 60);
  });
});

describe("P5 — Sakra sans compte", () => {
  it("le serveur dévie ma:<id> → l'Einsatzleitung lit « Sakra ohne App-Konto »", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const repo = repoSpion((l) => ({ umgeleitet: l.filter((n) => n.an.startsWith("ma:")).map((n) => n.id) }));
    let nach;
    await M.maMeldungSenden(repo, "notfall", { msgId: "m1", text: "Notfall", rechte: RECHTE,
      finden: async () => ({ id: "ma-sakra", name: "Sakra Eins" }), nachlauf: (p) => { nach = p; } });
    expect(await nach).toBe(false);
    const hinweis = repo.lots.flat().filter((n) => /Sakra ohne App-Konto/.test(n.text));
    expect(hinweis.map((n) => n.an)).toEqual(EL());
    expect(hinweis[0].text).toMatch(/Sakra Eins/);
  });

  it("le serveur a remis la glocke → aucun Hinweis", async () => {
    const repo = repoSpion(() => ({ umgeleitet: [], ohne_empfaenger: [] }));
    let nach;
    await M.maMeldungSenden(repo, "notfall", { msgId: "m1", text: "Notfall", rechte: RECHTE,
      finden: async () => ({ id: "ma-sakra", name: "Sakra Eins" }), nachlauf: (p) => { nach = p; } });
    expect(await nach).toBe(true);
    expect(repo.lots.flat().some((n) => /App-Konto|eindeutig/.test(n.text))).toBe(false);
  });

  it("la façade rend le compte rendu du serveur (sendeAlle → serverBericht)", async () => {
    const quelle = (await import("node:fs")).readFileSync(new URL("../../modules/notifications/repository.js", import.meta.url), "utf8");
    expect((quelle.match(/return mitServerBericht\(lot\.map/g) || []).length).toBe(2);
  });
});
