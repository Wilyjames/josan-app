// ============================================================
//  06.11.2026 · LAUF 4 · LOT « notfall-sakra » — LE NOTFALL PARTAIT SANS SAKRA.
//
//  Relevé du contrôle de la prod (06.11) : `notfallSakra.js` lisait les
//  Stammdaten par `stammdatenSatzLesen`, qui demande à `mitarbeiter` treize
//  colonnes (pin, geburtstag, personalnr…) que le droit de colonne de
//  20260718400000_p5 (§11) ne donne PAS à `authenticated`. Réponse : 403
//  (42501) à chaque Notfall, la recherche du Sakra s'arrêtait en `null`, et
//  l'alerte ne partait qu'à l'Einsatzleitung.
//
//  Ce banc joue le VRAI chemin (Tür `sdLesen` réelle, client supabase réel
//  branché sur PGlite, toutes les migrations, rôle `authenticated`). Seul le
//  plan est un double : la semaine est posée telle que la porte la rend.
//  PAS de `supabaseTischrechte` : il rendrait la table entière et masquerait
//  précisément le droit de colonne que la prod applique.
//
//   ① la lecture du chemin Notfall répond 200, sans aucune colonne refusée ;
//   ② le Sakra de la Schicht est trouvé (cellule W1 avec maId) ;
//   ③ la Glocke part AUSSI à « ma:<id du Sakra> » ;
//   ④ les colonnes demandées par le chemin Notfall ⊂ grant de la migration.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
// tour 2 : la semaine que la porte du plan rend se change par cas.
const AKT = vi.hoisted(() => ({ woche: null }));
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "../w4/_pglite-rest.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const MONTAG = new Date(2026, 10, 23);
const DIENSTAG_MITTAG = new Date(2026, 10, 24, 12, 0, 0);
const zelle = (name, maId, funktion) => ({ gemeldet: name, maId, funktion });
const person = (name, maId, funktion, tag = 1) => ({
  name, perDay: Array.from({ length: 7 }, (_, d) => (d === tag ? zelle(name, maId, funktion) : {})),
});
const wocheMit = (pers) => ({
  tag: "23.11-29.11.26", monday: MONTAG.toISOString(),
  blocks: [{
    titles: ["", "Baustelle Nord", "", "", "", "", ""],
    days: Array.from({ length: 7 }, (_, d) => (d === 1 ? { uhrzeit: "07:00-16:00" } : {})),
    pers,
  }],
});
const WOCHE = wocheMit([person("Sakra Eins", "ma-sakra", "150 SAKRA"), person("Helfer Zwei", "ma-helfer", "200 HELFER")]);
// Une semaine d'AVANT W1 : aucune cellule ne porte d'id — seul le recours par nom.
const WOCHE_ALT = wocheMit([person("Sakra Eins", "", "150 SAKRA"), person("Leiter Drei", "", "200 HELFER")]);
const wocheAltMit = (sakraName) => wocheMit([person(sakraName, "", "150 SAKRA"), person("Leiter Drei", "", "200 HELFER")]);
const LEITER_WER = { maId: "ma-leiter", name: "Leiter Drei" };
AKT.woche = WOCHE;
vi.mock("../../data/repositories/planung.js", () => ({
  planungRepository: { listWeeks: async () => [AKT.woche.tag], readWeek: async () => AKT.woche },
}));

const MELDER = "00000000-0000-4000-8000-0000000e5a01";
const LEITER = "00000000-0000-4000-8000-0000000e5a02";   // Einsatzleiter : mitarbeiter.select
const SAKRA_KONTO = "00000000-0000-4000-8000-0000000e5a03";
const BUERO = "00000000-0000-4000-8000-0000000e5a04";   // dispo:verwaltung, où le serveur dévie
// En superutilisateur ET sans les claims de la dernière requête REST : sinon un
// trigger (profiles → state:dispoprofiles) juge l'écriture comme celle du Mitarbeiter.
const roh = async (text, p) => G.reihe(async () => {
  await G.db.query("select set_config('request.jwt.claims', '', false)");
  return (await G.db.query(text, p)).rows;
});
const mitarbeiterFehler = () => G.protokoll.filter((p) => p.tabelle === "mitarbeiter" && p.status >= 400);

let S, M, T;
beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await roh("insert into auth.users (id, email) values ($1, 'helfer@notfall.test')", [MELDER]);
  await roh("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'helfer@notfall.test', 'mitarbeiter', 'ma-helfer', 'Helfer Zwei')", [MELDER]);
  await roh("insert into auth.users (id, email) values ($1, 'leiter@notfall.test'), ($2, 'sakra@notfall.test')", [LEITER, SAKRA_KONTO]);
  await roh("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name) values ($1, 'leiter@notfall.test', 'disposition', 'einsatzleiter', 'ma-leiter', 'Leiter Drei')", [LEITER]);
  // Un homonyme INACTIF du Sakra (parti) : il ne doit ni gagner ni rendre le nom ambigu.
  await roh(`insert into public.mitarbeiter (name, source_key, funktionen, aktiv, tel, pin) values
    ('Sakra Eins', 'ma-sakra', '{sakra}', true, '000', 'x'), ('Helfer Zwei', 'ma-helfer', '{helfer}', true, '000', 'y'),
    ('Leiter Drei', 'ma-leiter', '{helfer}', true, '000', 'z'), ('Sakra Eins', 'ma-alt', '{sakra}', false, '000', 'w')`);
  G.sub = MELDER;
  const ls = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true, location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  await import("../../supabase.js");
  S = await import("../../modules/notifications/notfallSakra.js");
  M = await import("../../modules/notifications/maMeldung.js");
  T = await import("../../data/repositories/stammdatenTabellen.js");
}, 300000);
afterAll(async () => { await G.db?.close(); });

describe("Notfall-Sakra unter dem Spaltenrecht der Produktion", () => {
  it("① la lecture du chemin Notfall répond 200 au Mitarbeiter, sans aucune colonne refusée", async () => {
    G.sub = MELDER;
    G.protokoll.length = 0;
    const sd = await T.notfallMitarbeiterLesen();
    expect(mitarbeiterFehler().map((p) => p.status + " " + p.fehler)).toEqual([]);
    expect(G.protokoll.some((p) => p.tabelle === "mitarbeiter" && p.status === 200)).toBe(true);
    expect(sd.mitarbeiter.map((m) => m.id)).toContain("ma-helfer");   // RLS : sa propre fiche
  });

  it("② cellule W1 : le Sakra de la Schicht est trouvé", async () => {
    G.sub = MELDER; AKT.woche = WOCHE;
    expect(await S.notfallSakraFinden({ jetzt: DIENSTAG_MITTAG, akteur: { maId: "ma-helfer", name: "Helfer Zwei" } }))
      .toEqual({ id: "ma-sakra", name: "Sakra Eins" });
  });

  it("③ die Notfall-Glocke geht auch an ma:ma-sakra (eigenes Lot, nach der Einsatzleitung)", async () => {
    G.sub = MELDER; AKT.woche = WOCHE;
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(DIENSTAG_MITTAG);
    const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
    setVerlaufAkteur({ maId: "ma-helfer", name: "Helfer Zwei" });
    const gesendet = [];
    let nach;
    try {
      const ok = await M.maMeldungSenden({ sendeAlle: async (l) => { gesendet.push(...l); return l; } }, "notfall",
        { msgId: "m1", text: "Notfall auf der Baustelle", nachlauf: (p) => { nach = p; } });
      expect(ok).toBe(true);
      expect(await nach).toBe(true);
    } finally { vi.useRealTimers(); setVerlaufAkteur(null); }
    expect(gesendet.map((n) => n.an)).toContain("ma:ma-sakra");
  });

  it("④ die Spalten des Notfall-Wegs stehen alle im Grant der Migration (kein 42501 möglich)", () => {
    const sql = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql"), "utf8");
    const m = sql.match(/grant select \(([^)]*)\)\s*on public\.mitarbeiter to authenticated/);
    expect(m).toBeTruthy();
    const grant = new Set(m[1].split(",").map((s) => s.trim()));
    const spalten = String(T.NOTFALL_MA_SPALTEN || "").split(",").filter(Boolean);
    expect(spalten.length).toBeGreaterThan(0);
    expect(spalten.filter((s) => !grant.has(s))).toEqual([]);
  });

  it("⑤ semaine sans maId, déclencheur habilité : id = source_key, l'homonyme parti ne compte pas", async () => {
    G.sub = LEITER; AKT.woche = WOCHE_ALT;
    G.protokoll.length = 0;
    const sak = await S.notfallSakraFinden({ jetzt: DIENSTAG_MITTAG, akteur: { maId: "ma-leiter", name: "Leiter Drei" } });
    expect(mitarbeiterFehler().map((p) => p.status + " " + p.fehler)).toEqual([]);
    expect(sak).toEqual({ id: "ma-sakra", name: "Sakra Eins" });
  });

  it("⑥ deux fiches ACTIVES de même nom → mehrdeutig, personne n'est adressé", async () => {
    G.sub = LEITER; AKT.woche = WOCHE_ALT;
    await roh("insert into public.mitarbeiter (name, source_key, funktionen, aktiv) values ('Sakra Eins', 'ma-sakra-2', '{sakra}', true)");
    try {
      const sak = await S.notfallSakraFinden({ jetzt: DIENSTAG_MITTAG, akteur: { maId: "ma-leiter", name: "Leiter Drei" } });
      expect(sak).toEqual({ name: "Sakra Eins", mehrdeutig: true });
    } finally { await roh("delete from public.mitarbeiter where source_key = 'ma-sakra-2'"); }
  });

  it("⑦ contrat serveur : ma:<id> sans compte est dévié et NOMMÉ dans `umgeleitet` ; avec compte, non", async () => {
    G.sub = MELDER;
    const { supabase } = await import("../../supabase.js");
    const glocke = (id) => ({ id, an: "ma:ma-sakra", typ: "ma_notfall", prioritaet: "kritisch", titel: "🚨 Notfall-Standort", text: "Notfall", ziel: { view: "msgs" } });
    // 07.11.2026 · glocke-droits (décision A) : le serveur ne laisse partir un ma_notfall vers ma:<x> que si x est
    // le Sakra de la Schicht où le melder est planifié AUJOURD'HUI (plan:week:*, par identifiant) — on l'y pose.
    const berlin = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(d);
    const heute = berlin(new Date()); const wt = (new Date(heute + "T12:00:00Z").getUTCDay() + 6) % 7;
    const montag = berlin(new Date(Date.parse(heute + "T12:00:00Z") - wt * 864e5));
    const zeile = (z) => Array.from({ length: 7 }, (_, d) => (d === wt ? z : ["", "", "", ""]));
    await roh("insert into public.app_state (key, value) values ('plan:week:KW-N2', $1)", [JSON.stringify({ tag: "KW-N2",
      monday: new Date(montag + "T00:00:00+01:00").toISOString(), blocks: [{ a: "", t: Array(7).fill("BS"),
        p: [zeile(["150 SA", "Sakra Eins", "", "", "ma-sakra", ""]), zeile(["300 SAS", "Helfer Zwei", "", "", "ma-helfer", ""])] }] })]);
    // Sans aucun profil Verwaltung, le serveur range l'avis dans `ohne_empfaenger` (maMeldung lit les deux) :
    const niemand = await supabase.rpc("glocke_senden", { p_liste: [glocke("ma-meldung:k0:ma:ma-sakra")] });
    expect(niemand.data.ohne_empfaenger).toContain("ma-meldung:k0:ma:ma-sakra");
    await roh("insert into auth.users (id, email) values ($1, 'buero@notfall.test')", [BUERO]);
    await roh("insert into public.profiles (id, email, role, drole, name) values ($1, 'buero@notfall.test', 'disposition', 'verwaltung', 'Büro')", [BUERO]);
    const ohne = await supabase.rpc("glocke_senden", { p_liste: [glocke("ma-meldung:k1:ma:ma-sakra")] });
    expect(ohne.error).toBe(null);
    expect(ohne.data.umgeleitet).toContain("ma-meldung:k1:ma:ma-sakra");
    await roh("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'sakra@notfall.test', 'mitarbeiter', 'ma-sakra', 'Sakra Eins')", [SAKRA_KONTO]);
    const mit = await supabase.rpc("glocke_senden", { p_liste: [glocke("ma-meldung:k2:ma:ma-sakra")] });
    expect(mit.error).toBe(null);
    expect(mit.data.umgeleitet || []).not.toContain("ma-meldung:k2:ma:ma-sakra");
    expect(mit.data.ohne_empfaenger || []).not.toContain("ma-meldung:k2:ma:ma-sakra");
  });

  // ---- tour 2, ajouts du coordinateur (6, 7) et cas du relecteur ----
  it("⑧ (6) source_key préfixé « ma: » → id sans préfixe, adresse « ma:ma-pref » et non « ma:ma:ma-pref »", async () => {
    G.sub = LEITER; AKT.woche = wocheAltMit("Sakra Präfix");
    await roh("insert into public.mitarbeiter (name, source_key, funktionen, aktiv) values ('Sakra Präfix', 'ma:ma-pref', '{sakra}', true)");
    try {
      expect(await S.notfallSakraFinden({ jetzt: DIENSTAG_MITTAG, akteur: LEITER_WER })).toEqual({ id: "ma-pref", name: "Sakra Präfix" });
      expect(M.maMeldungNotifs("notfall", { msgId: "m1", text: "t", rollen: [], sakra: { id: "ma-pref" } }).map((n) => n.an)).toEqual(["ma:ma-pref"]);
    } finally { await roh("delete from public.mitarbeiter where source_key = 'ma:ma-pref'"); }
  });

  it("⑨ (P4) seule une fiche inactive ou supprimée porte le nom → null", async () => {
    G.sub = LEITER;
    await roh(`insert into public.mitarbeiter (name, source_key, funktionen, aktiv, deleted_at) values
      ('Sakra Parti', 'ma-parti', '{sakra}', false, null), ('Sakra Geloescht', 'ma-geloescht', '{sakra}', true, now())`);
    try {
      AKT.woche = wocheAltMit("Sakra Parti");
      expect(await S.notfallSakraFinden({ jetzt: DIENSTAG_MITTAG, akteur: LEITER_WER })).toBe(null);
      AKT.woche = wocheAltMit("Sakra Geloescht");
      expect(await S.notfallSakraFinden({ jetzt: DIENSTAG_MITTAG, akteur: LEITER_WER })).toBe(null);
    } finally { await roh("delete from public.mitarbeiter where source_key in ('ma-parti', 'ma-geloescht')"); }
  });

  it("⑩ (L5) Stammdaten qui tombent + cellule W1 → le Sakra de la cellule est gardé", async () => {
    G.sub = MELDER; AKT.woche = WOCHE;
    const T2 = await import("../../data/repositories/stammdatenTabellen.js");
    const spion = vi.spyOn(T2, "notfallMitarbeiterLesen").mockRejectedValue(new Error("Netz weg"));
    try {
      expect(await S.notfallSakraFinden({ jetzt: DIENSTAG_MITTAG, akteur: { maId: "ma-helfer", name: "Helfer Zwei" } }))
        .toEqual({ id: "ma-sakra", name: "Sakra Eins" });
    } finally { spion.mockRestore(); }
  });

  it("⑪ (L6) un homonyme avec un autre id ne l'emporte pas sur le maId de la cellule", async () => {
    G.sub = LEITER;
    AKT.woche = wocheMit([person("Sakra Eins", "ma-sakra", "150 SAKRA"), person("Leiter Drei", "ma-leiter", "200 HELFER")]);
    await roh("insert into public.mitarbeiter (name, source_key, funktionen, aktiv) values ('Sakra Eins', 'ma-faux', '{sakra}', true)");
    try {
      expect(await S.notfallSakraFinden({ jetzt: DIENSTAG_MITTAG, akteur: LEITER_WER })).toEqual({ id: "ma-sakra", name: "Sakra Eins" });
    } finally { await roh("delete from public.mitarbeiter where source_key = 'ma-faux'"); }
  });

  it("⑫ (P6) homonymes dont l'ordre physique change après un UPDATE → toujours « nicht eindeutig »", async () => {
    G.sub = LEITER; AKT.woche = WOCHE_ALT;
    await roh("insert into public.mitarbeiter (name, source_key, funktionen, aktiv) values ('Sakra Eins', 'ma-sakra-2', '{sakra}', true)");
    try {
      for (const k of ["ma-sakra", "ma-sakra-2", "ma-sakra"]) {
        await roh("update public.mitarbeiter set tel = tel where source_key = $1", [k]);
        const sak = await S.notfallSakraFinden({ jetzt: DIENSTAG_MITTAG, akteur: LEITER_WER });
        expect(sak).toEqual({ name: "Sakra Eins", mehrdeutig: true });
      }
    } finally { await roh("delete from public.mitarbeiter where source_key = 'ma-sakra-2'"); }
  });
});
