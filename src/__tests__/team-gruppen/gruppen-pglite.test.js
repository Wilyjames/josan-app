// ============================================================
//  07.11.2026 · TEAM-CHAT · ÉTAPE 5 — LES GROUPES, BANC DES GARDES (pglite).
//  Toutes les migrations du dépôt, des comptes INVENTÉS (team-t2k/_welt.js
//  + « vera », Verwaltung, sans le droit). Rouge sans 20261108203200 (tables
//  et RPC absentes) ; GRUPPEN_MUTANT=1 ouvre la porte « verwalten » au simple
//  membre (le droit n'est plus exigé) et fait rougir ④ à ⑦ (mesuré : 4 rouges).
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import process from "node:process";
import { weltAufbauen, als, code, eins, KONTEN } from "../team-t2k/_welt.js";

const MIG = "20261108203200_team_gruppen.sql";
const VERA = { sub: "00000000-0000-4000-8000-000007110799", email: "vera.verwaltung@t2k.test", name: "Vera Verwaltung" };
const id = (n) => KONTEN[n].sub;
let db, g;   // g = groupe Unterweisung de Tom (Eva, Anna, Ben)

const rpc = (wer, sql, p = []) => als(db, wer, () => db.query(sql, p));
const zeile = async (wer, sql, p) => (await rpc(wer, sql, p)).rows[0];

beforeAll(async () => {
  db = await weltAufbauen();
  await db.query("insert into auth.users (id, email) values ($1, $2)", [VERA.sub, VERA.email]);
  await db.query("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, $2, 'disposition', 'verwaltung', $3, true)",
    [VERA.sub, VERA.email, VERA.name]);
  if (process.env.GRUPPEN_MUTANT === "1") {
    await db.exec(`create or replace function public.team_gruppe_darf_verwalten(p_gruppe uuid, p_profil uuid) returns boolean
      language sql stable security definer set search_path = '' as $$
      select exists (select 1 from public.team_gruppen_mitglieder m where m.gruppe = p_gruppe and m.profil = p_profil) $$;`);
  }
}, 240000);

describe("team_gruppen · tables fermées, porte d'entrée", () => {
  it("① RLS active sans policy, aucun droit de table pour anon/authenticated ; la classe de chaque table est écrite", async () => {
    for (const t of ["team_gruppen", "team_gruppen_mitglieder", "team_gruppen_nachrichten", "team_gruppen_bestaetigungen"]) {
      const r = await eins(db, "select c.relrowsecurity rls, (select count(*) from pg_policy p where p.polrelid = c.oid)::int pol from pg_class c where c.oid = ('public.' || $1)::regclass", [t]);
      expect(r, t).toEqual({ rls: true, pol: 0 });
      // Le décor rend les droits de table de Supabase APRÈS les migrations (supabaseTischrechte) : on juge l'effet,
      // RLS sans policy = rien de lisible, rien d'écrivable en direct, même avec un droit de table.
      for (const wer of [null, "tom", "anna"]) {
        const r = await rpc(wer, `select count(*)::int n from public.${t}`).catch((e) => ({ rows: [{ n: e.code }] }));
        expect([0, "42501"], t + " " + wer).toContain(r.rows[0].n);
      }
      expect((await eins(db, "select klasse from public.tabellen_klassen where tabelle = $1", [t])).klasse, t).toBe("betrieb");
    }
    expect(await code(rpc("tom", "insert into public.team_gruppen (name, typ) values ('x', 'allgemein')"))).toBe("42501");
  });

  it("② le droit schreiben.chat_gruppen : catalogue + semis (master, chefin, teamleiter, einsatzleiter) ; anon, inactif, Testkonto refusés partout", async () => {
    const k = await eins(db, "select art, standard from public.rechte_katalog where recht = 'schreiben.chat_gruppen'");
    expect(k).toEqual({ art: "schreiben", standard: ["master", "chefin", "teamleiter", "einsatzleiter"] });
    const rollen = (await db.query("select rolle::text r from public.role_permissions where permission = 'schreiben.chat_gruppen' order by 1")).rows.map((x) => x.r);
    expect(rollen).toEqual(["administrator", "einsatzleiter", "geschaeftsfuehrung", "teamleiter"]);
    for (const wer of [null, "alt", "probe", "cem"]) {
      expect(await code(rpc(wer, "select public.team_gruppen_meine()")), String(wer)).toBe("42501");
      expect(await code(rpc(wer, "select public.team_gruppe_anlegen('X', 'allgemein', '{}')")), String(wer)).toBe("42501");
    }
  });
});

describe("team_gruppen · créer, renommer, membres", () => {
  it("③ sans le droit (Verwaltung, Mitarbeiter) : pas de création ; avec : le créateur est Verwalter, les membres actifs seulement", async () => {
    expect(await code(rpc("anna", "select public.team_gruppe_anlegen('Kolonne', 'allgemein', '{}')"))).toBe("42501");
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: VERA.sub, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { expect(await code(db.query("select public.team_gruppe_anlegen('Büro', 'allgemein', '{}')"))).toBe("42501"); }
    finally { await db.exec("reset role"); }
    // un membre inactif ou Testkonto est refusé
    expect(await code(rpc("tom", "select public.team_gruppe_anlegen('X', 'allgemein', $1)", [[id("cem")]]))).toBe("22023");
    expect(await code(rpc("tom", "select public.team_gruppe_anlegen('X', 'quiz', '{}')"))).toBe("22023");
    g = (await zeile("tom", "select public.team_gruppe_anlegen('  Sicherheit   Halle 3 ', 'unterweisung', $1) g", [[id("eva"), id("anna"), id("ben")]])).g;
    const m = (await db.query("select profil, verwalter from public.team_gruppen_mitglieder where gruppe = $1 order by verwalter desc, profil", [g])).rows;
    expect(m.length).toBe(4);
    expect(m.filter((x) => x.verwalter).map((x) => x.profil)).toEqual([id("tom")]);
    expect((await eins(db, "select name, typ from public.team_gruppen where id = $1", [g]))).toEqual({ name: "Sicherheit Halle 3", typ: "unterweisung" });
  });

  it("④ renommer / image / membres : le Verwalter avec le droit, jamais un simple membre ; le dernier Verwalter reste", async () => {
    expect(await code(rpc("anna", "select public.team_gruppe_umbenennen($1, 'Meins')", [g]))).toBe("42501");
    expect(await code(rpc("anna", "select public.team_gruppe_mitglieder_setzen($1, '{}', $2)", [g, [id("ben")]]))).toBe("42501");
    expect(await code(rpc("anna", "select public.team_gruppe_bild_setzen($1, 'data:image/png;base64,AAAA')", [g]))).toBe("42501");
    expect(await code(rpc("tom", "select public.team_gruppe_umbenennen($1, 'Sicherheit Halle 4')", [g]))).toBe("ok");
    expect(await code(rpc("tom", "select public.team_gruppe_bild_setzen($1, 'javascript:alert(1)')", [g]))).toBe("22023");
    expect(await code(rpc("tom", "select public.team_gruppe_bild_setzen($1, 'data:image/png;base64,iVBORw0KGgo=')", [g]))).toBe("ok");
    expect(await code(rpc("tom", "select public.team_gruppe_mitglieder_setzen($1, '{}', '{}', $2)", [g, []]))).toBe("22023");
    expect(await code(rpc("tom", "select public.team_gruppe_mitglieder_setzen($1, '{}', $2)", [g, [id("tom")]]))).toBe("22023");
    expect((await eins(db, "select name from public.team_gruppen where id = $1", [g])).name).toBe("Sicherheit Halle 4");
  });

  it("⑤ un MA nommé Verwalter (sans le droit) ne verwaltet rien ; Eva Verwalter (avec le droit), oui", async () => {
    expect(await code(rpc("tom", "select public.team_gruppe_mitglieder_setzen($1, '{}', '{}', $2)", [g, [id("tom"), id("eva"), id("anna")]]))).toBe("ok");
    expect(await code(rpc("anna", "select public.team_gruppe_umbenennen($1, 'Anna')", [g]))).toBe("42501");
    expect(await code(rpc("anna", "select public.team_gruppe_senden($1, 'anna_u_0001', 'Lies das', true)", [g]))).toBe("42501");
    expect(await code(rpc("eva", "select public.team_gruppe_umbenennen($1, 'Sicherheit Halle 3')", [g]))).toBe("ok");
    expect((await zeile("anna", "select public.team_gruppe_lesen($1) j", [g])).j.verwalter).toBe(false);
  });
});

describe("team_gruppen · le fil et la Lesebestätigung", () => {
  it("⑥ seuls les membres lisent et écrivent ; un non-membre ne lit rien, pas même les noms", async () => {
    const h = await zeile("tom", "select public.team_gruppe_anlegen('Projekt Nord', 'projekt', $1) g", [[id("anna")]]);
    expect(await code(rpc("ben", "select public.team_gruppe_lesen($1)", [h.g]))).toBe("42501");
    expect(await code(rpc("ben", "select public.team_gruppe_senden($1, 'ben_x_00001', 'hallo')", [h.g]))).toBe("42501");
    expect((await zeile("ben", "select public.team_gruppen_meine() j")).j.gruppen.map((x) => x.name)).toEqual(["Sicherheit Halle 3"]);
    expect(await code(rpc("anna", "select public.team_gruppe_senden($1, 'anna_p_00001', 'Bin da')", [h.g]))).toBe("ok");
    // même id rejouée : rien de neuf ; l'id d'un autre : refusée
    expect(await code(rpc("anna", "select public.team_gruppe_senden($1, 'anna_p_00001', 'Bin da')", [h.g]))).toBe("ok");
    expect(await code(rpc("tom", "select public.team_gruppe_senden($1, 'anna_p_00001', 'überschrieben')", [h.g]))).toBe("42501");
    // Lesebestätigung seulement dans une Unterweisung
    expect(await code(rpc("tom", "select public.team_gruppe_senden($1, 'tom_p_000001', 'x', true)", [h.g]))).toBe("42501");
    const j = (await zeile("tom", "select public.team_gruppe_lesen($1) j", [h.g])).j;
    expect(j.nachrichten.map((n) => [n.wer, n.text])).toEqual([["Anna Arndt", "Bin da"]]);
    expect(JSON.stringify(j)).not.toMatch(/@/);   // jamais une adresse
  });

  it("⑦ Unterweisung : chacun confirme SA lecture, une fois ; pas la sienne, pas une retirée ; le Nachweis reste à la personne", async () => {
    expect(await code(rpc("tom", "select public.team_gruppe_senden($1, 'tom_u_000001', 'PSA-Pflicht ab Montag', true)", [g]))).toBe("ok");
    expect(await code(rpc("tom", "select public.team_gruppe_bestaetigen('tom_u_000001')"))).toBe("22023");
    expect(await code(rpc("ben", "select public.team_gruppe_bestaetigen('tom_u_000001')"))).toBe("ok");
    expect(await code(rpc("ben", "select public.team_gruppe_bestaetigen('tom_u_000001')"))).toBe("ok");
    expect(await code(rpc("ben", "select public.team_gruppe_bestaetigen('anna_p_00001')"))).toBe("42501");   // pas membre de Nord
    const tomSicht = (await zeile("tom", "select public.team_gruppe_lesen($1) j", [g])).j.nachrichten.find((n) => n.id === "tom_u_000001");
    expect(tomSicht).toMatchObject({ bestaetigung: true, bestaetigt_zahl: 1, bestaetigt_von: ["Ben Bauer"] });
    const benSicht = (await zeile("ben", "select public.team_gruppe_lesen($1) j", [g])).j.nachrichten.find((n) => n.id === "tom_u_000001");
    expect(benSicht).toMatchObject({ bestaetigt: true, bestaetigt_von: null });   // un membre ne voit pas qui
    expect((await zeile("anna", "select public.team_gruppen_meine() j")).j.gruppen.find((x) => x.typ === "unterweisung").offen).toBe(1);
    // Ben quitte la groupe : son Nachweis reste ; Anna ne voit que les siens (aucun)
    expect(await code(rpc("tom", "select public.team_gruppe_mitglieder_setzen($1, '{}', $2)", [g, [id("ben")]]))).toBe("ok");
    const nw = (await rpc("ben", "select nachricht_id, gruppe from public.team_gruppen_meine_nachweise()")).rows;
    expect(nw).toEqual([{ nachricht_id: "tom_u_000001", gruppe: "Sicherheit Halle 3" }]);
    expect((await rpc("anna", "select * from public.team_gruppen_meine_nachweise()")).rows).toEqual([]);
    // retirée : plus de confirmation, le texte disparaît
    expect(await code(rpc("anna", "select public.team_gruppe_zurueckziehen('tom_u_000001')"))).toBe("42501");
    expect(await code(rpc("tom", "select public.team_gruppe_zurueckziehen('tom_u_000001')"))).toBe("ok");
    expect(await code(rpc("anna", "select public.team_gruppe_bestaetigen('tom_u_000001')"))).toBe("22023");
    expect((await zeile("anna", "select public.team_gruppe_lesen($1) j", [g])).j.nachrichten[0]).toMatchObject({ text: null, zurueckgezogen: true });
  });

  it("⑧ les helpers internes ne sont pas appelables par le client ; les RPC jamais par anon", async () => {
    for (const f of ["team_gruppe_konto(uuid)", "team_gruppe_mitglied(uuid,uuid)", "team_gruppe_darf_verwalten(uuid,uuid)", "team_gruppe_ich()"])
      expect((await eins(db, "select has_function_privilege('authenticated', 'public.' || $1, 'execute') a", [f])).a, f).toBe(false);
    for (const f of ["team_gruppe_anlegen(text,text,uuid[])", "team_gruppe_lesen(uuid)", "team_gruppe_senden(uuid,text,text,boolean)",
      "team_gruppe_bestaetigen(text)", "team_gruppen_meine()", "team_gruppen_meine_nachweise()", "team_gruppe_kandidaten(uuid)"])
      expect((await eins(db, "select has_function_privilege('anon', 'public.' || $1, 'execute') a", [f])).a, f).toBe(false);
    // les candidats : noms seuls, actifs, pas de Testkonto, pour qui a le droit
    expect(await code(rpc("anna", "select * from public.team_gruppe_kandidaten(null)"))).toBe("42501");
    const k = (await rpc("tom", "select name from public.team_gruppe_kandidaten(null)")).rows.map((r) => r.name);
    expect(k).toEqual(expect.arrayContaining(["Eva Einsatz", "Anna Arndt", "Ben Bauer"]));
    expect(k).not.toEqual(expect.arrayContaining(["Probe"]));
    expect(k).not.toContain("Cem Cakir");
    expect(k).not.toContain("Alt Weg");
  });
});

export { MIG };
