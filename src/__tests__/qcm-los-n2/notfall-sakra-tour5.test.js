// ============================================================
//  06.11.2026 · LAUF 4 · lot notfall-sakra, TOUR 5 — derniers mineurs.
//   m-b  un BUDGET partagé (`SUCH_BUDGET_MS`, échéance unique) : chaque
//        lecture, annuaire compris, reçoit min(son délai, le temps restant) ;
//   m-c1 la table des déviations vit comme le mémo d'envoi, et `vergiss`
//        la nettoie ;
//   m-c2 la porte à blanc ne sait pas nommer `umgeleitet` : son silence ne
//        l'efface pas (monde AVEC Verwaltung) ;
//   m-c3 `umgeleitet` est rendu dans la fenêtre du mémo.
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

import { notificationsRepository, _zustellungAnzahl, _gesendetVergessen, GESENDET_NACHLAUF_MS } from "../../modules/notifications/repository.js";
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
const nie = () => new Promise(() => {});

// ---- semaines-types ----
const MO = (wochenOffset) => new Date(2026, 10, 23 + 7 * wochenOffset);
const BERLIN = (tag, h, m = 0) => new Date(Date.UTC(2026, 10, 23 + tag, h - 1, m));   // UTC+1 en novembre ; tag 0 = lundi 23.11
const zelle = (name, maId, funktion) => ({ gemeldet: name, maId, funktion });
const schicht = (titel, tag, uhrzeit, sakra) => ({
  titles: Array.from({ length: 7 }, (_, d) => (d === tag ? titel : "")),
  days: Array.from({ length: 7 }, (_, d) => (d === tag ? { uhrzeit } : {})),
  pers: [
    { name: sakra[0], perDay: Array.from({ length: 7 }, (_, d) => (d === tag ? zelle(sakra[0], sakra[1], "150 SAKRA") : {})) },
    { name: "Helfer Zwei", perDay: Array.from({ length: 7 }, (_, d) => (d === tag ? zelle("Helfer Zwei", "ma-helfer", "200 HELFER") : {})) },
  ],
});
const HELFER = { maId: "ma-helfer", name: "Helfer Zwei" };
const DIESE = (blocks) => ({ tag: "23.11-29.11.26", monday: MO(0).toISOString(), blocks });
const VOR = (blocks) => ({ tag: "16.11-22.11.26", monday: MO(-1).toISOString(), blocks });
const tore = (wochen, haengt = new Set()) => {
  const gelesen = [];
  return {
    gelesen,
    listWeeks: async () => wochen.map((w) => w.tag),
    readWeek: (t) => { gelesen.push(t); return haengt.has(t) ? nie() : Promise.resolve(wochen.find((w) => w.tag === t)); },
    sdLesen: async () => { throw new Error("nicht gebraucht"); },
  };
};
const finden = (jetzt, tr, extra = {}) => S.notfallSakraFinden({ jetzt, akteur: HELFER, tore: tr, ...extra });


const warte = (ms, wert) => new Promise((r) => setTimeout(() => r(wert), ms));

describe("m-b — un budget partagé, une échéance unique", () => {
  it("le budget par défaut reste sous le délai global de maMeldungSenden", () => {
    expect(S.SUCH_BUDGET_MS).toBeGreaterThan(0);
    expect(S.SUCH_BUDGET_MS).toBeLessThan(M.SAKRA_FRIST_MS);
  });

  it("annuaire et semaine lents, Vorwoche muette : le Sakra du jour arrive avant le délai global", async () => {
    // À l'échelle 1/10 : réponses à 300 ms, délai par lecture 300 ms, budget
    // 750 ms, délai global 800 ms. Sans budget : 300 + 300 + 300 = 900 > 800.
    const W = DIESE([schicht("Früh Mo", 0, "06:00-14:00", ["Sakra Mo", "ma-sakra-mo"])]);
    const tr = {
      listWeeks: () => warte(300, [VOR([]).tag, W.tag]),
      readWeek: (t) => (t === W.tag ? warte(300, W) : nie()),
      sdLesen: async () => { throw new Error("nicht gebraucht"); },
    };
    const repo = { lots: [], async sendeAlle(l) { this.lots.push(l); return [...l]; } };
    let nach;
    await M.maMeldungSenden(repo, "notfall", { msgId: `mb-${lauf}`, text: "Notfall", rechte: { plan: ["einsatzleiter"] }, frist: 800,
      finden: () => S.notfallSakraFinden({ jetzt: BERLIN(0, 2), akteur: HELFER, tore: tr, wocheFrist: 300, sdFrist: 300, budget: 750 }),
      nachlauf: (p) => { nach = p; } });
    expect(await nach).toBe(true);
    expect(repo.lots.flat().map((n) => n.an)).toContain("ma:ma-sakra-mo");
  });

  it("l'annuaire muet ne mange pas tout : il a son délai", async () => {
    const tr = { listWeeks: nie, readWeek: nie, sdLesen: nie };
    const debut = Date.now();
    expect(await S.notfallSakraFinden({ jetzt: BERLIN(0, 2), akteur: HELFER, tore: tr, wocheFrist: 50, budget: 5000 })).toBe(null);
    expect(Date.now() - debut).toBeLessThan(1000);
  });
});

const n = (id, text = "t") => ({ id, an: "ma:ma-sakra", typ: "ma_notfall", prioritaet: "kritisch", titel: "T", text, ziel: { view: "msgs" } });
// Un monde AVEC Verwaltung : la porte à blanc ne nomme rien pour un avis neuf
// (elle ne sait pas nommer `umgeleitet`), l'envoi réel le nomme `umgeleitet`.
const mitVerwaltung = (unveraendert = []) => {
  faux.rpc.glocke_unveraendert_lesen = () => ({ unveraendert: [...unveraendert], ohne_empfaenger: [] });
  faux.rpc.glocke_senden = (a) => ({ geschrieben: 1, empfaenger: 1, unveraendert: 0, ohne_empfaenger: [],
    umgeleitet: (a.p_liste || []).filter((x) => String(x.an).startsWith("ma:")).map((x) => x.id) });
};

describe("m-c3 — umgeleitet rendu dans la fenêtre du mémo", () => {
  it("2e envoi identique (court-circuité par le mémo) : umgeleitet est encore rendu", async () => {
    mitVerwaltung();
    const id = `ma-meldung:mc3-${lauf}:ma:ma-sakra`;
    const r1 = await notificationsRepository.sendeAlle([n(id)]);
    expect(r1.serverBericht.umgeleitet).toContain(id);
    const avant = faux.aufrufe.length;
    const r2 = await notificationsRepository.sendeAlle([n(id)]);
    expect(faux.aufrufe.length).toBe(avant);                    // rien n'est reparti
    expect(r2.serverBericht && r2.serverBericht.umgeleitet).toContain(id);
  });
});

describe("m-c2 — le silence de la porte à blanc n'efface pas umgeleitet", () => {
  afterEach(() => { vi.useRealTimers(); });
  it("t0 dévié ; t+10 min mémo ; t+16 min porte à blanc « unveraendert » → toujours umgeleitet", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const t0 = new Date("2026-11-24T11:00:00Z").getTime();
    vi.setSystemTime(t0);
    const id = `ma-meldung:mc2-${lauf}:ma:ma-sakra`;
    mitVerwaltung();
    await notificationsRepository.sendeAlle([n(id)]);
    vi.setSystemTime(t0 + 10 * 60_000);
    expect((await notificationsRepository.sendeAlle([n(id)])).serverBericht.umgeleitet).toContain(id);
    vi.setSystemTime(t0 + 16 * 60_000);                          // le mémo d'envoi a expiré, la déviation a servi à t+10
    mitVerwaltung([id]);                                         // la porte à blanc : « inchangé » — elle ne dit pas « dévié »
    const r3 = await notificationsRepository.sendeAlle([n(id)]);
    expect(r3.serverBericht && r3.serverBericht.umgeleitet).toContain(id);
  });
});

describe("m-c1 — la table des déviations ne grossit pas sans fin", () => {
  afterEach(() => { vi.useRealTimers(); });
  it("une entrée expire après GESENDET_NACHLAUF_MS sans servir", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const t0 = new Date("2026-11-24T12:00:00Z").getTime();
    vi.setSystemTime(t0);
    _gesendetVergessen();
    mitVerwaltung();
    for (let i = 0; i < 5; i += 1) await notificationsRepository.sendeAlle([n(`ma-meldung:mc1-${lauf}-${i}:ma:ma-sakra`)]);
    expect(_zustellungAnzahl()).toBe(5);
    vi.setSystemTime(t0 + GESENDET_NACHLAUF_MS + 1);
    await notificationsRepository.sendeAlle([n(`ma-meldung:mc1-${lauf}-neu:ma:ma-sakra`)]);
    expect(_zustellungAnzahl()).toBe(1);
  });
  it("vergiss (retrait) efface aussi la déviation", async () => {
    _gesendetVergessen();
    mitVerwaltung();
    const id = `ma-meldung:mc1v-${lauf}:ma:ma-sakra`;
    await notificationsRepository.sendeAlle([n(id)]);
    expect(_zustellungAnzahl()).toBe(1);
    faux.rpc.glocke_zurueckziehen = { entfernt: 1 };
    await notificationsRepository.zurueckziehenAlle([id]).catch(() => {});
    expect(_zustellungAnzahl()).toBe(0);
  });
});
