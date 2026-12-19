// ============================================================
//  11.11.2026 · HOTFIX team-glocke — 20261111430100 sous Postgres (PGlite, et
//  rejoué sur un Postgres 16 natif : docs/schalter/glocke-team.md, « Preuve »).
//  Chaque message de groupe Team ou d'Alle crée UNE entrée regroupée dans la
//  cloche de chaque AUTRE membre actif (typ team_nachricht, sans le texte, ziel
//  = le fil), jamais chez l'auteur, ni chez un non-membre, ni chez qui a archivé
//  la conversation. ROUGE sans 430100 (le constat), VERT avec. AUS → rien.
//  Tout est INVENTÉ.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

export const HOTFIX = "20261111430100_hotfix_team_glocke.sql";
// 18.11.2026 : HF-GLOCKE-ALLE (20261118100000) réécrit team_alle_glocke_nach, la cloche « Alle » de 430100 ;
// le constat « sans le hotfix » doit donc retirer aussi sa suite, sinon la cloche revient par elle.
export const SUITE = "20261118100000_hotfix_team_alle_glocke_intern.sql";
// ACTE DE REGISTRE 18.11 (HF-GLOCKE-AN) : deux autres suites réécrivent ces fonctions — 20261118110000 (groupe,
// josan.intern) et 20261118120000 (an = konto:<p>). Le déclencheur de 428000 les appellerait : le constat les retire
// aussi. Même assertion (0 cloche sans le hotfix), même exigence : seule la liste des suites retirées s'allonge.
// ACTE DE REGISTRE 18.11 (HF-GLOCKE-ZIEL) : 20261118130000 réécrit aussi ces fonctions (ziel.tab = "chat") → retirée du constat ;
// et le ziel attendu (exact, toEqual) gagne tab: "chat" — l'onglet Team du Mitarbeiter. Même exigence d'égalité exacte, une clé de plus.
export const SUITEN = [SUITE, "20261118110000_hotfix_team_gruppe_glocke_intern.sql", "20261118120000_hotfix_team_glocke_an_konto.sql", "20261118130000_hotfix_team_glocke_ziel_tab.sql"];
const id = (n) => KONTEN[n].sub;
const schalter = (db, an) => db.query(
  "insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value",
  [JSON.stringify({ "glocke:team_gruppe": an ? "an" : "aus", "glocke:team_alle": an ? "an" : "aus" })]);
const glocken = async (db, wer, praefix) => (await db.query(
  "select quelle_id, typ, titel, text, ziel, gelesen_am from public.notifications where empfaenger_id = $1 and quelle_id like $2 order by quelle_id",
  [id(wer), praefix + "%"])).rows;

async function welt({ ohne = [] } = {}) {
  const db = await weltAufbauen({ ohne });
  await schalter(db, true);
  const rpc = (wer, sql, p = []) => als(db, wer, () => db.query(sql, p));
  // un groupe Team : tom (créateur, Verwalter), eva, anna — ben n'en est PAS
  const g = (await rpc("tom", "select public.team_gruppe_anlegen('Halle Nord', 'allgemein', $1) r", [[id("eva"), id("anna")]])).rows[0].r;
  return { db, rpc, g };
}

describe("constat : sans 430100 un message de groupe Team ou d'Alle ne sonne chez personne", () => {
  it("rouge avant (la cause du hotfix)", async () => {
    expect(migrationsListe()).toContain(HOTFIX);
    const { db, rpc, g } = await welt({ ohne: [HOTFIX, ...SUITEN.filter((f) => migrationsListe().includes(f))] });
    try {
      await rpc("tom", "select public.team_gruppe_senden($1, 'grp-vorher-1', 'Hallo', false)", [g]);
      await rpc("anna", "select public.team_alle_senden('alle-vorher-1', 'Moin')");
      expect((await db.query("select count(*)::int n from public.notifications where typ = 'team_nachricht'")).rows[0].n).toBe(0);
    } finally { await db.close(); }
  }, 600_000);
});

describe("avec 430100 (interrupteurs AN)", () => {
  let db, rpc, g;
  beforeAll(async () => { ({ db, rpc, g } = await welt()); }, 600_000);
  afterAll(async () => { await db?.close(); });
  const q = (wer) => `tgn:${g}:konto:${id(wer)}`;

  it("groupe Team : chaque autre membre, sans le texte, ziel = le fil", async () => {
    await rpc("tom", "select public.team_gruppe_senden($1, 'grp-000001', 'Geheimer Inhalt', false)", [g]);
    for (const wer of ["eva", "anna"]) {
      const l = await glocken(db, wer, "tgn:");
      expect(l).toHaveLength(1);
      expect(l[0]).toMatchObject({ quelle_id: q(wer), typ: "team_nachricht", titel: "Halle Nord", text: "Neue Nachricht von Tom", gelesen_am: null });
      expect(l[0].ziel).toEqual({ tab: "chat", dispoTeam: "g:" + g, team: { art: "gruppe", gruppeId: g }, nachricht: "grp-000001" });
    }
    expect(JSON.stringify((await db.query("select titel, text, ziel from public.notifications")).rows)).not.toContain("Geheimer");
  });

  it("l'auteur ne se notifie pas", async () => {
    expect(await glocken(db, "tom", "tgn:")).toEqual([]);
    await rpc("anna", "select public.team_gruppe_senden($1, 'grp-000002', 'Von Anna', false)", [g]);
    expect(await glocken(db, "tom", "tgn:")).toHaveLength(1);
    expect((await glocken(db, "anna", "tgn:"))[0].ziel.nachricht).toBe("grp-000001");   // la sienne n'a pas bougé
  });

  it("un non-destinataire (hors groupe) ne reçoit rien", async () => {
    expect(await glocken(db, "ben", "tgn:")).toEqual([]);
  });

  it("regroupement : plusieurs messages = UNE entrée, mise à jour et de nouveau non lue", async () => {
    await db.query("update public.notifications set gelesen_am = now() where quelle_id = $1", [q("eva")]);
    await rpc("tom", "select public.team_gruppe_dringend_senden($1, 'grp-000003', 'Sofort')", [g]);
    await rpc("anna", "select public.team_gruppe_zitat_senden($1, 'grp-000004', 'Antwort', 'grp-000001', false)", [g]);
    await rpc("anna", "select public.team_gruppe_zitat_senden($1, 'grp-000004', 'Antwort', 'grp-000001', false)", [g]);   // rejeu
    const l = await glocken(db, "eva", "tgn:");
    expect(l).toHaveLength(1);
    expect(l[0]).toMatchObject({ text: "Neue Nachricht von Anna", gelesen_am: null });
    expect(l[0].ziel.nachricht).toBe("grp-000004");
    expect((await db.query("select count(*)::int n from public.notifications where quelle_id like 'tgn:%'")).rows[0].n).toBe(3);   // eva, anna, tom
  });

  it("un membre sorti ou qui a archivé la conversation ne reçoit rien", async () => {
    await rpc("anna", "select public.team_chat_archiv_setzen($1, true)", ["g:" + g]).catch(() => null);   // archive Dispo seulement
    await rpc("eva", "select public.team_chat_archiv_setzen($1, true)", ["g:" + g]);
    await db.query("delete from public.notifications where quelle_id like 'tgn:%'");
    await rpc("tom", "select public.team_gruppe_senden($1, 'grp-000005', 'Nach Archiv', false)", [g]);
    expect(await glocken(db, "eva", "tgn:")).toEqual([]);
    expect(await glocken(db, "anna", "tgn:")).toHaveLength(1);
    await rpc("eva", "select public.team_chat_archiv_setzen($1, false)", ["g:" + g]);
    await rpc("anna", "select public.team_gruppe_verlassen($1)", [g]);
    await rpc("tom", "select public.team_gruppe_senden($1, 'grp-000006', 'Nach Austritt', false)", [g]);
    expect((await glocken(db, "anna", "tgn:"))[0].ziel.nachricht).toBe("grp-000005");
    expect((await glocken(db, "eva", "tgn:"))[0].ziel.nachricht).toBe("grp-000006");
  });

  it("Unterweisung mit Lesebestätigung : pas de team_nachricht en double (260300 la sonne)", async () => {
    const u = (await rpc("tom", "select public.team_gruppe_anlegen('Sicherheit', 'unterweisung', $1) r", [[id("eva")]])).rows[0].r;
    await rpc("tom", "select public.team_gruppe_senden($1, 'unt-000001', 'Helm', true)", [u]);
    expect(await glocken(db, "eva", `tgn:${u}`)).toEqual([]);
    expect(await glocken(db, "eva", "tg:unt-000001")).toHaveLength(1);
  });

  it("Alle : une entrée regroupée par autre membre actif ; ni l'auteur, ni compte désactivé, ni Testkonto", async () => {
    await rpc("anna", "select public.team_alle_senden('alle-000001', 'An alle')");
    await rpc("ben", "select public.team_alle_senden('alle-000002', 'Auch an alle')");
    for (const wer of ["tom", "eva"]) {
      const l = await glocken(db, wer, "tan:");
      expect(l).toHaveLength(1);
      expect(l[0]).toMatchObject({ typ: "team_nachricht", titel: "Alle", text: "Neue Nachricht von Ben" });
      expect(l[0].ziel).toEqual({ tab: "chat", dispoTeam: "alle", team: { art: "alle" }, nachricht: "alle-000002" });
    }
    expect((await glocken(db, "ben", "tan:"))[0].ziel.nachricht).toBe("alle-000001");
    expect((await glocken(db, "anna", "tan:"))[0].ziel.nachricht).toBe("alle-000002");
    for (const wer of ["alt", "probe", "cem"]) expect(await glocken(db, wer, "tan:")).toEqual([]);
  });

  it("groupe Dispo (inchangé) : le collègue reçoit, l'auteur non, un Mitarbeiter hors groupe non", async () => {
    await rpc("tom", "select public.dispo_gruppe_senden('dg-000001', '{\"text\":\"Hallo Dispo\"}'::jsonb)");
    expect(await glocken(db, "eva", "dg:dg-000001")).toHaveLength(1);
    expect(await glocken(db, "tom", "dg:dg-000001")).toEqual([]);
    expect(await glocken(db, "anna", "dg:dg-000001")).toEqual([]);
  });

  it("interrupteurs AUS : rien de neuf (avant, mot pour mot)", async () => {
    await schalter(db, false);
    try {
      const vorher = (await db.query("select count(*)::int n, max(created_at) t from public.notifications where typ = 'team_nachricht'")).rows[0];
      await rpc("tom", "select public.team_gruppe_senden($1, 'grp-aus-01', 'x', false)", [g]);
      await rpc("anna", "select public.team_alle_senden('alle-aus-01', 'x')");
      expect((await db.query("select count(*)::int n, max(created_at) t from public.notifications where typ = 'team_nachricht'")).rows[0]).toEqual(vorher);
    } finally { await schalter(db, true); }
  });

  it("rejouable : la migration rejouée ne double ni déclencheur ni cloche", async () => {
    const fs = await import("node:fs");
    await db.exec(__anwenden(() => fs.readFileSync("supabase/migrations/" + HOTFIX, "utf8")));
    for (const f of SUITEN.filter((x) => migrationsListe().includes(x))) await db.exec(__anwenden(() => fs.readFileSync("supabase/migrations/" + f, "utf8")));   // l'ordre du dépôt : les suites restent la dernière définition
    expect((await db.query("select count(*)::int n from pg_trigger where tgname in ('trg_hotfix_team_glocke', 'trg_hotfix_team_alle_glocke')")).rows[0].n).toBe(2);
    await db.query("delete from public.notifications where quelle_id like 'tgn:%'");
    await rpc("tom", "select public.team_gruppe_senden($1, 'grp-000007', 'y', false)", [g]);
    expect(await glocken(db, "eva", "tgn:")).toHaveLength(1);
  });
});

describe("HF-GLOCKE-GRUPPE (20261118110000) : le 2e message de groupe pendant que la cloche n'est pas lue", () => {
  // Le 42501 de la prod (notification_update_schutz) ne se reproduit pas sous PGlite (essayé : sans la suite, le
  // 2e message passe aussi) : ce banc tient le GESTE — l'envoi passe, la cloche est mise à jour, une seule entrée,
  // josan.intern rendu — et la DÉFINITION en vigueur, qui doit être celle de la suite (josan.intern on / v_alt).
  const GRUPPE = "20261118110000_hotfix_team_gruppe_glocke_intern.sql";
  it("l'envoi passe, UNE entrée mise à jour (dernier message, non lue), josan.intern rendu", async () => {
    if (!migrationsListe().includes(GRUPPE)) return;
    const { db, rpc, g } = await welt();
    try {
      await rpc("tom", "select public.team_gruppe_senden($1, 'grp-z-1', 'Eins', false)", [g]);
      await rpc("tom", "select public.team_gruppe_senden($1, 'grp-z-2', 'Zwei', false)", [g]);
      for (const wer of ["eva", "anna"]) {
        const l = await glocken(db, wer, "tgn:");
        expect(l).toHaveLength(1);
        expect(l[0]).toMatchObject({ text: "Neue Nachricht von Tom", gelesen_am: null });
        expect(l[0].ziel.nachricht).toBe("grp-z-2");
      }
      expect((await db.query("select coalesce(current_setting('josan.intern', true), '') v")).rows[0].v).not.toBe("on");
      const def = (await db.query("select pg_get_functiondef('public.team_gruppe_glocke_nach()'::regprocedure) d")).rows[0].d;
      expect(def).toContain("set_config('josan.intern', 'on', true)");
      expect(def).toContain("set_config('josan.intern', v_alt, true)");
    } finally { await db.close(); }
  }, 600_000);
});
