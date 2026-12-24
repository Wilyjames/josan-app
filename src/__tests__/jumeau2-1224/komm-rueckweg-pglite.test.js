// JUMEAU-2 (24.12.2026) : chaque geste du chat d'équipe, fait puis repris, par les vraies fonctions du serveur. Tout est INVENTÉ.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, eins, KONTEN } from "../team-t2k/_welt.js";
const N = "20261224014900_komm_rueckweg_1224", CHEF = { sub: "00000000-0000-4000-8000-000022490001", email: "gina.gf@j2.test" };
let db; const id = (n) => KONTEN[n].sub;
const alsX = async (wer, fn) => { if (wer !== "chef") return als(db, wer, fn);
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: CHEF.sub, role: "authenticated" })]); await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); } };
const r = (wer, sql, p = []) => alsX(wer, () => db.query(sql, p)).then((x) => x.rows[0].r);
const code = (p) => p.then(() => "ok", (e) => e.code);
const mit = (wer, art, objekt, text = null) => r(wer, "select public.komm_mit_rueckweg($1, $2, $3) r", [art, objekt, text]);
const zurueck = (wer, nr) => r(wer, "select public.komm_zurueck($1) r", [nr]);
const zeile = (tab, was, kid) => eins(db, `select ${was} w from public.${tab} where id = $1`, [kid]).then((x) => x.w);
const alle = (kid, inhalt = { text: "Hallo zusammen" }) => r("tom", "select public.team_alle_senden($1, $2::jsonb) r", [kid, JSON.stringify(inhalt)]);
const gruppe = (name) => r("tom", "select public.team_gruppe_anlegen($1, 'allgemein', $2) r", [name, [id("eva"), id("anna")]]);
const mitglied = (g, n) => eins(db, "select verwalter v, ausgetreten_am is null da from public.team_gruppen_mitglieder where gruppe = $1 and profil = $2", [g, id(n)]);

beforeAll(async () => { db = await weltAufbauen();
  await db.query("insert into auth.users (id, email) values ($1, $2)", [CHEF.sub, CHEF.email]);
  await db.query("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, $2, 'disposition', 'chefin', 'Gina Gf', true)", [CHEF.sub, CHEF.email]);
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("chat d'équipe · Rückgängig", () => {
  it("Erinnerung im Kanal « Alle » und in der Gruppe : erledigt, puis de nouveau offen ; déjà fait = pas de numéro", async () => {
    await alle("alle-er1", { art: "erinnerung", text: "Stundenzettel", sichtbarAb: "2026-11-13T09:00:00Z", frist: "2026-11-13" });
    await als(db, "tom", () => db.query("select public.dispo_gruppe_senden('gr-er1', $1::jsonb)", [JSON.stringify({ art: "erinnerung", text: "Zettel", sichtbarAb: "2026-11-13T09:00:00Z" })]));
    for (const [art, kid, tab] of [["alle_erledigt", "alle-er1", "team_alle_erledigt"], ["gruppe_erledigt", "gr-er1", "dispo_gruppe_erledigt"]]) {
      const zahl = async () => (await eins(db, `select count(*)::int n from public.${tab} where nachricht_id = $1 and profil = $2`, [kid, id("eva")])).n;
      const nr = await mit("eva", art, kid); expect([art, !!nr, await zahl()]).toEqual([art, true, 1]);
      expect(await mit("eva", art, kid)).toBeNull();
      expect(await zurueck("eva", nr)).toBe(true); expect(await zahl()).toBe(0);
      expect(await zurueck("eva", nr)).toBe(true);   // rejoué : pas de second effet
    }
  });
  it("Nachricht löschen (Alle, Gruppe) : le texte revient ; une autre personne ne reprend pas", async () => {
    await alle("alle-n1"); const nr = await mit("tom", "alle_geloescht", "alle-n1");
    expect(await zeile("team_alle_nachrichten", "zurueckgezogen_am is not null", "alle-n1")).toBe(true);
    expect(await code(zurueck("eva", nr))).toBe("42501");
    await zurueck("tom", nr); expect(await zeile("team_alle_nachrichten", "zurueckgezogen_am is null", "alle-n1")).toBe(true);
    const g = await gruppe("Halle 3"); await r("tom", "select public.team_gruppe_senden($1, 'gn-000001', 'Hallo') r", [g]);
    expect(await code(mit("eva", "gruppe_nachricht_geloescht", "gn-000001"))).not.toBe("ok");
    const n2 = await mit("tom", "gruppe_nachricht_geloescht", "gn-000001"); expect(await zeile("team_gruppen_nachrichten", "zurueckgezogen is not null", "gn-000001")).toBe(true);
    await zurueck("tom", n2); expect(await zeile("team_gruppen_nachrichten", "zurueckgezogen is null", "gn-000001")).toBe(true);
  });
  it("die Leitung entfernt und nimmt es zurück ; hatte der Autor schon gelöscht, bleibt es gelöscht", async () => {
    await db.query("insert into public.app_config (key, value) values ('read_from', '{\"chat:alle_entfernen_leitung\":\"an\"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value");
    await alle("alle-e1"); await alle("alle-e2"); await r("tom", "select public.team_alle_zurueckziehen('alle-e2') r");
    expect(await code(mit("tom", "alle_entfernt", "alle-e1"))).toBe("42501");
    for (const [kid, frei] of [["alle-e1", true], ["alle-e2", false]]) { const nr = await mit("chef", "alle_entfernt", kid, "falscher Kanal"); expect(!!nr).toBe(true);
      await zurueck("chef", nr); expect([kid, await zeile("team_alle_nachrichten", "entfernt_am is null", kid), await zeile("team_alle_nachrichten", "zurueckgezogen_am is null", kid)]).toEqual([kid, true, frei]); }
  });
  it("Gruppe verlassen : zurück, Verwalter wie zuvor ; wer inzwischen anders ein- und ausging, bleibt", async () => {
    const g = await gruppe("Halle 4"); await r("tom", "select public.team_gruppe_mitglieder_setzen($1, '{}', '{}', $2) r", [g, [id("tom"), id("eva")]]);
    const nr = await mit("eva", "gruppe_verlassen", g); expect(await mitglied(g, "eva")).toEqual({ v: false, da: false });
    await zurueck("eva", nr); expect(await mitglied(g, "eva")).toEqual({ v: true, da: true });
    const n2 = await mit("eva", "gruppe_verlassen", g); await r("tom", "select public.team_gruppe_mitglieder_setzen($1, $2, '{}') r", [g, [id("eva")]]);
    expect(await code(zurueck("eva", n2))).toBe("PT409");
  });
  it("Gruppe anlegen : zurück = alle raus ; schon geschrieben = sie bleibt ; nur wer sie anlegte", async () => {
    const g = await gruppe("Versehen"), h = await gruppe("Echt"), merken = (wer, x) => r(wer, "select public.komm_gruppe_angelegt($1) r", [x]);
    expect(await code(merken("eva", g))).toBe("42501");
    const nr = await merken("tom", g), n2 = await merken("tom", h); await zurueck("tom", nr);
    for (const n of ["tom", "eva", "anna"]) expect((await mitglied(g, n)).da).toBe(false);
    await r("eva", "select public.team_gruppe_senden($1, 'gn-000009', 'Da') r", [h]);
    expect(await code(zurueck("tom", n2))).toBe("PT409"); expect((await mitglied(h, "anna")).da).toBe(true);
  });
  it("Umfrage und Schulung : wieder offen", async () => {
    const g = await gruppe("Umfrage"); await r("tom", "select public.dispo_chat_umfrage_anlegen($1, 'umf-000001', 'Wer kommt?', $2, false) r", ["grp:" + g, ["Ja", "Nein"]]).catch(async () => r("tom", "select public.dispo_chat_umfrage_anlegen('dispo:gruppe', 'umf-000001', 'Wer kommt?', $1, false) r", [["Ja", "Nein"]]));
    const nr = await mit("tom", "umfrage_beendet", "umf-000001"); expect(await zeile("ma_chat_umfragen", "geschlossen_am is not null", "umf-000001")).toBe(true);
    await zurueck("tom", nr); expect(await zeile("ma_chat_umfragen", "geschlossen_am is null", "umf-000001")).toBe(true);
    await r("tom", "select public.team_schulung_zuweisen('sch_j2_01', $1::uuid, 'Gleisbau', null, null) r", [id("anna")]);
    const n2 = await mit("tom", "schulung_archiviert", "sch_j2_01"); expect(await mit("tom", "schulung_archiviert", "sch_j2_01")).toBeNull();
    await zurueck("tom", n2); expect(await zeile("team_schulungen", "archiviert_am is null and archiviert_von is null", "sch_j2_01")).toBe(true);
  });
  it("Anforderung : sie und SES cloches reviennent, sans nouvelle ; Frist vorbei = nichts", async () => {
    const lebend = (x) => eins(db, "select count(*)::int n, count(*) filter (where zurueckgezogen_am is null)::int l from public.notifications where typ = 'team_anforderung' and ziel ->> 'anforderung' = $1", [x]);
    for (const x of ["anf-j2-1", "anf-j2-2"]) await r("tom", "select public.team_anforderung_stellen($1, 'ln_anfordern', now() + interval '20 hours', $2::text[]) r", [x, [id("anna")]]);
    const nr = await mit("tom", "anforderung_zurueckgezogen", "anf-j2-1"); expect(await lebend("anf-j2-1")).toEqual({ n: 1, l: 0 });
    await zurueck("tom", nr); expect(await lebend("anf-j2-1")).toEqual({ n: 1, l: 1 }); expect(await zeile("team_anforderung", "zurueckgezogen_am is null", "anf-j2-1")).toBe(true);
    const n2 = await mit("tom", "anforderung_zurueckgezogen", "anf-j2-2"); await db.query("update public.team_anforderung set frist = now() - interval '1 minute' where id = 'anf-j2-2'");
    expect(await code(zurueck("tom", n2))).toBe("PT409");
  });
  it("la table est fermée, un inconnu est refusé, deux fois la migration et l'inverse passent", async () => {
    expect(await als(db, "tom", () => db.query("select * from public.komm_rueckweg").then((x) => x.rows.length, () => 0))).toBe(0);   // le décor rend les droits de table : la RLS ferme quand même
    expect(await code(als(db, null, () => db.query("select public.komm_zurueck(gen_random_uuid())")))).toBe("42501");
    expect(await code(mit("tom", "quatsch", "x"))).toBe("22023");
    const vorher = (await eins(db, "select count(*)::int n from public.komm_rueckweg")).n; expect(vorher).toBeGreaterThan(8);
    await db.exec(fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8")); await db.exec(fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8"));
    expect((await eins(db, "select count(*)::int n from public.komm_rueckweg")).n).toBe(vorher);
    expect((await eins(db, "select to_regprocedure('public.komm_zurueck(uuid)') is null w")).w).toBe(true);
  });
});
