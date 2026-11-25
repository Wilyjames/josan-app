// ============================================================
//  TAGESBERICHT · G1 — AUFTRAG (20261125260000) sous un vrai Postgres (PGlite, toutes les migrations ;
//  les migrations du module jouées APRÈS les droits de table de Supabase, comme en prod ; la nôtre jouée à part
//  pour mesurer avant / après). Concept TB.2 v7 §4 G, axe T6 §2.1–2.2. Données INVENTÉES, rôles seulement.
//  Le jour de Berlin est celui de la base (tagesbericht_heute) ; l'âge d'un Auftrag se règle en base
//  (erstellt_am reculé) pour juger le délai de quittance sans attendre.
//   ⓪ sans la migration : aucune RPC (42883) ; puis la migration ; refus · clé tagesbericht:auftrag absente ou
//     « aus », module absent ou « aus » → les 5 RPC 42501, rien écrit
//   ① refus · anon, Mitarbeiter, bureau inactif, GF inactive → 42501, rien écrit
//   ② Abteilung : leitung ; refus · bureau → 42501 ; refus · fonction inconnue / archivée, rolle mal formée → 22023 ;
//     rejeu sans écriture ; null = aucune
//   ③ anlegen : refus · porte e18_01 non scharf → 42501 ; refus · bureau → 42501 ; refus nommés 22023 (id, fonction
//     inconnue, archivée, sans Abteilung, sans Frist, Frist passée, Frist trop loin, non besetzt) ; né ; rejeu
//     identique ; refus · id déjà prise autrement → 22023
//   ④ lesen : la leitung tout (empfang complet, Abteilungen) ; le titulaire ; le remplaçant ne le voit pas avant
//     4 h (titulaire présent) ; un bureau sans la fonction ne voit rien ; refus · datum hors fenêtre → 22023
//   ⑤ règle ohne Quittung : après 4 h sans quittance, les remplaçants le voient (als vertretung, aucun grund)
//   ⑥ règle vertretung_aktiv : titulaire absent → le remplaçant le voit tout de suite ; jamais le statut
//   ⑦ Übernehmen : refus · non visible → 42501 ; titulaire → art haupt ; rejeu = même ligne ; refus · un autre →
//     PT409 « Schon übernommen » (jamais 40001, règle 20261021225500) ; quittancé par un autre, le remplaçant ne le voit plus ; remplaçant (ohne
//     Quittung) → art vertretung ; deux remplaçants à la fois : un seul passe ; refus · Auftrag inconnu → 22023
//   ⑧ Auskunft : soi seul, aucun paramètre de profil
//   ⑨ aucune ligne neuve dans event_log ni app_state (le magasin des todos n'est jamais écrit par le serveur)
//   ⑩ refus · tables et fonctions internes en direct → 42501 ; droits EXECUTE ; RLS ; role_permissions intact ;
//     texte de la migration (aucun DELETE, aucun droit, aucune paie, aucune tagesbericht_traeger_am)
//   ⑩bis « Nie löschen » : service_role = SELECT, INSERT, UPDATE seulement (ni DELETE ni TRUNCATE, 42501, lignes gardées)
//   ⑪ le délai de quittance du serveur = QUITTUNG_STUNDEN du client
//   ⑫ aller → retour (fonctions parties, tables et lignes gardées, la base marche) → re-aller
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, code } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen, ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { QUITTUNG_STUNDEN } from "../auftrag.js";

const MIG = "20261125260000_tagesbericht_auftrag.sql";
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261125260000_tagesbericht_auftrag_inverse.sql");
const RPC = ["tagesbericht_auftrag_abteilung_setzen(text,text)", "tagesbericht_auftrag_anlegen(text,text,timestamptz)",
  "tagesbericht_auftraege_lesen(date)", "tagesbericht_auftrag_uebernehmen(text)", "tagesbericht_auftrag_auskunft()"];
const HELFER = ["tagesbericht_auftrag_an()", "tagesbericht_auftrag_konto()", "tagesbericht_auftrag_quittung_stunden()",
  "tagesbericht_auftrag_traeger(uuid,date)", "tagesbericht_auftrag_sicht(uuid,date)", "tagesbericht_auftrag_json(text,text,uuid)"];
const TABELLEN = ["tagesbericht_funktion_abteilungen", "tagesbericht_auftraege", "tagesbericht_auftrag_empfang"];

const uid = (i) => `00000000-0000-4000-8000-0000112526${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:   { sub: uid(1), email: "leitung-a@tbg1.test", role: "disposition", drole: "chefin",     name: "Leitung A", aktiv: true },
  haupt: { sub: uid(2), email: "person-b@tbg1.test", role: "disposition", drole: "kraftstoff", name: "Person B",  aktiv: true },
  vert1: { sub: uid(3), email: "person-c@tbg1.test", role: "disposition", drole: "verwaltung", name: "Person C",  aktiv: true },
  vert2: { sub: uid(4), email: "person-d@tbg1.test", role: "disposition", drole: "verwaltung", name: "Person D",  aktiv: true },
  fremd: { sub: uid(5), email: "person-e@tbg1.test", role: "disposition", drole: "lnb",        name: "Person E",  aktiv: true },
  ma:   { sub: uid(6), email: "person-f@tbg1.test", role: "mitarbeiter", maId: "ma-f-tbg1",   name: "Person F",  aktiv: true },
  ina:  { sub: uid(7), email: "person-g@tbg1.test", role: "disposition", drole: "verwaltung", name: "Person G",  aktiv: false },
  gfx:  { sub: uid(8), email: "leitung-h@tbg1.test", role: "disposition", drole: "chefin",    name: "Leitung H", aktiv: false },
});

let db, rechteVorher, zaehlerVorher, HEUTE;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(wer, fn) {
  const claims = wer === "dienst" ? { role: "service_role" } : wer ? { sub: K[wer].sub, role: "authenticated" } : { role: "anon" };
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(claims)]);
  await db.exec(wer === "dienst" ? "set role service_role" : wer ? "set role authenticated" : "set role anon");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const rpc = (wer, sql, p) => als(wer, () => q(sql, p)).then((r) => r[0].r);
const abteilung = (wer, f, r) => rpc(wer, "select public.tagesbericht_auftrag_abteilung_setzen($1, $2) r", [f, r]);
const anlegen = (wer, id, f, frist) => rpc(wer, "select public.tagesbericht_auftrag_anlegen($1, $2, $3::timestamptz) r", [id, f, frist]);
const lesen = (wer, datum = null) => rpc(wer, "select public.tagesbericht_auftraege_lesen($1) r", [datum]);
const uebernehmen = (wer, id) => rpc(wer, "select public.tagesbericht_auftrag_uebernehmen($1) r", [id]);
const auskunft = (wer) => rpc(wer, "select public.tagesbericht_auftrag_auskunft() r");
const stammSchreiben = (ops) => rpc("gf", "select public.tagesbericht_stamm_schreiben($1::jsonb) r", [JSON.stringify(ops)]);
const tagSchreiben = (wer, datum, t) => rpc(wer, "select public.tagesbericht_tag_schreiben($1, $2::jsonb, null) r", [datum, JSON.stringify(t)]);
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - 'tagesbericht:modul' - 'tagesbericht:auftrag') || excluded.value`,
  [JSON.stringify(werte)]);
const AN = { "tagesbericht:modul": "an", "tagesbericht:auftrag": "an" };
const e18 = (scharf) => q("update public.app_state_c15_schalter set scharf = $1 where tuer = 'e18_01'", [scharf]);
const frist = (stunden) => new Date(Date.now() + stunden * 3600_000).toISOString();
const altern = (id, stunden) => q(`update public.tagesbericht_auftraege set erstellt_am = now() - make_interval(hours => $2) where id = $1`, [id, stunden]);
const RECHTE = "select permission, rolle::text r from public.role_permissions order by 1, 2";
const schl = (x) => x.permission + "|" + x.r;
const stand = () => q(`select 'a' t, to_jsonb(x)::text v from public.tagesbericht_auftraege x
  union all select 'e', to_jsonb(e)::text from public.tagesbericht_auftrag_empfang e
  union all select 'b', to_jsonb(b)::text from public.tagesbericht_funktion_abteilungen b order by 1, 2`);
const zaehler = async () => ({
  event_log: (await eins("select count(*)::int n from public.event_log where tabelle is distinct from 'app_config' and tabelle is distinct from 'app_state_c15_schalter'")).n,
  event_log_tb: (await eins("select count(*)::int n from public.event_log where tabelle like 'tagesbericht%'")).n,
  app_state: (await eins("select count(*)::int n from public.app_state")).n,
  app_state_werte: (await eins("select coalesce(md5(string_agg(key || coalesce(value::text, ''), '|' order by key)), '') h from public.app_state")).h,
});
const ids = (r) => r.auftraege.map((a) => a.id);
const A = { erst: "tba-g1-erster-0001", zwei: "tba-g1-zweiter-0002", drei: "tba-g1-dritter-0003", vier: "tba-g1-vierter-0004" };

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  db = await weltAufbauen({ ohne: [MIG] });
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, $7)",
      [k.sub, k.email, k.role, k.drole || null, k.maId || null, k.name, k.aktiv]);
  }
  HEUTE = (await eins("select public.tagesbericht_heute()::text d")).d;
  await schalter({ "tagesbericht:modul": "an" });
  await stammSchreiben([
    { art: "funktion", id: "tank", name: "Tank", position: 1 },
    { art: "funktion", id: "ln", name: "Leistungsnachweise", position: 2 },
    { art: "funktion", id: "alt", name: "Altes Büro", position: 3 },
    { art: "funktion", id: "ohne", name: "Ohne Abteilung", position: 4 },
    { art: "zuordnung", id: uid(21), profil_id: K.haupt.sub, funktion_id: "tank", rolle: "haupt", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(22), profil_id: K.vert1.sub, funktion_id: "tank", rolle: "vertretung", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(23), profil_id: K.vert2.sub, funktion_id: "tank", rolle: "vertretung", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(24), profil_id: K.haupt.sub, funktion_id: "ohne", rolle: "haupt", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(25), profil_id: K.haupt.sub, funktion_id: "alt", rolle: "haupt", gueltig_ab: "2026-01-01" },
  ]);
  await schalter({});
  rechteVorher = await q(RECHTE);
  zaehlerVorher = await zaehler();
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("Tagesbericht · G1 · Auftrag", () => {
  it("⓪ sans la migration : aucune RPC (42883) ; puis la migration se joue", async () => {
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).toBeNull();
    await schalter(AN);
    expect(await code(lesen("haupt"))).toBe("42883");
    await schalter({});
    await spielen(db, MIG);
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).not.toBeNull();
    for (const t of TABELLEN) expect((await eins("select to_regclass('public.' || $1)::text t", [t])).t, t).not.toBeNull();
    expect((await eins("select scharf from public.app_state_c15_schalter where tuer = 'e18_01'")).scharf, "la porte reste comme elle était").toBe(false);
  });

  it("⓪ refus · clé tagesbericht:auftrag absente ou « aus » (module « an »), module absent ou « aus » : les 5 RPC → 42501, rien écrit", async () => {
    await e18(true);
    const vorher = await stand();
    for (const werte of [{ "tagesbericht:modul": "an" }, { "tagesbericht:modul": "an", "tagesbericht:auftrag": "aus" },
      { "tagesbericht:modul": "an", "tagesbericht:auftrag": "ja" },
      { "tagesbericht:auftrag": "an" }, { "tagesbericht:modul": "aus", "tagesbericht:auftrag": "an" }, {}]) {
      await schalter(werte);
      for (const wer of ["haupt", "gf"]) {
        const w = JSON.stringify(werte) + " " + wer;
        expect(await code(abteilung(wer, "tank", "kraftstoff")), w).toBe("42501");
        expect(await code(anlegen(wer, A.erst, "tank", frist(48))), w).toBe("42501");
        expect(await code(lesen(wer)), w).toBe("42501");
        expect(await code(uebernehmen(wer, A.erst)), w).toBe("42501");
        expect(await code(auskunft(wer)), w).toBe("42501");
      }
    }
    expect(await stand(), "rien écrit").toEqual(vorher);
    await e18(false);
  });

  it("① refus · anon, Mitarbeiter, bureau inactif, GF inactive : 42501, rien écrit", async () => {
    await schalter(AN);
    await e18(true);
    const vorher = await stand();
    for (const wer of [null, "ma", "ina", "gfx"]) {
      expect(await code(abteilung(wer, "tank", "kraftstoff")), String(wer)).toBe("42501");
      expect(await code(anlegen(wer, A.erst, "tank", frist(48))), String(wer)).toBe("42501");
      expect(await code(lesen(wer)), String(wer)).toBe("42501");
      expect(await code(uebernehmen(wer, A.erst)), String(wer)).toBe("42501");
      expect(await code(auskunft(wer)), String(wer)).toBe("42501");
    }
    expect(await stand()).toEqual(vorher);
    await e18(false);
  });

  it("② Abteilung : la leitung la pose ; refus · bureau → 42501 ; refus · fonction inconnue / archivée, rolle mal formée → 22023", async () => {
    await schalter(AN);
    expect(await code(abteilung("haupt", "tank", "kraftstoff")), "refus · bureau").toBe("42501");
    expect(await code(abteilung("gf", "gibtsnicht", "kraftstoff")), "refus · fonction inconnue").toBe("22023");
    expect(await code(abteilung("gf", null, "kraftstoff")), "refus · fonction null").toBe("22023");
    expect(await code(abteilung("gf", "tank", "Kraft-Stoff")), "refus · rolle mal formée").toBe("22023");
    expect(await stand(), "refus : rien écrit").toEqual([]);
    expect(await abteilung("gf", "tank", "kraftstoff")).toEqual({ funktion_id: "tank", rolle: "kraftstoff" });
    expect(await abteilung("gf", "alt", "verwaltung")).toEqual({ funktion_id: "alt", rolle: "verwaltung" });
    expect(await abteilung("gf", "ln", "lnb")).toEqual({ funktion_id: "ln", rolle: "lnb" });
    const z = await eins("select geaendert_am from public.tagesbericht_funktion_abteilungen where funktion_id = 'tank'");
    expect(await abteilung("gf", "tank", "kraftstoff"), "rejeu").toEqual({ funktion_id: "tank", rolle: "kraftstoff" });
    expect((await eins("select geaendert_am from public.tagesbericht_funktion_abteilungen where funktion_id = 'tank'")).geaendert_am, "rejeu sans écriture").toEqual(z.geaendert_am);
    expect(await abteilung("gf", "ohne", null), "null = aucune").toEqual({ funktion_id: "ohne", rolle: null });
    // la fonction « alt » s'archive ensuite : son Abteilung reste, la fonction ne reçoit plus rien
    await stammSchreiben([{ art: "funktion", id: "alt", name: "Altes Büro", position: 3, archiviert: true }]);
    expect(await code(abteilung("gf", "alt", "verwaltung")), "refus · fonction archivée").toBe("22023");
  });

  it("③ refus · porte e18_01 non scharf → 42501 (la garde des todos d'abord), rien écrit", async () => {
    await schalter(AN);
    await e18(false);
    const vorher = await stand();
    expect(await code(anlegen("gf", A.erst, "tank", frist(48)))).toBe("42501");
    expect(await stand()).toEqual(vorher);
  });

  it("③ refus · bureau → 42501 ; refus nommés → 22023 (id, fonction inconnue, archivée, sans Abteilung, sans Frist, Frist passée, trop loin, non besetzt), rien écrit", async () => {
    await schalter(AN);
    await e18(true);
    const vorher = await stand();
    expect(await code(anlegen("haupt", A.erst, "tank", frist(48))), "refus · bureau").toBe("42501");
    const faelle = [
      ["id mal formée", "TBA-1", "tank", frist(48)], ["id null", null, "tank", frist(48)],
      ["fonction inconnue", A.erst, "gibtsnicht", frist(48)], ["fonction archivée", A.erst, "alt", frist(48)],
      ["sans Abteilung", A.erst, "ohne", frist(48)], ["sans Frist", A.erst, "tank", null],
      ["Frist passée", A.erst, "tank", frist(-1)], ["Frist trop loin", A.erst, "tank", frist(24 * 400)],
      ["non besetzt", A.erst, "ln", frist(48)],
    ];
    for (const [n, id, f, fr] of faelle) expect(await code(anlegen("gf", id, f, fr)), "refus · " + n).toBe("22023");
    expect(await stand(), "rien écrit").toEqual(vorher);
  });

  it("③ un Auftrag naît (Abteilung au jour de l'envoi, Frist) ; rejeu identique = le même ; refus · id déjà prise autrement → 22023", async () => {
    await schalter(AN);
    await e18(true);
    const f = frist(48);
    const r = await anlegen("gf", A.erst, "tank", f);
    expect(r).toMatchObject({ id: A.erst, funktion_id: "tank", funktion: "Tank", rolle: "kraftstoff", als: null, ohne_quittung: false, empfang: null });
    expect(new Date(r.frist).toISOString()).toBe(f);
    expect(await anlegen("gf", A.erst, "tank", f), "rejeu").toEqual(r);
    expect((await eins("select count(*)::int n from public.tagesbericht_auftraege")).n).toBe(1);
    expect(await code(anlegen("gf", A.erst, "tank", frist(72))), "refus · même id, autre Frist").toBe("22023");
    expect(await code(anlegen("gf", A.erst, "ln", f)), "refus · même id, autre fonction").toBe("22023");
    expect((await eins("select erstellt_von from public.tagesbericht_auftraege where id = $1", [A.erst])).erstellt_von).toBe(K.gf.sub);
  });

  it("④ lesen : la leitung voit tout ; le titulaire le voit ; le remplaçant pas avant 4 h (titulaire présent) ; un bureau sans la fonction rien ; refus · datum hors fenêtre → 22023", async () => {
    await schalter(AN);
    const l = await lesen("gf");
    expect(l.datum).toBe(HEUTE);
    expect(l.quittung_stunden).toBe(4);
    expect(ids(l)).toEqual([A.erst]);
    expect(l.abteilungen).toEqual([{ funktion_id: "alt", rolle: "verwaltung" }, { funktion_id: "ln", rolle: "lnb" }, { funktion_id: "tank", rolle: "kraftstoff" }]);
    const h = await lesen("haupt", HEUTE);
    expect(ids(h)).toEqual([A.erst]);
    expect(h.auftraege[0]).toMatchObject({ als: "haupt", empfang: null, ohne_quittung: false });
    expect(h).not.toHaveProperty("abteilungen");
    expect(ids(await lesen("vert1")), "frais : le remplaçant ne le voit pas").toEqual([]);
    expect(ids(await lesen("vert2"))).toEqual([]);
    expect(ids(await lesen("fremd")), "sans la fonction : rien").toEqual([]);
    const gestern = (await eins("select (public.tagesbericht_heute() - 1)::text d")).d;
    expect(ids(await lesen("haupt", gestern)), "envoyé aujourd'hui : rien la veille").toEqual([]);
    for (const d of [-61, 8]) {
      const datum = (await eins("select (public.tagesbericht_heute() + $1::int)::text d", [d])).d;
      expect(await code(lesen("haupt", datum)), "refus · " + d).toBe("22023");
      expect(await code(lesen("gf", datum)), "refus · gf " + d).toBe("22023");
    }
  });

  it("⑤ règle ohne Quittung : après 4 h sans quittance, les deux remplaçants le voient (als vertretung, sans grund ni profil)", async () => {
    await schalter(AN);
    await altern(A.erst, 3);
    expect(ids(await lesen("vert1")), "3 h : pas encore").toEqual([]);
    await altern(A.erst, 5);
    for (const wer of ["vert1", "vert2"]) {
      const r = await lesen(wer);
      expect(ids(r), wer).toEqual([A.erst]);
      expect(r.auftraege[0]).toMatchObject({ als: "vertretung", ohne_quittung: true, empfang: null });
      expect(JSON.stringify(r)).not.toMatch(/grund|profil_id/);
    }
    expect(ids(await lesen("fremd"))).toEqual([]);
    expect((await lesen("gf")).auftraege[0].ohne_quittung).toBe(true);
  });

  it("⑥ règle vertretung_aktiv : titulaire absent ce jour → le remplaçant voit un Auftrag frais tout de suite ; jamais le statut", async () => {
    await schalter(AN);
    await anlegen("gf", A.zwei, "tank", frist(24));
    expect(ids(await lesen("vert1"))).toEqual([A.erst]);
    await tagSchreiben("haupt", HEUTE, { status: "krank", eintraege: [] });
    const r = await lesen("vert1");
    expect(ids(r)).toEqual([A.erst, A.zwei]);
    expect(r.auftraege[1]).toMatchObject({ als: "vertretung", ohne_quittung: false });
    expect(JSON.stringify(r), "jamais le statut ni sa raison").not.toMatch(/krank|urlaub|frei|grund|status/);
    expect(ids(await lesen("haupt")), "le titulaire le voit aussi").toEqual([A.erst, A.zwei]);
    // le titulaire revient (statut corrigé) : le remplaçant ne voit plus l'Auftrag frais
    const v = (await eins("select version from public.tagesbericht_tage where profil_id = $1 and datum = $2", [K.haupt.sub, HEUTE])).version;
    await rpc("haupt", "select public.tagesbericht_tag_schreiben($1, $2::jsonb, $3) r", [HEUTE, JSON.stringify({ status: "buero", eintraege: [] }), v]);
    expect(ids(await lesen("vert1"))).toEqual([A.erst]);
  });

  it("⑦ Übernehmen : refus · non visible → 42501 ; titulaire → haupt ; rejeu ; « Schon übernommen » → PT409 ; le remplaçant ne le voit plus ; refus · Auftrag inconnu → 22023", async () => {
    await schalter(AN);
    const vorher = await stand();
    expect(await code(uebernehmen("vert1", A.zwei)), "refus · frais, titulaire présent").toBe("42501");
    expect(await code(uebernehmen("fremd", A.erst)), "refus · sans la fonction").toBe("42501");
    expect(await code(uebernehmen("gf", A.erst)), "refus · la leitung ne porte pas la fonction").toBe("42501");
    expect(await code(uebernehmen("haupt", "tba-gibt-es-nicht")), "refus · inconnu").toBe("22023");
    expect(await code(uebernehmen("haupt", null)), "refus · null").toBe("22023");
    expect(await stand(), "refus : rien écrit").toEqual(vorher);
    const r = await uebernehmen("haupt", A.erst);
    expect(r).toMatchObject({ id: A.erst, als: "haupt", empfang: { art: "haupt", datum: HEUTE, von_mir: true } });
    expect(r.empfang).not.toHaveProperty("profil_id");
    expect(r.empfang).not.toHaveProperty("grund");
    expect(await uebernehmen("haupt", A.erst), "rejeu").toEqual(r);
    expect((await eins("select count(*)::int n from public.tagesbericht_auftrag_empfang")).n).toBe(1);
    const sp = await uebernehmen("vert1", A.erst).then(() => null, (e) => e);
    expect(sp && sp.code, "Schon übernommen → PT409").toBe("PT409");
    expect(sp.message).toBe("Schon übernommen");
    expect(ids(await lesen("vert1")), "quittancé par un autre : le remplaçant ne le voit plus").toEqual([]);
    const g = (await lesen("gf")).auftraege.find((a) => a.id === A.erst);
    expect(g.empfang).toMatchObject({ art: "haupt", grund: "haupt", datum: HEUTE, profil_id: K.haupt.sub });
    expect(g.ohne_quittung).toBe(false);
  });

  it("⑦ un remplaçant quittance après 4 h (art vertretung) ; deux remplaçants à la fois : un seul passe, l'autre PT409", async () => {
    await schalter(AN);
    await anlegen("gf", A.drei, "tank", frist(30));
    await altern(A.drei, 6);
    // PGlite : une seule connexion, les deux gestes passent l'un après l'autre (l'index unique tranche aussi en vrai)
    const a = await code(uebernehmen("vert1", A.drei));
    const b = await code(uebernehmen("vert2", A.drei));
    expect([a, b]).toEqual(["ok", "PT409"]);
    const sieger = "vert1";
    const r = (await lesen(sieger)).auftraege.find((x) => x.id === A.drei);
    expect(r).toMatchObject({ als: "vertretung", empfang: { art: "vertretung", von_mir: true } });
    const h = (await lesen("haupt")).auftraege.find((x) => x.id === A.drei);
    expect(h.empfang, "le titulaire voit « übernommen », jamais par qui").toEqual({ art: "vertretung", datum: HEUTE, am: h.empfang.am, von_mir: false });
    expect((await lesen("gf")).auftraege.find((x) => x.id === A.drei).empfang).toMatchObject({ grund: "ohne_quittung", profil_id: K[sieger].sub });
    expect((await eins("select count(*)::int n from public.tagesbericht_auftrag_empfang where auftrag_id = $1", [A.drei])).n).toBe(1);
  });

  it("⑧ Auskunft : ses quittances seulement, aucun paramètre de profil", async () => {
    await schalter(AN);
    const sig = await q(`select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname in ('tagesbericht_auftrag_auskunft', 'tagesbericht_auftraege_lesen', 'tagesbericht_auftrag_uebernehmen')
        and 'uuid'::regtype = any (p.proargtypes::regtype[])`);
    expect(sig, "aucun paramètre de profil").toEqual([]);
    const h = await auskunft("haupt");
    expect(h.quittungen.map((x) => [x.auftrag_id, x.art, x.grund, x.funktion_id])).toEqual([[A.erst, "haupt", "haupt", "tank"]]);
    expect(JSON.stringify(h)).not.toContain(K.vert1.sub);
    expect((await auskunft("fremd")).quittungen).toEqual([]);
    expect((await auskunft("gf")).quittungen).toEqual([]);
  });

  it("⑨ aucune ligne neuve dans event_log ni app_state (le serveur n'écrit jamais le magasin des todos)", async () => {
    expect(await zaehler()).toEqual(zaehlerVorher);
  });

  it("⑩ refus · tables et fonctions internes en direct → 42501 ; droits EXECUTE ; RLS ; role_permissions intact ; texte de la migration", async () => {
    await schalter(AN);
    for (const wer of ["haupt", "gf", null]) {
      for (const t of TABELLEN) {
        expect(await code(als(wer, () => q(`select * from public.${t}`))), `${wer} ${t}`).toBe("42501");
        const sp = { tagesbericht_funktion_abteilungen: "rolle", tagesbericht_auftraege: "rolle", tagesbericht_auftrag_empfang: "grund" }[t];
        expect(await code(als(wer, () => q(`update public.${t} set ${sp} = ${sp}`))), `${wer} ${t} update`).toBe("42501");
      }
      expect(await code(als(wer, () => q("insert into public.tagesbericht_auftrag_empfang (auftrag_id, profil_id, art, grund, datum) values ($1, $2, 'haupt', 'haupt', current_date)", [A.zwei, K.haupt.sub]))), String(wer)).toBe("42501");
      for (const f of HELFER) {
        const arg = f.includes("(uuid,date)") ? `('${K.haupt.sub}'::uuid, current_date)` : f.includes("(text,text,uuid)") ? `('${A.erst}', null, null)` : "()";
        expect(await code(als(wer, () => q(`select * from public.${f.split("(")[0]}${arg}`))), `${wer} ${f}`).toBe("42501");
      }
    }
    for (const f of RPC) {
      expect(await eins(`select has_function_privilege('anon', 'public.${f}', 'execute') anon,
        has_function_privilege('authenticated', 'public.${f}', 'execute') auth,
        (select prosecdef from pg_proc where oid = 'public.${f}'::regprocedure) def,
        (select proconfig from pg_proc where oid = 'public.${f}'::regprocedure) cfg`), f)
        .toEqual({ anon: false, auth: true, def: true, cfg: ['search_path=""'] });
    }
    for (const f of HELFER) {
      expect(await eins(`select has_function_privilege('anon', 'public.${f}', 'execute') anon,
        has_function_privilege('authenticated', 'public.${f}', 'execute') auth,
        has_function_privilege('service_role', 'public.${f}', 'execute') srv,
        (select proconfig from pg_proc where oid = 'public.${f}'::regprocedure) cfg`), f).toEqual({ anon: false, auth: false, srv: true, cfg: ['search_path=""'] });
    }
    for (const t of TABELLEN) {
      expect(await eins(`select c.relrowsecurity rls,
          (select count(*)::int from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) pol,
          has_table_privilege('anon', c.oid, 'select,insert,update,delete') anon,
          has_table_privilege('authenticated', c.oid, 'select,insert,update,delete') auth,
          (select klasse from public.tabellen_klassen k where k.tabelle = c.relname) klasse
        from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname = $1`, [t]), t)
        .toEqual({ rls: true, pol: 0, anon: false, auth: false, klasse: "betrieb" });
    }
    expect((await q(RECHTE)).map(schl).sort(), "aucun droit neuf ni retiré").toEqual(rechteVorher.map(schl).sort());
    const roh = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8");
    const nu = roh.replace(/--[^\n]*/g, "");
    expect(nu).not.toMatch(/\bdelete\b|\btruncate\b|\bdrop\b/i);
    expect(nu).not.toMatch(/role_permissions|rechte_katalog|event_log|app_state|koordination/i);
    expect(nu).not.toMatch(/\b(lohn|urlaub_|abwesenheit|zeitbefund|stundenzettel)\w*/i);
    expect(nu, "STUB D : jamais tagesbericht_traeger_am (D1 la pose)").not.toMatch(/tagesbericht_traeger_am/);
    expect(nu, "la porte e18_01 n'est jamais armée ici").not.toMatch(/app_state_c15_schalter|scharf\s*=/);
    expect(roh).toContain("STUB D");
  });

  it("⑩bis « Nie löschen » : service_role reçoit SELECT, INSERT, UPDATE seulement — ni DELETE ni TRUNCATE (42501, les lignes restent) ; TÉMOIN · « grant all » est vu", async () => {
    for (const t of TABELLEN) {
      expect(await eins(`select has_table_privilege('service_role', 'public.${t}', 'select') sel,
          has_table_privilege('service_role', 'public.${t}', 'insert') ins,
          has_table_privilege('service_role', 'public.${t}', 'update') upd,
          has_table_privilege('service_role', 'public.${t}', 'delete') del,
          has_table_privilege('service_role', 'public.${t}', 'truncate') trunc,
          has_table_privilege('service_role', 'public.${t}', 'references') ref,
          has_table_privilege('service_role', 'public.${t}', 'trigger') trg`), t)
        .toEqual({ sel: true, ins: true, upd: true, del: false, trunc: false, ref: false, trg: false });
      const vorher = await q(`select * from public.${t} order by 1`);
      for (const sql of [`delete from public.${t}`, `truncate public.${t} cascade`]) {
        expect(await code(als("dienst", () => q(sql))), `${t} : ${sql}`).toBe("42501");
      }
      expect(await q(`select * from public.${t} order by 1`), `${t} : rien n'a bougé`).toEqual(vorher);
      expect((await als("dienst", () => q(`select count(*)::int n from public.${t}`)))[0].n, `${t} : service_role lit`).toBe(vorher.length);
    }
    const roh = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8").replace(/--[^\n]*/g, "");
    const zuViel = (t) => /grant\s+all\s+on\s+public\.%I\s+to\s+service_role/i.test(t);
    expect(zuViel(roh), "aucun « grant all » sur les tables").toBe(false);
    expect(roh).toMatch(/revoke all on public\.%I from service_role/);
    expect(roh).toMatch(/grant select, insert, update on public\.%I to service_role/);
    expect(zuViel(roh.replace("grant select, insert, update on public.%I", "grant all on public.%I")), "TÉMOIN").toBe(true);
  });

  it("⑦bis aucune fonction de 20261125260000 ne contient 40001 (texte + prosrc) ; TÉMOIN · la mutation 40001 est vue rouge", async () => {
    const roh = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8");
    const hat40001 = (t) => /40001/.test(t);
    expect(hat40001(roh), "texte de la migration (commentaires compris)").toBe(false);
    expect(roh.match(/errcode = 'PT409'/g), "les trois conflits en PT409").toHaveLength(3);
    const namen = [...RPC, ...HELFER].map((f) => f.split("(")[0]);
    const src = async () => q(`select p.proname n, p.prosrc s from pg_proc p join pg_namespace ns on ns.oid = p.pronamespace
      where ns.nspname = 'public' and p.proname = any($1::text[])`, [namen]);
    const vorher = await src();
    expect(vorher.map((x) => x.n).sort()).toEqual([...new Set(namen)].sort());
    expect(vorher.filter((x) => hat40001(x.s)).map((x) => x.n), "prosrc").toEqual([]);
    // mutation : la même migration avec 40001 à la place de PT409 → le détecteur la voit, et le refus redevient 40001
    const mutant = roh.replace(/'PT409'/g, "'40001'");
    expect(hat40001(mutant), "TÉMOIN texte").toBe(true);
    await db.exec(ohneSupabaseExtension(mutant));
    expect((await src()).filter((x) => hat40001(x.s)).map((x) => x.n).sort(), "TÉMOIN prosrc")
      .toEqual(["tagesbericht_auftrag_anlegen", "tagesbericht_auftrag_uebernehmen"]);
    await schalter(AN);
    expect(await code(uebernehmen("vert1", A.erst)), "TÉMOIN : la mutation rend 40001 (rouge)").toBe("40001");
    await spielen(db, MIG);   // la vraie migration revient
    expect((await src()).filter((x) => hat40001(x.s))).toEqual([]);
    expect(await code(uebernehmen("vert1", A.erst))).toBe("PT409");
  });

  it("⑪ le délai de quittance du serveur = QUITTUNG_STUNDEN du client (auftrag.js)", async () => {
    const s = (await eins("select public.tagesbericht_auftrag_quittung_stunden() s")).s;
    expect(QUITTUNG_STUNDEN).toBe(4);
    expect(s).toBe(QUITTUNG_STUNDEN);
  });

  it("⑫ aller → retour (fonctions parties, tables et lignes gardées, la base marche) → re-aller", async () => {
    await schalter(AN);
    const vorher = await lesen("gf");
    const zeilen = await stand();
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).toBeNull();
    expect(await code(lesen("gf"))).toBe("42883");
    expect(await stand(), "tables et lignes gardées").toEqual(zeilen);
    expect(await code(rpc("haupt", "select public.tagesbericht_lesen(null, $1::date - 3, $1::date) r", [HEUTE])), "la base marche").toBe("ok");
    expect(await code(rpc("gf", "select public.tagesbericht_team($1::date - 3, $1::date) r", [HEUTE]))).toBe("ok");
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));   // l'inverse se rejoue
    await spielen(db, MIG);
    await spielen(db, MIG);   // et la migration aussi
    expect(await lesen("gf")).toEqual(vorher);
    expect((await q(RECHTE)).map(schl).sort()).toEqual(rechteVorher.map(schl).sort());
    expect((await anlegen("gf", A.vier, "tank", frist(12))).id).toBe(A.vier);
    await e18(false);
  });
});
