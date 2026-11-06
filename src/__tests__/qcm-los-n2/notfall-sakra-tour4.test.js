// ============================================================
//  06.11.2026 · LAUF 4 · lot notfall-sakra, TOUR 4 — les mineurs de la
//  relecture adverse du tour 3.
//   m1 lundi 02:00, semaine en cours absente de l'annuaire : la nuit du
//      dimanche (Vorwoche) est quand même cherchée ;
//   m2 chaque lecture de semaine a un délai court (`WOCHE_FRIST_MS`) ;
//   m3 le même msgId rejoué dans la fenêtre du mémo : la déviation « sans
//      compte » est rendue encore (pas de « remis » silencieux) ;
//   bornes : 06:00 incluse, égalité nuit de la veille / jour à 06:00 (le
//   Sakra du jour gagne), seuil de midi le lundi (720, exclu).
//  Même gabarit que notfall-sakra-tour3 (backend `tables` simulé).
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

describe("m1 — la semaine en cours manque, la nuit du dimanche est en cours", () => {
  it("lundi 02:00, seule la Vorwoche existe → Sakra de la nuit du dimanche", async () => {
    const tr = tore([VOR([schicht("Nacht So", 6, "22:00-06:00", ["Sakra So", "ma-sakra-so"])])]);
    expect(await finden(BERLIN(0, 2), tr)).toEqual({ id: "ma-sakra-so", name: "Sakra So" });
  });
  it("mardi 02:00, la semaine en cours manque → null (la veille est dans la même semaine)", async () => {
    const tr = tore([VOR([schicht("Nacht So", 6, "22:00-06:00", ["Sakra So", "ma-sakra-so"])])]);
    expect(await finden(BERLIN(1, 2), tr)).toBe(null);
  });
});

describe("m2 — chaque lecture de semaine a un délai", () => {
  it("le délai par défaut est court (≤ 3 s)", () => {
    expect(S.WOCHE_FRIST_MS).toBeGreaterThan(0);
    expect(S.WOCHE_FRIST_MS).toBeLessThanOrEqual(3000);
  });
  it("la Vorwoche ne répond jamais → la Schicht du jour, dans le délai", async () => {
    const tr = tore([VOR([]), DIESE([schicht("Früh Mo", 0, "06:00-14:00", ["Sakra Mo", "ma-sakra-mo"])])], new Set(["16.11-22.11.26"]));
    const r = await Promise.race([finden(BERLIN(0, 2), tr, { wocheFrist: 30 }), new Promise((x) => setTimeout(() => x("PENDU"), 1000))]);
    expect(r).toEqual({ id: "ma-sakra-mo", name: "Sakra Mo" });
  });
  it("la semaine en cours ne répond jamais → la nuit du dimanche quand même", async () => {
    const tr = tore([VOR([schicht("Nacht So", 6, "22:00-06:00", ["Sakra So", "ma-sakra-so"])]), DIESE([])], new Set(["23.11-29.11.26"]));
    const r = await Promise.race([finden(BERLIN(0, 2), tr, { wocheFrist: 30 }), new Promise((x) => setTimeout(() => x("PENDU"), 1000))]);
    expect(r).toEqual({ id: "ma-sakra-so", name: "Sakra So" });
  });
});

describe("m3 — le même msgId rejoué, Sakra sans compte", () => {
  it("le 2e envoi rend encore « ohne App-Konto » (nachlauf false, journalisé deux fois)", async () => {
    const msgId = `m3-${lauf}`;
    const senden = async () => {
      let nach;
      await M.maMeldungSenden(notificationsRepository, "notfall", { msgId, text: "Notfall", rechte: { plan: ["einsatzleiter"] },
        finden: async () => ({ id: "ma-sakra", name: "Sakra Eins" }), nachlauf: (p) => { nach = p; } });
      return nach;
    };
    expect(await senden()).toBe(false);
    expect(await senden()).toBe(false);
    expect(console.warn.mock.calls.filter((c) => /ohne App-Konto/.test(String(c[0]))).length).toBe(2);
  });
  it("une déviation effacée : le serveur a remis l'avis entre-temps → plus de Hinweis", async () => {
    const id = `ma-meldung:m3b-${lauf}:ma:ma-sakra`;
    const n = { id, an: "ma:ma-sakra", typ: "ma_notfall", prioritaet: "kritisch", titel: "T", text: "t", ziel: { view: "msgs" } };
    const r1 = await notificationsRepository.sendeAlle([n]);
    expect(r1.serverBericht.ohne_empfaenger).toContain(id);
    faux.rpc.glocke_unveraendert_lesen = () => ({ unveraendert: [], ohne_empfaenger: [] });   // le Sakra a maintenant un compte
    const r2 = await notificationsRepository.sendeAlle([{ ...n, text: "t2" }]);                  // contenu changé : repart
    expect((r2.serverBericht && r2.serverBericht.ohne_empfaenger) || []).not.toContain(id);
  });
});

describe("bornes — 06:00, égalité veille/jour, seuil de midi le lundi", () => {
  const NACHT_MO = schicht("Nacht Mo", 0, "22:00-06:00", ["Sakra N", "ma-sakra-n"]);
  it("mardi 06:00 pile : la nuit du lundi est encore en cours (borne incluse)", async () => {
    expect(await finden(BERLIN(1, 6), tore([DIESE([NACHT_MO])]))).toEqual({ id: "ma-sakra-n", name: "Sakra N" });
  });
  it("mardi 06:01 : la nuit du lundi est finie → null", async () => {
    expect(await finden(BERLIN(1, 6, 1), tore([DIESE([NACHT_MO])]))).toBe(null);
  });
  it("mardi 06:00, nuit finissante ET Schicht du jour commençante : le Sakra du jour gagne", async () => {
    const w = DIESE([NACHT_MO, schicht("Früh Di", 1, "06:00-14:00", ["Sakra T", "ma-sakra-t"])]);
    expect(await finden(BERLIN(1, 6), tore([w]))).toEqual({ id: "ma-sakra-t", name: "Sakra T" });
  });
  it("lundi 11:59 : la Vorwoche est lue (nuit du dimanche 22:00-12:00 en cours)", async () => {
    const tr = tore([VOR([schicht("Lang So", 6, "22:00-12:00", ["Sakra So", "ma-sakra-so"])]), DIESE([])]);
    expect(await finden(BERLIN(0, 11, 59), tr)).toEqual({ id: "ma-sakra-so", name: "Sakra So" });
  });
  it("lundi 12:00 : seuil atteint, la Vorwoche n'est pas lue", async () => {
    expect(S.VORWOCHE_BIS_MINUTE).toBe(720);
    const tr = tore([VOR([schicht("Lang So", 6, "22:00-14:00", ["Sakra So", "ma-sakra-so"])]), DIESE([])]);
    expect(await finden(BERLIN(0, 12), tr)).toBe(null);
    expect(tr.gelesen).not.toContain("16.11-22.11.26");
  });
});
