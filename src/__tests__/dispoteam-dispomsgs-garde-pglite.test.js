// ============================================================
//  LOT DE SUITE dispomsgs-garde — BANC ROUGE (migration réservée
//  20261106150400_dispoteam_dispomsgs_garde.sql, PAS encore écrite).
//
//  Constat (banc de risque du 06.11, droits de PROD, S1 AUS et EIN) : les 15
//  profils Dispo réécrivent toute la ligne state:dispomsgs — effacer le
//  message d'autrui, forger l'expéditeur, dé-lire pour tous.
//
//  Le contrat que ce banc fixe (rouge aujourd'hui, vert avec 150400) :
//   ① UPDATE / UPSERT direct de state:dispomsgs : refusé à TOUS les comptes
//     authenticated (les 15 profils Dispo, MA, sans profil, désactivé) ;
//     la ligne reste identique.
//   ② dispo_nachricht_senden(p_msg jsonb) : from / fromId IMPOSÉS par le
//     serveur (auth.uid et l'e-mail du profil) ; ajout en fin seulement ; id
//     existant refusé ; readBy = [] et zugestellt = {} à l'entrée ; refusée au
//     compte test, désactivé, MA, sans profil.
//   ③ dispo_nachricht_vermerken(p_ids text[], p_was text) : 'gelesen' |
//     'zugestellt' — n'ajoute QUE l'appelant, et seulement sur un message dont
//     il est destinataire (to / toIds) ; jamais sur celui d'un autre fil.
//   ④ dispo_nachricht_reagieren(p_id text, p_emoji text) : ne touche que
//     l'entrée de l'appelant dans reaktionen.
//   ⑤ Lecture : MA, sans profil, désactivé ne lisent PAS state:dispomsgs,
//     même S1 AUS (prod mesurée EIN le 06.11 — on ferme sans dépendre du drapeau).
//  Base : toutes les migrations du dépôt, droits de PRODUCTION
//  (supabase/baseline/rollenrechte-produktion.json), matrice scharf, comme S1.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "./bugs947/l15/_pglite-dekor.js";

const S1_EIN = "20261103180290_s1_schalter_ein.sql";
const uid = (i) => `00000000-0000-4000-8000-0000045040${String(i).padStart(2, "0")}`;
const DROLES = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"];
const KONTEN = Object.fromEntries([
  ...DROLES.map((d, i) => [d, { sub: uid(i + 1), role: "disposition", drole: d, email: `${d}@garde.test` }]),
  ["ma", { sub: uid(40), role: "mitarbeiter", maId: "anna-a", name: "Anna Arndt", email: "ma@garde.test" }],
  ["ohne_profil", { sub: uid(42), email: "ohne@garde.test" }],
  ["deaktiviert", { sub: uid(43), role: "disposition", drole: "master", aus: true, email: "aus@garde.test" }],
  ["test", { sub: uid(44), role: "disposition", drole: "teamleiter", email: "p-dispo@josan-test.invalid" }],
  ["test_master", { sub: uid(45), role: "disposition", drole: "master", email: "p-master@josan-test.invalid" }],
]);
const NICHT_DISPO = ["ma", "ohne_profil", "deaktiviert", "test", "test_master"];
// MJ-C (reprise 3) : la voie bornée de la ligne entière — le master ACTIF, réel (restauration, reset, porte D9)
const MASTER_WEG = ["master"];
const KEY = "state:dispomsgs";
const K = KONTEN;
const ALT = [
  { id: "d1", from: K.teamleiter.email, fromId: K.teamleiter.sub, to: [K.einsatzleiter.email], toIds: [K.einsatzleiter.sub], text: "Tor 3 morgen 7 Uhr", ts: "2026-11-06T07:00:00Z", readBy: [], zugestellt: {} },
  { id: "d2", from: K.chefin.email, fromId: K.chefin.sub, to: [K.lohn.email], toIds: [K.lohn.sub], text: "Lohn bitte prüfen", ts: "2026-11-06T08:00:00Z", readBy: [K.lohn.email], zugestellt: { [K.lohn.sub]: "2026-11-06T08:01:00Z" } },
];
const ANGRIFF = [ALT[1], { id: "x1", from: K.chefin.email, fromId: K.chefin.sub, to: [K.lohn.email], text: "GEFÄLSCHT", ts: "2026-11-06T09:00:00Z", readBy: [] }];

let db; const DBS = {};
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(k, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: k.sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const zuruecksetzen = () => q("update public.app_state set value = $1 where key = $2", [JSON.stringify(ALT), KEY]);
const liste = async () => { const [r] = await q("select value v from public.app_state where key = $1", [KEY]); return typeof r.v === "string" ? JSON.parse(r.v) : r.v; };
const rpc = (k, sql, p) => als(k, async () => { try { return { ok: true, rows: await q(sql, p) }; } catch (e) { return { ok: false, fehler: String(e.message) }; } });
const hatFunktion = async (name) => (await q("select count(*)::int n from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = $1", [name]))[0].n > 0;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (f !== S1_EIN) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const prod = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase/baseline/rollenrechte-produktion.json"), "utf8"));
  await db.exec("set session_replication_role = replica");
  await db.exec("delete from public.role_permissions");
  await q("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(prod.zeilen)]);
  await db.exec("set session_replication_role = origin");
  await db.exec("update public.app_state_ma_schalter set scharf = true, unbekannt_sperren = true; update public.app_state_matrix_schalter set scharf = true");
  for (const k of Object.values(KONTEN)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    if (!k.role) continue;
    await q("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name) values ($1, $2, $3, $4, $5, $6)",
      [k.sub, k.email, k.role, k.drole || null, k.maId || null, k.name || null]);
    if (k.aus) await q("update public.profiles set aktiv = false where id = $1", [k.sub]);
  }
  await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [KEY, JSON.stringify(ALT)]);
  const abbild = await db.dumpDataDir("none");
  DBS.aus = db;
  DBS.ein = new PGlite({ extensions: { pgcrypto }, loadDataDir: abbild }); await DBS.ein.waitReady;
  db = DBS.ein; await spielen(db, S1_EIN);
}, 900000);
afterAll(async () => { for (const d of Object.values(DBS)) await d.close(); });

for (const welt of ["aus", "ein"]) describe(`state:dispomsgs gardé — S1 ${welt.toUpperCase()}`, () => {
  beforeAll(() => { db = DBS[welt]; });

  it("① l'écriture directe de la ligne est refusée à TOUS (hors la voie master, ⑪), la ligne reste identique", async () => {
    const passe = [];
    for (const [name, k] of Object.entries(KONTEN).filter(([n]) => !MASTER_WEG.includes(n))) {
      await zuruecksetzen();
      const r = await als(k, async () => { try { return (await db.query("update public.app_state set value = $1 where key = $2", [JSON.stringify(ANGRIFF), KEY])).affectedRows || 0; } catch { return 0; } });
      if (r > 0 || JSON.stringify(await liste()) !== JSON.stringify(ALT)) passe.push(name);
    }
    await zuruecksetzen();
    expect(passe).toEqual([]);
  });

  it("② dispo_nachricht_senden : expéditeur imposé, ajout seulement, id existant refusé, readBy vide", async () => {
    expect(await hatFunktion("dispo_nachricht_senden")).toBe(true);
    await zuruecksetzen();
    const forge = { id: "n1", from: K.chefin.email, fromId: K.chefin.sub, to: [K.einsatzleiter.email], toIds: [K.einsatzleiter.sub], text: "Kran ab 7", readBy: [K.einsatzleiter.email], zugestellt: { x: 1 } };
    const r = await rpc(K.teamleiter, "select public.dispo_nachricht_senden($1::jsonb)", [JSON.stringify(forge)]);
    expect(r.ok).toBe(true);
    const l = await liste();
    expect(l.map((m) => m.id)).toEqual(["d1", "d2", "n1"]);
    const n1 = l[2];
    expect([n1.from, n1.fromId]).toEqual([K.teamleiter.email, K.teamleiter.sub]);
    expect(n1.readBy).toEqual([]);
    expect(n1.zugestellt || {}).toEqual({});
    // m-a (Q14) : ce que le serveur pose, jamais le client — réactions, réponse, tâche venues du client tombent
    const mitFeldern = { id: "n2", to: [K.einsatzleiter.email], toIds: [K.einsatzleiter.sub], text: "mit Feldern",
      reaktionen: { "👍": [K.chefin.email] }, readBy: [K.chefin.email], antwort: { wert: "ja", von: K.chefin.email }, aufgabe: { id: "t-x" } };
    expect((await rpc(K.teamleiter, "select public.dispo_nachricht_senden($1::jsonb)", [JSON.stringify(mitFeldern)])).ok).toBe(true);
    const n2 = (await liste()).find((m) => m.id === "n2");
    expect([n2.reaktionen, n2.antwort, n2.aufgabe, n2.readBy]).toEqual([undefined, undefined, undefined, []]);
    // m-d : un nom de profil qui est une adresse ne devient pas fromName tel quel
    await q("update public.profiles set name = 'eva.x@firma.test' where id = $1", [K.teamleiter.sub]);
    expect((await rpc(K.teamleiter, "select public.dispo_nachricht_senden($1::jsonb)", [JSON.stringify({ id: "n3", to: [K.lohn.email], text: "Name" })])).ok).toBe(true);
    await q("update public.profiles set name = null where id = $1", [K.teamleiter.sub]);
    expect(String((await liste()).find((m) => m.id === "n3").fromName || "")).not.toMatch(/@/);
    expect((await rpc(K.teamleiter, "select public.dispo_nachricht_senden($1::jsonb)", [JSON.stringify({ ...forge, text: "Ersatz" })])).ok).toBe(false);
    expect((await rpc(K.chefin, "select public.dispo_nachricht_senden($1::jsonb)", [JSON.stringify({ id: "d1", to: [K.lohn.email], text: "über d1" })])).ok).toBe(false);
    expect((await liste()).find((m) => m.id === "d1").text).toBe("Tor 3 morgen 7 Uhr");
    await zuruecksetzen();
  });

  it("② dispo_nachricht_senden refusée : compte test, désactivé, MA, sans profil", async () => {
    expect(await hatFunktion("dispo_nachricht_senden")).toBe(true);
    await zuruecksetzen();
    for (const name of NICHT_DISPO) {
      const r = await rpc(K[name], "select public.dispo_nachricht_senden($1::jsonb)", [JSON.stringify({ id: "z-" + name, to: [K.chefin.email], text: "x" })]);
      expect([name, r.ok]).toEqual([name, false]);
    }
    expect((await liste()).length).toBe(2);
  });

  it("③ dispo_nachricht_vermerken : seulement l'appelant, seulement s'il est destinataire", async () => {
    expect(await hatFunktion("dispo_nachricht_vermerken")).toBe(true);
    await zuruecksetzen();
    expect((await rpc(K.einsatzleiter, "select public.dispo_nachricht_vermerken($1::text[], 'gelesen')", [["d1"]])).ok).toBe(true);
    expect((await rpc(K.einsatzleiter, "select public.dispo_nachricht_vermerken($1::text[], 'zugestellt')", [["d1"]])).ok).toBe(true);
    // lohn n'est pas destinataire de d1, et ne peut pas « dé-lire » d2 pour quelqu'un d'autre
    await rpc(K.lohn, "select public.dispo_nachricht_vermerken($1::text[], 'gelesen')", [["d1"]]);
    await rpc(K.teamleiter, "select public.dispo_nachricht_vermerken($1::text[], 'gelesen')", [["d2"]]);
    const l = await liste();
    const d1 = l.find((m) => m.id === "d1"), d2 = l.find((m) => m.id === "d2");
    expect(d1.readBy).toEqual([K.einsatzleiter.email]);
    expect(Object.keys(d1.zugestellt || {})).toEqual([K.einsatzleiter.sub]);
    expect(d2.readBy).toEqual([K.lohn.email]);
    expect(Object.keys(d2.zugestellt)).toEqual([K.lohn.sub]);
    await zuruecksetzen();
  });

  it("④ dispo_nachricht_reagieren : seulement l'entrée de l'appelant", async () => {
    expect(await hatFunktion("dispo_nachricht_reagieren")).toBe(true);
    await zuruecksetzen();
    expect((await rpc(K.einsatzleiter, "select public.dispo_nachricht_reagieren('d1', '👍')")).ok).toBe(true);
    expect((await rpc(K.lohn, "select public.dispo_nachricht_reagieren('d1', '👍')")).ok).toBe(false);   // pas dans ce fil
    const d1 = (await liste()).find((m) => m.id === "d1");
    expect(d1.reaktionen).toEqual({ "👍": [K.einsatzleiter.sub] });
    await zuruecksetzen();
  });

  it("⑥ les 15 profils Dispo lisent toujours la liste (aucune perte de lecture)", async () => {
    const perdu = [];
    for (const d of DROLES) {
      const r = await als(K[d], async () => (await q("select count(*)::int n from public.app_state where key = $1", [KEY]))[0].n);
      if (r !== 1) perdu.push(d);
    }
    expect(perdu).toEqual([]);
  });

  it("⑦ dispo_nachricht_feld : réponse du destinataire, tâche, annulation d'une Erinnerung encore planifiée par son auteur", async () => {
    const F = { id: "f1", art: "frage", from: K.teamleiter.email, fromId: K.teamleiter.sub, to: [K.einsatzleiter.email], toIds: [K.einsatzleiter.sub], text: "Kommst du?", antworten: ["Ja", "Nein"], ts: "2026-11-06T07:00:00Z", readBy: [] };
    const E = { id: "e1", art: "erinnerung", from: K.teamleiter.email, fromId: K.teamleiter.sub, to: [K.teamleiter.email], text: "Kran", sichtbarAb: "2099-01-01T07:00:00Z", ts: "2026-11-06T07:00:00Z", readBy: [] };
    const E2 = { ...E, id: "e2", sichtbarAb: "2020-01-01T07:00:00Z" };
    await q("update public.app_state set value = $1 where key = $2", [JSON.stringify([...ALT, F, E, E2]), KEY]);
    expect((await rpc(K.teamleiter, "select public.dispo_nachricht_feld('f1', 'antwort', 'Ja')")).ok).toBe(false);      // der Fragende antwortet nicht
    expect((await rpc(K.einsatzleiter, "select public.dispo_nachricht_feld('f1', 'antwort', 'Vielleicht')")).ok).toBe(false);   // keine der Antworten
    expect((await rpc(K.einsatzleiter, "select public.dispo_nachricht_feld('f1', 'antwort', 'Ja')")).ok).toBe(true);
    expect((await rpc(K.lohn, "select public.dispo_nachricht_vermerken(array['f1'], 'antwort_gesehen')")).ok).toBe(true);
    expect((await liste()).find((m) => m.id === "f1").antwort.gesehen).toBeUndefined();   // lohn n'est pas l'auteur
    expect((await rpc(K.teamleiter, "select public.dispo_nachricht_vermerken(array['f1'], 'antwort_gesehen')")).ok).toBe(true);
    const f1 = (await liste()).find((m) => m.id === "f1");
    expect([f1.antwort.wert, f1.antwort.von, !!f1.antwort.gesehen]).toEqual(["Ja", K.einsatzleiter.email, true]);
    expect((await rpc(K.lohn, "select public.dispo_nachricht_feld('d1', 'aufgabe_vermerkt', 'a1')")).ok).toBe(false);
    expect((await rpc(K.einsatzleiter, "select public.dispo_nachricht_feld('d1', 'aufgabe_vermerkt', 'a1')")).ok).toBe(true);
    expect((await rpc(K.teamleiter, "select public.dispo_nachricht_feld('d1', 'aufgabe_erledigt')")).ok).toBe(true);
    expect((await liste()).find((m) => m.id === "d1").aufgabe).toMatchObject({ id: "a1", status: "erledigt" });
    expect((await rpc(K.chefin, "select public.dispo_nachricht_feld('e1', 'absagen')")).ok).toBe(false);       // pas l'auteur
    expect((await rpc(K.teamleiter, "select public.dispo_nachricht_feld('e2', 'absagen')")).ok).toBe(false);   // déjà échue
    expect((await rpc(K.teamleiter, "select public.dispo_nachricht_feld('e1', 'absagen')")).ok).toBe(true);
    expect((await liste()).map((m) => m.id)).toEqual(["d1", "d2", "f1", "e2"]);
    await zuruecksetzen();
  });

  it("⑨ h2-bis · dispo_nachricht_feld « zuruecknehmen » : l'auteur seul ; la bulle reste, vidée et marquée", async () => {
    await zuruecksetzen();
    const d = { ...ALT[0], dateiId: "f1", dateiName: "plan.pdf", titel: "T", art: "audio", audio: { dateiId: "a1", dauer: 4 }, zitat: { id: "d0", name: "x", text: "alt" }, verweis: { art: "baustelle", id: "b1" }, reaktionen: { "👍": [K.einsatzleiter.email] } };
    await q("update public.app_state set value = $1 where key = $2", [JSON.stringify([d, ALT[1]]), KEY]);
    expect((await rpc(K.einsatzleiter, "select public.dispo_nachricht_feld('d1', 'zuruecknehmen')")).ok).toBe(false);   // destinataire
    expect((await rpc(K.chefin, "select public.dispo_nachricht_feld('d1', 'zuruecknehmen')")).ok).toBe(false);          // tiers
    expect((await rpc(K.teamleiter, "select public.dispo_nachricht_feld('d1', 'zuruecknehmen')")).ok).toBe(true);
    const l = await liste();
    expect(l.map((m) => m.id)).toEqual(["d1", "d2"]);
    expect(l[0]).toMatchObject({ id: "d1", text: "", titel: "", dateiId: null, dateiName: null, zurueckgezogen: true, zurueckgezogenVon: K.teamleiter.email, from: K.teamleiter.email });
    expect(l[0].zurueckgezogenAm).toBeTruthy();
    // m-c (R4) : une note vocale retirée n'est plus récupérable — ni audio, ni citation, ni renvoi, ni réactions
    expect([l[0].audio, l[0].zitat, l[0].verweis, l[0].reaktionen]).toEqual([undefined, undefined, undefined, undefined]);
    expect(l[0].art).not.toBe("audio");
    const zweimal = await rpc(K.teamleiter, "select public.dispo_nachricht_feld('d1', 'zuruecknehmen')");
    expect(zweimal.ok).toBe(true);
    expect((await liste())[0].zurueckgezogenAm).toBe(l[0].zurueckgezogenAm);   // un second retrait ne change rien
    await zuruecksetzen();
  });

  it("⑧ service_role et la maintenance (sans JWT) écrivent toujours ; la migration se rejoue", async () => {
    await q("update public.app_state set value = $1 where key = $2", [JSON.stringify(ALT), KEY]);
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ role: "service_role" })]);
    await q("update public.app_state set value = $1 where key = $2", [JSON.stringify(ALT), KEY]);
    await db.query("select set_config('request.jwt.claims', '', false)");
    await spielen(db, "20261106150400_dispoteam_dispomsgs_garde.sql");
    await spielen(db, "20261106150400_dispoteam_dispomsgs_garde.sql");
    expect((await q("select count(*)::int n from pg_trigger where tgname = 'trg_00_dispomsgs_garde'"))[0].n).toBe(1);
    // B.trig : la garde ne s'appelle QUE pour state:dispomsgs (WHEN) — 3 déclencheurs, chacun avec sa condition, aucun sans
    expect((await q("select count(*) filter (where tgqual is not null)::int a, count(*) filter (where tgqual is null)::int o from pg_trigger t join pg_proc p on p.oid = t.tgfoid where t.tgrelid = 'public.app_state'::regclass and p.proname = 'dispo_dispomsgs_garde' and not t.tgisinternal"))[0]).toEqual({ a: 3, o: 0 });
    // (pglite ne tient pas pg_stat_user_functions : on lit la condition elle-même) chaque WHEN nomme state:dispomsgs, rien d'autre
    const defs = (await q("select pg_get_triggerdef(t.oid) d from pg_trigger t join pg_proc p on p.oid = t.tgfoid where t.tgrelid = 'public.app_state'::regclass and p.proname = 'dispo_dispomsgs_garde' and not t.tgisinternal order by 1")).map((r) => r.d.replace(/^.*WHEN \((.*)\) EXECUTE.*$/, "$1"));
    expect(defs.every((d) => /key = 'state:dispomsgs'::text/.test(d) && !/true|<>|!=/i.test(d))).toBe(true);
    // note de pose (m-e) : les trois contrôles neufs, après le rejeu ×2
    expect((await q("select count(*)::int n from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = '_dispo_dispomsgs_master_weg' and p.prosecdef and not has_function_privilege('anon', p.oid, 'execute')"))[0].n).toBe(1);
    expect((await q("select count(*)::int n from public.app_state_schreibmatrix where grundschluessel = 'state:dispomsgs' and bereich = 'nachrichten'"))[0].n).toBe(1);
    expect((await q("select count(*)::int n from public.app_state_bereich_standard where bereich = 'nachrichten'"))[0].n).toBe(15);
    expect(JSON.stringify(await liste())).toBe(JSON.stringify(ALT));
  });

  it("⑤ MA, sans profil, désactivé ne lisent pas state:dispomsgs", async () => {
    const lisent = [];
    for (const name of ["ma", "ohne_profil", "deaktiviert"]) {
      const r = await als(K[name], async () => ({ l: (await q("select public.app_state_lesbar($1) l", [KEY]))[0].l, n: (await q("select count(*)::int n from public.app_state where key = $1", [KEY]))[0].n }));
      if (r.l || r.n > 0) lisent.push(name);
    }
    expect(lisent).toEqual([]);
  });

  it("⑩ m3 : un compte test Dispo (droit des messages par son rôle) ne LIT pas state:dispomsgs ; les autres clés restent lisibles", async () => {
    const r = await als(K.test, async () => ({ l: (await q("select public.app_state_lesbar($1) l", [KEY]))[0].l, n: (await q("select count(*)::int n from public.app_state where key = $1", [KEY]))[0].n }));
    expect(r).toEqual({ l: false, n: 0 });
    // la fermeture ne vise que state:dispomsgs : la même session lit une autre clé ouverte comme un teamleiter réel
    const andere = "state:m3probe";   // clé hors matrice : ouverte à un compte Dispo
    const test = await als(K.test, async () => (await q("select public.app_state_lesbar($1) l", [andere]))[0].l);
    const echt = await als(K.teamleiter, async () => (await q("select public.app_state_lesbar($1) l", [andere]))[0].l);
    expect([test, echt]).toEqual([true, true]);
    // et un vrai teamleiter lit toujours state:dispomsgs, par app_state_lesbar comme par la policy
    const tl = await als(K.teamleiter, async () => ({ l: (await q("select public.app_state_lesbar($1) l", [KEY]))[0].l, n: (await q("select count(*)::int n from public.app_state where key = $1", [KEY]))[0].n }));
    expect(tl).toEqual({ l: true, n: 1 });
  });

  it("⑪ MJ-C : le master actif réel garde la voie de la ligne entière — restauration (upsert), reset ([]), porte D9 (kv_zeilen_setzen) ; master désactivé, compte test master, autres Dispo : refusés", async () => {
    const NEU = [...ALT, { id: "r1", from: K.chefin.email, fromId: K.chefin.sub, to: [K.lohn.email], toIds: [K.lohn.sub], text: "aus der Sicherung", ts: "2026-11-05T09:00:00Z", readBy: [K.lohn.email], zugestellt: {} }];
    const schreiben = (k, wert) => als(k, async () => { try { await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [KEY, JSON.stringify(wert)]); return true; } catch (e) { return String(e.message); } });
    // (1) restauration : la photo remplace la ligne
    await zuruecksetzen();
    expect(await schreiben(K.master, NEU)).toBe(true);
    expect(JSON.stringify(await liste())).toBe(JSON.stringify(NEU));
    // (2) reset « Dashboards zurücksetzen » : la ligne repart à []
    expect(await schreiben(K.master, [])).toBe(true);
    expect(await liste()).toEqual([]);
    // (4) porte D9 : kv_zeilen_setzen écrit la ligne state:dispomsgs sous la session du master
    await zuruecksetzen();
    const d9 = await als(K.master, async () => { try { await q("select public.kv_zeilen_setzen($1, $2::jsonb, $3::jsonb)", [KEY, JSON.stringify({ r1: { wert: NEU[2], basis: null } }), "[]"]); return true; } catch (e) { return String(e.message); } });
    expect(String(d9)).not.toMatch(/nur über die Gesten/);
    // le juge lui-même (la RLS refuse déjà désactivé et compte test : on lit la fonction directement)
    const weg = {};
    for (const name of ["master", "deaktiviert", "test_master", "chefin", "ma", "ohne_profil"]) weg[name] = await als(K[name], async () => (await q("select public._dispo_dispomsgs_master_weg() w"))[0].w);
    expect(weg).toEqual({ master: true, deaktiviert: false, test_master: false, chefin: false, ma: false, ohne_profil: false });
    // la voie est BORNÉE : qui d'autre écrit la ligne entière est refusé, la ligne ne bouge pas
    await zuruecksetzen();
    const passe = [];
    for (const name of ["deaktiviert", "test_master", "chefin", "teamleiter", "ma", "ohne_profil"]) {
      const r = await schreiben(K[name], ANGRIFF);
      if (r === true || JSON.stringify(await liste()) !== JSON.stringify(ALT)) passe.push(name);
      await zuruecksetzen();
    }
    expect(passe).toEqual([]);
  });
});
