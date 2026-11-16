// ============================================================
//  06.11.2026 · LAUF 4 · lot notfall-sakra, TOUR 3 — trois mineurs du
//  relecteur adverse.
//
//   N2  Sakra sans compte ET aucun profil Verwaltung : la porte à blanc
//       (`glocke_unveraendert_lesen`) classe l'avis `ohne_empfaenger`, il ne
//       repart pas, et `sendeAlle` rendait le tableau SANS compte rendu →
//       « Sakra ohne App-Konto » n'arrivait jamais à l'Einsatzleitung ;
//   N10 aucun rôle Einsatzleitung : `maMeldungSenden` rend le sort de la
//       glocke du Sakra (pas `false`) ;
//   M10 Nachtschicht après minuit : Notfall le mercredi à 02:00 pendant la
//       nuit du mardi (22:00-06:00, Sakra A) → c'est A, pas le Sakra de la
//       nuit du mercredi.
//  La façade tourne en backend `tables` simulé (même gabarit que
//  audit-g1/g1-glocke.test.js) : supabase.rpc est un double, rien d'autre.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ aufrufe: [], rpc: {}, rollen: null }));
vi.mock("../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, backendFuer: (d) => (d === "notifications" ? "tables" : "kv"), kvAus: (d) => d === "notifications" };
});
vi.mock("../../supabase.js", () => ({
  supabase: {
    auth: { getSession: async () => ({ data: { session: { user: { id: "u-n3" } } } }) },
    rpc: async (nom, args) => {
      faux.aufrufe.push({ nom, args });
      const v = faux.rpc[nom];
      return { data: typeof v === "function" ? v(args) : (v ?? null), error: null };
    },
  },
}));
vi.mock("../../lib/roles.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schreibRollen: (...a) => (faux.rollen ? faux.rollen : echt.schreibRollen(...a)) };
});

import { notificationsRepository } from "../../modules/notifications/repository.js";
import * as M from "../../modules/notifications/maMeldung.js";
import * as S from "../../modules/notifications/notfallSakra.js";

let store;
let lauf = 0;
beforeEach(() => {
  store = {};
  globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  faux.aufrufe = []; faux.rollen = null; lauf += 1;
  // Le serveur d'un monde SANS profil Verwaltung : un `ma:<id>` n'a personne,
  // la porte à blanc le dit (`ohne_empfaenger`) et il ne repart donc pas.
  faux.rpc = {
    glocke_unveraendert_lesen: (a) => ({ unveraendert: [], ohne_empfaenger: (a.p_liste || []).filter((n) => String(n.an).startsWith("ma:")).map((n) => n.id) }),
    glocke_senden: (a) => ({ geschrieben: (a.p_liste || []).length, empfaenger: (a.p_liste || []).length, unveraendert: 0, ohne_empfaenger: [], umgeleitet: [] }),
  };
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { delete globalThis.localStorage; vi.restoreAllMocks(); });

const gesendet = () => faux.aufrufe.filter((a) => a.nom === "glocke_senden").flatMap((a) => a.args.p_liste || []);

describe("N2 — Sakra sans compte, aucun profil Verwaltung", () => {
  it("sendeAlle rend le compte rendu de la porte à blanc quand rien ne repart", async () => {
    const id = `ma-meldung:n2a-${lauf}:ma:ma-sakra`;
    const r = await notificationsRepository.sendeAlle([{ id, an: "ma:ma-sakra", typ: "ma_notfall", prioritaet: "kritisch", titel: "T", text: "t", ziel: { view: "msgs" } }]);
    expect(gesendet().map((n) => n.id)).not.toContain(id);              // il n'est pas reparti
    expect(r.serverBericht && r.serverBericht.ohne_empfaenger).toContain(id);
  });

  it("l'Einsatzleitung reçoit « Sakra ohne App-Konto » et maMeldungSenden ne prétend pas l'avoir remis", async () => {
    let nach;
    const ok = await M.maMeldungSenden(notificationsRepository, "notfall", { msgId: `n2b-${lauf}`, text: "Notfall", rechte: { plan: ["einsatzleiter"] },
      finden: async () => ({ id: "ma-sakra", name: "Sakra Eins" }), nachlauf: (p) => { nach = p; } });
    expect(ok).toBe(true);
    expect(await nach).toBe(false);
    const hinweis = gesendet().filter((n) => /Sakra ohne App-Konto/.test(n.text));
    expect(hinweis.length).toBeGreaterThan(0);
    expect(hinweis.every((n) => n.an.startsWith("dispo:"))).toBe(true);
    expect(console.warn.mock.calls.some((c) => /ohne App-Konto/.test(String(c[0])))).toBe(true);
  });
});

describe("N10 — aucun rôle Einsatzleitung", () => {
  const repo = () => { const lots = []; return { lots, async sendeAlle(l) { lots.push(l); return [...l]; } }; };

  it("seul le Sakra est prévenu → maMeldungSenden rend true (sa glocke est arrivée)", async () => {
    faux.rollen = [];
    const r = repo();
    const ok = await M.maMeldungSenden(r, "notfall", { msgId: "n10a", text: "Notfall", finden: async () => ({ id: "ma-sakra", name: "Sakra Eins" }) });
    expect(ok).toBe(true);
    expect(r.lots.flat().map((n) => n.an)).toEqual(["ma:ma-sakra"]);
  });

  it("ni rôle ni Sakra → false (personne n'a rien reçu)", async () => {
    faux.rollen = [];
    const r = repo();
    expect(await M.maMeldungSenden(r, "notfall", { msgId: "n10b", text: "Notfall", finden: async () => null })).toBe(false);
    expect(r.lots.length).toBe(0);
  });
});

describe("M10 — Nachtschicht après minuit", () => {
  const MONTAG = new Date(2026, 10, 23);
  const BERLIN = (tag, h, m = 0) => new Date(Date.UTC(2026, 10, 23 + tag, h - 1, m));   // UTC+1 en novembre
  const zelle = (name, maId, funktion) => ({ gemeldet: name, maId, funktion });
  const nacht = (titel, tag, sakra) => ({
    titles: Array.from({ length: 7 }, (_, d) => (d === tag ? titel : "")),
    days: Array.from({ length: 7 }, (_, d) => (d === tag ? { uhrzeit: "22:00-06:00" } : {})),
    pers: [
      { name: sakra[0], perDay: Array.from({ length: 7 }, (_, d) => (d === tag ? zelle(sakra[0], sakra[1], "150 SAKRA") : {})) },
      { name: "Helfer Zwei", perDay: Array.from({ length: 7 }, (_, d) => (d === tag ? zelle("Helfer Zwei", "ma-helfer", "200 HELFER") : {})) },
    ],
  });
  const HELFER = { maId: "ma-helfer", name: "Helfer Zwei" };
  const woche = (tag, blocks) => ({ tag, monday: MONTAG.toISOString(), blocks });
  const W = woche("23.11-29.11.26", [nacht("Nacht Di", 1, ["Sakra A", "ma-sakra-a"]), nacht("Nacht Mi", 2, ["Sakra B", "ma-sakra-b"])]);
  const tore = (wochen) => ({
    listWeeks: async () => wochen.map((w) => w.tag),
    readWeek: async (t) => wochen.find((w) => w.tag === t),
    sdLesen: async () => { throw new Error("nicht gebraucht"); },
  });

  it("mercredi 02:00, pendant la nuit du mardi → Sakra A", async () => {
    expect(await S.notfallSakraFinden({ jetzt: BERLIN(2, 2), akteur: HELFER, tore: tore([W]) })).toEqual({ id: "ma-sakra-a", name: "Sakra A" });
  });

  it("mercredi 23:00, la nuit du mercredi a commencé → Sakra B", async () => {
    expect(await S.notfallSakraFinden({ jetzt: BERLIN(2, 23), akteur: HELFER, tore: tore([W]) })).toEqual({ id: "ma-sakra-b", name: "Sakra B" });
  });

  it("mercredi 07:00, la nuit du mardi est finie → la nuit du mercredi (la seule du jour)", async () => {
    expect(await S.notfallSakraFinden({ jetzt: BERLIN(2, 7), akteur: HELFER, tore: tore([W]) })).toEqual({ id: "ma-sakra-b", name: "Sakra B" });
  });

  it("lundi 02:00 : la nuit du dimanche est dans la semaine d'avant", async () => {
    const VOR = { tag: "16.11-22.11.26", monday: new Date(2026, 10, 16).toISOString(), blocks: [nacht("Nacht So", 6, ["Sakra So", "ma-sakra-so"])] };
    const DIESE = woche("23.11-29.11.26", [nacht("Nacht Mo", 0, ["Sakra Mo", "ma-sakra-mo"])]);
    expect(await S.notfallSakraFinden({ jetzt: BERLIN(0, 2), akteur: HELFER, tore: tore([VOR, DIESE]) })).toEqual({ id: "ma-sakra-so", name: "Sakra So" });
  });

  it("une Schicht de jour de la veille ne compte jamais", () => {
    const tagW = woche("23.11-29.11.26", [{ ...nacht("Tag Di", 1, ["Sakra Tag", "ma-sakra-t"]), days: Array.from({ length: 7 }, (_, d) => (d === 1 ? { uhrzeit: "07:00-16:00" } : {})) }]);
    expect(S.sakraFuerMeldung({ week: tagW, tag: 2, wer: HELFER, sd: null, jetzt: BERLIN(2, 2), vortag: { week: tagW, tag: 1 } })).toBe(null);
  });
});
