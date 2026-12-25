// JUMEAU-2 (25.12.2026) · TEAM DANS LA VILLE : les signes sans le texte, la conversation d'un problème, la solution qui s'y écrit. Comptes inventés (_welt.js).
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN, code } from "./_welt.js";
const id = (n) => KONTEN[n].sub, mail = (n) => KONTEN[n].email, NEU = ["20261224022600_zwilling_team_zeichen_1225", "20261224022700_zwilling_gespraech_1225"], K = "tankbeleg:beleg-7", LENA = "00000000-0000-4000-8000-000007110791";
let db;
const r = (wer, sql, p = []) => als(db, wer, () => db.query(sql, p)).then((x) => x.rows[0].r), schalter = (an) => db.query("update public.app_config set value = (value - 'zwilling:team_1225') || case when $1 then '{\"zwilling:team_1225\":\"an\",\"glocke:team_gruppe\":\"an\"}'::jsonb else '{}'::jsonb end where key = 'read_from'", [an]);
const zeichen = (wer) => r(wer, "select public.zwilling_team_zeichen_lesen() r"), auf = (wer, k = K, d = ["einsatzleiter", "teamleiter"], n = "Tankbeleg fehlt") => r(wer, "select public.zwilling_gespraech_oeffnen($1,$2,$3) r", [k, n, d]), loesung = (wer, k, t, nr) => r(wer, "select public.zwilling_gespraech_loesung($1,$2,$3) r", [k, t, nr]);
const texte = async (g) => (await db.query("select n.text, p.name from public.team_gruppen_nachrichten n join public.profiles p on p.id = n.von where n.gruppe = $1 order by n.am, n.text", [g.slice(2)])).rows, vor = (min) => new Date(Date.now() - min * 60000).toISOString();
beforeAll(async () => {
  db = await weltAufbauen(); await db.query("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await db.query("insert into auth.users (id, email) values ($1, 'lena@t2k.test')", [LENA]); await db.query("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'lena@t2k.test', 'disposition', 'material', 'Lena Lager', true)", [LENA]);
  const dm = [{ id: "m1", from: mail("tom"), fromId: id("tom"), to: [mail("eva")], toIds: [id("eva")], text: "GEHEIM eins", titel: "GEHEIM Titel", ts: vor(30), readBy: [id("eva")], gelesenAm: { [id("eva")]: vor(20) } }, { id: "m2", from: mail("eva"), fromId: id("eva"), to: [mail("tom")], text: "GEHEIM zwei", ts: vor(10), readBy: [] },
    { id: "alt", from: mail("eva"), fromId: id("eva"), to: [mail("tom")], text: "GEHEIM alt", ts: vor(60 * 24 * 30), readBy: [] }, { id: "fremd", from: "weg@t2k.test", to: [mail("tom")], text: "GEHEIM", ts: vor(5) }, { id: "ohnezeit", from: mail("eva"), fromId: id("eva"), to: [mail("tom")], text: "GEHEIM", ts: "gestern" }];
  await db.exec("set session_replication_role = replica"); await db.query("insert into public.app_state (key, value) values ('state:dispomsgs', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify(dm)]); await db.exec("set session_replication_role = origin");
}, 900000);
const lena = async (sql, p = []) => { await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: LENA, role: "authenticated" })]); await db.exec("set role authenticated"); try { return (await db.query(sql, p)).rows[0].r; } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); } };
afterAll(async () => { await db?.close(); });

describe("Team dans la ville, au serveur", () => {
  it("clé éteinte : aucun signe, aucune conversation, rien d'écrit", async () => {
    await schalter(false); expect(await zeichen("tom")).toBe(null); expect(await code(auf("tom"))).toBe("0A000"); expect(await loesung("tom", [K], "x", "1")).toBe(0); expect((await db.query("select 1 from public.zwilling_gespraeche")).rows.length).toBe(0); await schalter(true);
  });
  it("un message se voit de service à service, avec sa lecture ; jamais son texte ; le fil seulement à qui y est", async () => {
    const t = await zeichen("tom"); expect(JSON.stringify(t)).not.toMatch(/GEHEIM|Eva|Tom|@.*text/); expect(t.map((x) => x.id)).toEqual(["m1", "m2"]);   // trop vieux, expéditeur inconnu, heure illisible : la ligne manque
    expect(t[0]).toMatchObject({ art: "nachricht", von: "teamleiter", faden: "dm:" + mail("eva") }); expect(t[0].an).toEqual([{ d: "einsatzleiter", g: expect.any(String), gelesen: true }]); expect(t[1].an).toEqual([{ d: "teamleiter", g: null, gelesen: false }]);
    const l = await lena("select public.zwilling_team_zeichen_lesen() r"); expect(l.map((x) => [x.id, x.von, x.faden])).toEqual([["m1", "teamleiter", null], ["m2", "einsatzleiter", null]]); expect(JSON.stringify(l)).not.toMatch(/@/);
  });
  it("Mitarbeiter, Testkonto, compte désactivé et anonyme : refusés", async () => { for (const w of ["anna", "probe", "alt", null]) expect(await code(zeichen(w))).toBe("42501"); expect(await code(auf("anna"))).toBe("42501"); });
  it("la conversation d'un problème : un seul groupe, les services concernés dedans, un autre service dehors", async () => {
    const [a, b] = [await auf("tom"), await auf("eva", K, ["lohn"], "Anderer Name")]; expect(a.neu).toBe(true); expect(b).toEqual({ faden: a.faden, neu: false, dienste: ["einsatzleiter", "teamleiter"] });
    const g = (await db.query("select name, typ from public.team_gruppen where id = $1", [a.faden.slice(2)])).rows; expect(g).toEqual([{ name: "Tankbeleg fehlt", typ: "projekt" }]);
    expect((await db.query("select profil from public.team_gruppen_mitglieder where gruppe = $1 order by profil", [a.faden.slice(2)])).rows.map((x) => x.profil)).toEqual([id("tom"), id("eva")]);
    expect(await code(lena("select public.zwilling_gespraech_oeffnen($1,'x',array['material']) r", [K]))).toBe("42501"); expect(await code(lena("select public.zwilling_gespraech_oeffnen('anderes:1','x',array['lohn']) r"))).toBe("42501"); expect(await code(auf("tom", "k:2", ["; drop"]))).toBe("22023");
  });
  it("qui a quitté le groupe y revient en l'ouvrant", async () => {
    const f = (await auf("eva")).faden.slice(2); await db.query("update public.team_gruppen_mitglieder set ausgetreten_am = now() where gruppe = $1 and profil = $2", [f, id("eva")]); await auf("eva");
    expect((await db.query("select ausgetreten_am from public.team_gruppen_mitglieder where gruppe = $1 and profil = $2", [f, id("eva")])).rows[0].ausgetreten_am).toBe(null);
  });
  it("la solution s'écrit sous le nom de la personne, une fois, et ne crée aucune conversation ; les autres ont leur cloche", async () => {
    const f = (await auf("tom")).faden; expect(await loesung("eva", [K, "gibt:es-nicht"], "Beleg angefordert.", "d1")).toBe(1); expect(await loesung("eva", [K], "Beleg angefordert.", "d1")).toBe(0);
    expect(await texte(f)).toEqual([{ text: "Beleg angefordert.", name: "Eva Einsatz" }]); expect((await db.query("select count(*)::int n from public.zwilling_gespraeche")).rows[0].n).toBe(1);
    expect((await db.query("select empfaenger_id from public.notifications where typ = 'team_nachricht' and quelle_id like 'tgn:' || $1 || '%'", [f.slice(2)])).rows.map((x) => x.empfaenger_id)).toEqual([id("tom")]);
    const z = (await zeichen("tom")).find((x) => x.art === "gruppe"); expect(z).toMatchObject({ von: "einsatzleiter", an: [{ d: "teamleiter", g: null, gelesen: null }], faden: f }); expect(JSON.stringify(z)).not.toMatch(/angefordert|Tankbeleg/);
  });
  it("la table est fermée ; les deux migrations se rejouent et s'inversent sans toucher un message", async () => {
    expect((await als(db, "tom", () => db.query("select * from public.zwilling_gespraeche"))).rows).toEqual([]); const vorher = (await db.query("select count(*)::int n from public.team_gruppen_nachrichten")).rows[0].n;
    for (const n of NEU) await db.exec(fs.readFileSync(`supabase/migrations/${n}.sql`, "utf8")); expect((await auf("tom")).neu).toBe(false); for (const n of [...NEU].reverse()) await db.exec(fs.readFileSync(`supabase/rollback/${n}_inverse.sql`, "utf8"));
    expect((await db.query("select count(*)::int n from public.team_gruppen_nachrichten")).rows[0].n).toBe(vorher); expect(await code(zeichen("tom"))).toBe("42883");
  });
});
