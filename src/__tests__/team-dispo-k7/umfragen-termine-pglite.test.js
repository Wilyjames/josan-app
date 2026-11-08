// ============================================================
//  08.11.2026 · LAUF 4 · B.k7 — TEAM DISPO · Umfrage et Termin dans les fils
//  de la Disposition (20261108240400), sous un vrai Postgres, après 220100 et
//  220300. Les trois formes de fil (DM trié, groupe Dispo, groupe team), la
//  porte du membre, aucun oracle, l'étanchéité MA ↔ Dispo dans les deux sens,
//  le quota ; puis les mutants de chaque garde (transaction annulée : la geste
//  interdite doit PASSER = tué). Rouge sans 240400. Tout est INVENTÉ.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, eins, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

export const UT = "20261108240400_team_dispo_umfragen_termine.sql";
const T = KONTEN;
const DM = (x, y) => "dispo:dm:" + [T[x].sub, T[y].sub].sort().join(":");
const GRUPPE = "aaaaaaaa-0000-4000-8000-000000240400";
const TEAM = "team:gruppe:" + GRUPPE;

let db;
const fehler = async (p) => { try { await p; return "ok"; } catch (e) { return `${e.code}:${e.message}`; } };
const c = (s) => s.split(":")[0];
const umfrage = (faden, id, opts = ["Ja", "Nein"], mehr = false) =>
  eins(db, "select public.dispo_chat_umfrage_anlegen($1, $2, 'Wer kommt?', $3, $4) as r", [faden, id, opts, mehr]).then((x) => x.r);
const stimmen = (id, o) => db.query("select public.dispo_chat_umfrage_abstimmen($1, $2)", [id, o]);
const schliessen = (id) => db.query("select public.dispo_chat_umfrage_schliessen($1)", [id]);
const ulesen = (faden) => db.query("select * from public.dispo_chat_umfragen_lesen($1)", [faden]).then((x) => x.rows);
const termin = (faden, id) => eins(db, "select public.dispo_chat_termin_anlegen($1, $2, 'Teamrunde', now() + interval '2 days', 'Büro') as r", [faden, id]).then((x) => x.r);
const zusagen = (id, ja) => db.query("select public.dispo_chat_termin_zusagen($1, $2)", [id, ja]);
const absagen = (id) => db.query("select public.dispo_chat_termin_absagen($1)", [id]);
const tlesen = (faden) => db.query("select * from public.dispo_chat_termine_lesen($1)", [faden]).then((x) => x.rows);

beforeAll(async () => {
  expect(migrationsListe()).toEqual(expect.arrayContaining(["20261108220100_ma_chat_umfragen.sql", "20261108220300_ma_chat_termine.sql", UT]));
  db = await weltAufbauen();
  // un groupe team (Tom + Anna, MA) ; Eva n'en est pas
  await db.query("insert into public.team_gruppen (id, name, typ, erstellt_von) values ($1, 'Projekt Nord', 'projekt', $2)", [GRUPPE, T.tom.sub]);
  await db.query("insert into public.team_gruppen_mitglieder (gruppe, profil, verwalter) values ($1, $2, true), ($1, $3, false)", [GRUPPE, T.tom.sub, T.anna.sub]);
  // un sondage et un Termin MA (fil chat:konv:) posés à côté
  await db.query("insert into public.ma_chat_umfragen (id, schluessel, frage, optionen, von) values ('ma-umf-1', 'chat:konv:s_w45_b0_t1', 'MA?', '{a,b}', $1)", [T.anna.sub]);
  await db.query("insert into public.ma_chat_termine (id, schluessel, titel, beginn, von) values ('ma-ter-1', 'chat:konv:s_w45_b0_t1', 'MA', now() + interval '1 day', $1)", [T.anna.sub]);
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("Umfrage dans les fils Dispo", () => {
  it("DM trié : Tom pose, Eva vote, les deux lisent les comptes ; rejeu = même sondage", async () => {
    expect(await als(db, "tom", () => umfrage(DM("tom", "eva"), "dm-umf-1"))).toBe("dm-umf-1");
    expect(await als(db, "tom", () => umfrage(DM("tom", "eva"), "dm-umf-1"))).toBe("dm-umf-1");
    await als(db, "eva", () => stimmen("dm-umf-1", [0]));
    const l = await als(db, "tom", () => ulesen(DM("tom", "eva")));
    expect(l).toHaveLength(1);
    expect(l[0]).toMatchObject({ id: "dm-umf-1", eigene: true, stimmen: [1, 0], waehler: 1, geschlossen: false });
    expect(l[0].namen).toEqual([["Eva Einsatz"], []]);
    expect((await als(db, "eva", () => ulesen(DM("tom", "eva"))))[0]).toMatchObject({ eigene: false, meine: [0] });
  });

  it("REFUS de forme (22023) : clé non triée, inconnue, fil MA, null", async () => {
    const unsortiert = "dispo:dm:" + [T.tom.sub, T.eva.sub].sort().reverse().join(":");
    for (const f of [unsortiert, "dispo:xyz", "chat:konv:s_w45_b0_t1", "team:gruppe:pas-un-uuid", null]) {
      expect(await als(db, "tom", () => fehler(umfrage(f, "f-x-1"))), String(f)).toBe("22023:Kein Chat-Faden");
      expect(c(await als(db, "tom", () => fehler(ulesen(f))))).toBe("22023");
    }
  });

  it("REFUS de porte (42501, une seule réponse) : hors du DM, MA, inactive, Testkonto, partenaire non Dispo, hors du groupe team, anon", async () => {
    const r = new Set();
    r.add(await als(db, "anna", () => fehler(umfrage(DM("tom", "eva"), "p-x-1"))));           // MA hors du DM
    r.add(await als(db, "probe", () => fehler(umfrage(DM("tom", "eva"), "p-x-2"))));          // Testkonto
    r.add(await als(db, "alt", () => fehler(umfrage("dispo:gruppe", "p-x-3"))));              // inactive
    r.add(await als(db, "anna", () => fehler(umfrage("dispo:gruppe", "p-x-4"))));             // MA dans le groupe Dispo
    r.add(await als(db, "tom", () => fehler(umfrage(DM("tom", "anna"), "p-x-5"))));           // écrire : partenaire non Dispo
    r.add(await als(db, "tom", () => fehler(umfrage(DM("eva", "probe"), "p-x-6"))));          // Tom n'est pas des deux
    r.add(await als(db, "eva", () => fehler(umfrage(TEAM, "p-x-7"))));                        // pas membre du groupe team
    r.add(await als(db, "eva", () => fehler(ulesen(TEAM))));
    r.add(await als(db, "anna", () => fehler(ulesen(DM("tom", "eva")))));
    expect(r).toEqual(new Set(["42501:Keine Berechtigung"]));
    expect(c(await als(db, null, () => fehler(umfrage("dispo:gruppe", "p-x-8"))))).toBe("42501");
    expect((await eins(db, "select count(*)::int n from public.ma_chat_umfragen where id like 'p-x-%'")).n).toBe(0);
  });

  it("groupe Dispo et groupe team : membres seulement ; dans le groupe team, une MA membre pose aussi", async () => {
    await als(db, "eva", () => umfrage("dispo:gruppe", "gr-umf-1", ["Mo", "Di", "Mi"], true));
    await als(db, "tom", () => stimmen("gr-umf-1", [0, 2]));
    expect(c(await als(db, "anna", () => fehler(stimmen("gr-umf-1", [1]))))).toBe("42501");
    await als(db, "anna", () => umfrage(TEAM, "team-umf-1"));
    await als(db, "tom", () => stimmen("team-umf-1", [1]));
    expect((await als(db, "anna", () => ulesen(TEAM)))[0]).toMatchObject({ id: "team-umf-1", stimmen: [0, 1], eigene: true });
    expect(c(await als(db, "eva", () => fehler(stimmen("team-umf-1", [0]))))).toBe("42501");
  });

  it("ÉTANCHE dans les deux sens : un sondage MA est fermé aux dispo_chat_* (comme un inconnu) ; un sondage Dispo aux ma_chat_*", async () => {
    const fremd = await als(db, "tom", () => fehler(stimmen("ma-umf-1", [0])));
    expect(fremd).toBe(await als(db, "tom", () => fehler(stimmen("gibt-es-nicht", [0]))));
    expect(c(fremd)).toBe("42501");
    expect(c(await als(db, "anna", () => fehler(db.query("select public.ma_chat_umfrage_abstimmen('team-umf-1', '{0}')"))))).toBe("42501");
    expect(c(await als(db, "anna", () => fehler(db.query("select * from public.ma_chat_umfragen_lesen($1)", [TEAM]))))).toBe("22023");
    expect(c(await als(db, "anna", () => fehler(db.query("select public.ma_chat_umfrage_schliessen('team-umf-1')"))))).toBe("42501");
  });

  it("fermer : l'auteur seul ; fermé = plus de vote, la ligne reste", async () => {
    expect(c(await als(db, "eva", () => fehler(schliessen("dm-umf-1"))))).toBe("42501");
    await als(db, "tom", () => schliessen("dm-umf-1"));
    expect(await als(db, "eva", () => fehler(stimmen("dm-umf-1", [1])))).toBe("22023:Umfrage beendet");
    expect((await als(db, "eva", () => ulesen(DM("tom", "eva"))))[0].geschlossen).toBe(true);
  });

  it("une partie du DM désactivée ou Testkonto ne lit ni ne vote, même sur un sondage de SON DM (C.aud-droits 6d05)", async () => {
    await db.query("insert into public.ma_chat_umfragen (id, schluessel, frage, optionen, von) values ('dm-probe-1', $1, 'x?', '{a,b}', $2), ('dm-alt-1', $3, 'x?', '{a,b}', $2)",
      [DM("eva", "probe"), T.eva.sub, DM("eva", "alt")]);
    for (const [w, f, id] of [["probe", DM("eva", "probe"), "dm-probe-1"], ["alt", DM("eva", "alt"), "dm-alt-1"]]) {
      expect(await als(db, w, () => fehler(ulesen(f))), w).toBe("42501:Keine Berechtigung");
      expect(await als(db, w, () => fehler(stimmen(id, [0]))), w).toBe("42501:Keine Berechtigung");
      expect(await als(db, w, () => fehler(tlesen(f))), w).toBe("42501:Keine Berechtigung");
    }
  });

  it("le CHECK élargi tient la forme ; une clé hors forme est refusée par la table elle-même", async () => {
    for (const k of ["team:gruppe:x", "dispo:dm:abc", "dispo:gruppe2", "dispo:dm:" + T.tom.sub, "team:gruppe:" + GRUPPE + ":x"]) {
      expect(c(await fehler(db.query("insert into public.ma_chat_umfragen (id, schluessel, frage, optionen, von) values ('chk-u-x', $1, 'x', '{a,b}', $2)", [k, T.tom.sub]))), k).toBe("23514");
      expect(c(await fehler(db.query("insert into public.ma_chat_termine (id, schluessel, titel, beginn, von) values ('chk-t-x', $1, 'x', now(), $2)", [k, T.tom.sub]))), k).toBe("23514");
    }
    expect(c(await fehler(db.query("insert into public.ma_chat_umfragen (id, schluessel, frage, optionen, von) values ('chk-1', 'dispo:irgendwas', 'x', '{a,b}', $1)", [T.tom.sub])))).toBe("23514");
    expect(c(await fehler(db.query("insert into public.ma_chat_termine (id, schluessel, titel, beginn, von) values ('chk-2', 'team:gruppe:x', 'x', now(), $1)", [T.tom.sub])))).toBe("23514");
  });

  it("REFUS : quota — 20 sondages par 24 h et par auteur", async () => {
    const n = (await eins(db, "select count(*)::int n from public.ma_chat_umfragen where von = $1", [T.eva.sub])).n;
    for (let i = n; i < 20; i++) await als(db, "eva", () => umfrage("dispo:gruppe", "quota-" + i));
    expect(await als(db, "eva", () => fehler(umfrage("dispo:gruppe", "quota-x")))).toBe("54000:Zu viele Umfragen heute");
  });
});

describe("Termin dans les fils Dispo", () => {
  it("groupe Dispo : Eva pose, Tom accepte puis retire ; lecture des membres seulement", async () => {
    expect(await als(db, "eva", () => termin("dispo:gruppe", "gr-ter-1"))).toBe("gr-ter-1");
    await als(db, "tom", () => zusagen("gr-ter-1", true));
    expect((await als(db, "eva", () => tlesen("dispo:gruppe")))[0]).toMatchObject({ id: "gr-ter-1", zusagen: 1, eigene: true, namen: ["Tom Leiter"] });
    await als(db, "tom", () => zusagen("gr-ter-1", false));
    expect((await als(db, "tom", () => tlesen("dispo:gruppe")))[0]).toMatchObject({ zusagen: 0, meine: false });
    expect(c(await als(db, "anna", () => fehler(tlesen("dispo:gruppe"))))).toBe("42501");
    expect(c(await als(db, "anna", () => fehler(zusagen("gr-ter-1", true))))).toBe("42501");
  });

  it("DM et groupe team ; étanche MA ↔ Dispo ; annuler : l'auteur seul ; annulé = plus de Zusage", async () => {
    await als(db, "tom", () => termin(DM("tom", "eva"), "dm-ter-1"));
    await als(db, "anna", () => termin(TEAM, "team-ter-1"));
    await als(db, "tom", () => zusagen("team-ter-1", true));
    expect(c(await als(db, "eva", () => fehler(zusagen("team-ter-1", true))))).toBe("42501");
    expect(await als(db, "tom", () => fehler(zusagen("ma-ter-1", true)))).toBe(await als(db, "tom", () => fehler(zusagen("gibt-es-nicht", true))));
    expect(c(await als(db, "anna", () => fehler(db.query("select public.ma_chat_termin_zusagen('dm-ter-1', true)"))))).toBe("42501");
    expect(c(await als(db, "eva", () => fehler(absagen("dm-ter-1"))))).toBe("42501");
    await als(db, "tom", () => absagen("dm-ter-1"));
    expect(await als(db, "eva", () => fehler(zusagen("dm-ter-1", true)))).toBe("22023:Termin abgesagt");
    expect(c(await als(db, "tom", () => fehler(termin(DM("tom", "anna"), "dm-ter-x"))))).toBe("42501");
  });

  it("RPC security definer, jamais anon ; les deux aides fermées à authenticated", async () => {
    for (const f of ["_dispo_chat_faden_form(text)", "_dispo_chat_faden_mitglied(text, uuid, boolean)"]) {
      expect(await eins(db, "select has_function_privilege('authenticated', $1, 'execute') as a, has_function_privilege('anon', $1, 'execute') as n", [`public.${f}`]))
        .toEqual({ a: false, n: false });
    }
    for (const f of ["dispo_chat_umfrage_anlegen(text, text, text, text[], boolean)", "dispo_chat_umfrage_abstimmen(text, int[])",
      "dispo_chat_umfrage_schliessen(text)", "dispo_chat_umfragen_lesen(text)", "dispo_chat_termin_anlegen(text, text, text, timestamptz, text)",
      "dispo_chat_termin_zusagen(text, boolean)", "dispo_chat_termin_absagen(text)", "dispo_chat_termine_lesen(text)"]) {
      expect(await eins(db, "select has_function_privilege('anon', $1, 'execute') as n, p.prosecdef as sd from pg_proc p where p.oid = to_regprocedure($1)", [`public.${f}`]))
        .toEqual({ n: false, sd: true });
    }
  });
});

// ------------------------------------------------------------
//  MUTANTS
// ------------------------------------------------------------
async function mutant(fn, alt, neu, geste) {
  const def = (await eins(db, "select pg_get_functiondef(to_regproc($1)) as d", [`public.${fn}`])).d;
  expect(def.split(alt).length - 1, `${fn} : « ${alt} » une fois`).toBe(1);
  await db.exec("begin");
  try { await db.exec(def.replace(alt, neu)); return await geste(); } finally { await db.exec("rollback"); }
}

describe("mutants (chacun tué)", () => {
  it("M1 porte DM sans « l'un des deux » : Tom écrit dans le DM d'Eva et de Probe", async () => {
    expect(await mutant("_dispo_chat_faden_mitglied", "if p_profil <> a and p_profil <> b then return false; end if;", "",
      () => als(db, "tom", () => fehler(termin(DM("eva", "probe"), "m1-ter"))))).toBe("ok");
  });
  it("M2 porte DM sans le partenaire vivant : Tom écrit dans un DM avec une MA", async () => {
    expect(await mutant("_dispo_chat_faden_mitglied", "or public.dispo_gruppe_mitglied(case when p_profil = a then b else a end)", "or true",
      () => als(db, "tom", () => fehler(termin(DM("tom", "anna"), "m2-ter"))))).toBe("ok");
  });
  it("M3 porte groupe team sans le membre : Eva lit le groupe Projekt Nord", async () => {
    expect(await mutant("_dispo_chat_faden_mitglied", "and public.team_gruppe_mitglied(a, p_profil)", "",
      () => als(db, "eva", () => fehler(ulesen(TEAM))))).toBe("ok");
  });
  it("M4 vote sans porte du fil : Tom vote sur le sondage MA", async () => {
    expect(await mutant("dispo_chat_umfrage_abstimmen", "if not found or not public._dispo_chat_faden_mitglied(u.schluessel, ich, true) then", "if not found then",
      () => als(db, "tom", () => fehler(stimmen("ma-umf-1", [0]))))).toBe("ok");
  });
  it("M5 sans quota : le 21e sondage d'Eva passe", async () => {
    expect(await mutant("dispo_chat_umfrage_anlegen", "> now() - interval '24 hours') >= 20 then", "> now() - interval '24 hours') >= 200 then",
      () => als(db, "eva", () => fehler(umfrage("dispo:gruppe", "quota-x"))))).toBe("ok");
  });
  it("M6 lecture des Termine sans porte : Anna (MA) lit le groupe Dispo", async () => {
    expect(await mutant("dispo_chat_termine_lesen", "if not public._dispo_chat_faden_mitglied(p_faden, ich, false) then", "if false then",
      () => als(db, "anna", () => fehler(tlesen("dispo:gruppe"))))).toBe("ok");
  });
  it("M7 fermer sans garde d'auteur : Tom ferme le sondage d'Eva", async () => {
    expect(await mutant("dispo_chat_umfrage_schliessen", "if not found or u.von <> ich or", "if not found or",
      () => als(db, "tom", () => fehler(schliessen("gr-umf-1"))))).toBe("ok");
  });
  it("M9 porte DM sans le membre actif : Probe (Testkonto) lit SON DM", async () => {
    expect(await mutant("_dispo_chat_faden_mitglied", "if not public.dispo_gruppe_mitglied(p_profil) then return false; end if;", "",
      () => als(db, "probe", () => fehler(ulesen(DM("eva", "probe")))))).toBe("ok");
  });
  it("M10 CHECK de ma_chat_umfragen relâché (team:gruppe:.*) : la table accepte « team:gruppe:x »", async () => {
    await db.exec("begin");
    try {
      await db.exec(`alter table public.ma_chat_umfragen drop constraint ma_chat_umfragen_schluessel_check;
        alter table public.ma_chat_umfragen add constraint ma_chat_umfragen_schluessel_check check (
          schluessel ~ '^([a-z0-9_-]{1,40}:)?chat:konv:[^[:space:]]{1,200}$' or schluessel ~ '^dispo:' or schluessel ~ '^team:gruppe:.*$')`);
      expect(await fehler(db.query("insert into public.ma_chat_umfragen (id, schluessel, frage, optionen, von) values ('m10-u-x', 'team:gruppe:x', 'x', '{a,b}', $1)", [T.tom.sub]))).toBe("ok");
    } finally { await db.exec("rollback"); }
  });
  it("M8 forme du DM sans tri : la clé inversée devient un second fil", async () => {
    const unsortiert = "dispo:dm:" + [T.tom.sub, T.eva.sub].sort().reverse().join(":");
    expect(await mutant("_dispo_chat_faden_form", "and split_part(p_faden, ':', 3) < split_part(p_faden, ':', 4))", ")",
      () => als(db, "tom", () => fehler(ulesen(unsortiert))))).toBe("ok");
  });
});
