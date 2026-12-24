// Z5 (24.12.2026, trouvé par ABNAHME-3) — 20261224003200 : la Vertretung du QM ne lit plus ni la personne ni l'examen, par les deux chemins. DONNÉES INVENTÉES.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "../m2-s-droits/_welt.js";

const M = "20261224003200_nachweis_glocke_ohne_gesundheit_1224", GEHEIM = /Ada|Beispiel|Bahnarzt|G25|Seltsam|dt-/;
let W; const q = async (s, p) => (await W.query(s, p)).rows, id = (w) => KONTEN[w].sub, lies = (p) => fs.readFileSync(p, "utf8");
const VW = { dokumentTypen: [{ id: "dt-med", name: "Bahnarzt-Untersuchung", kategorie: "medizinisch" }, { id: "dt-selt", name: "Seltsamer Bogen", kategorie: "medizinisch" }, { id: "dt-si", name: "SiPo-Schein", kategorie: "pruefung" }, { id: "dt-g25", name: "G25-Untersuchung", kategorie: "pruefung" }],
  maDokumente: [["d-med", "dt-med"], ["d-selt", "dt-selt"], ["d-si", "dt-si"], ["d-g25", "dt-g25"]].map(([i, t]) => ({ id: i, typId: t, mitarbeiterId: "ma-x", ablaufAm: "2026-12-30" })) };
const NAME = { "d-med": "Bahnarzt-Untersuchung", "d-selt": "Seltsamer Bogen", "d-si": "SiPo-Schein", "d-g25": "G25-Untersuchung", "d-weg": "Seltsamer Bogen" };
/** La cloche telle que l'app l'écrit (verwaltung/repository.js#dokumentAblaufMelden), à l'adresse donnée. */
const karte = (dok, an) => ({ an, typ: "dokument_ablauf", prioritaet: "wichtig", id: `dok-ablauf:${dok}:2026-12-30:14`, titel: "Dokument läuft ab", text: `Ada Beispiel · ${NAME[dok]} — bis 30.12.2026`, textTeile: [{ v: "Ada Beispiel" }, { v: "·" }, { v: NAME[dok] }], ziel: { view: "dokumente" } });
const senden = (wer, liste) => als(W, wer, () => W.query("select public.glocke_senden($1::jsonb) r", [JSON.stringify(liste)]));
const post = (wer) => q("select titel, text, daten, ziel, quelle_id, typ, prioritaet::text p, created_at, gelesen_am from public.notifications where empfaenger_id = $1 order by quelle_id", [id(wer)]);
const leer = async () => { await q("update public.tagesbericht_fenster set archiviert_am = now() where archiviert_am is null"); await q("delete from public.notifications"); await q("delete from public.zwilling_vertretung_lauf"); };
const tick = () => q("select public.zwilling_vertretung_ticken(now() + interval '1 hour') r");
const weg = (wer) => q("insert into public.tagesbericht_fenster (id, quelle, profil_id, von, bis) values (gen_random_uuid(), 'selbst', $1, (now() at time zone 'Europe/Berlin')::date, (now() at time zone 'Europe/Berlin')::date + 3)", [id(wer)]);

beforeAll(async () => {
  W = await weltAufbauen({ ohne: [M + ".sql"] });
  await q("alter table auth.users add column if not exists last_sign_in_at timestamptz"); await q("update auth.users set last_sign_in_at = now()");
  await q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify({ "zwilling:vertretung_lauf_1223": "an", "zwilling:katalog_ueberall_1213": "an", "fix:nur_hauptprofil_1213": "an", "zwilling:nur_hauptprofil_1213": "an", "zwilling:katalog_verteilung_1213": "an" })]);
  await q("insert into public.zwilling_vertretung (profil, vertretung) values ('verwaltung', 'qm') on conflict (profil) do update set vertretung = excluded.vertretung");
  await W.exec("set session_replication_role = replica"); await q("insert into public.app_state (key, value, version) values ('state:verwaltung', $1, 99001) on conflict (key) do update set value = excluded.value, version = excluded.version", [JSON.stringify(VW)]); await W.exec("set session_replication_role = origin");
}, 1_800_000);
afterAll(async () => { if (W) await W.close(); });

const beide = async () => { await leer(); await weg("verwaltung"); const L = Object.keys(NAME);
  await senden("verwaltung", L.map((d) => karte(d, "dispo:verwaltung"))); await tick();   // ① la copie du serveur
  const kopie = (await post("qm")).filter((x) => x.quelle_id.startsWith("vertretung:")); await q("delete from public.notifications where empfaenger_id = $1", [id("qm")]);
  await senden("chefin", L.map((d) => karte(d, `konto:${id("qm")}`))); return { kopie, app: await post("qm") }; };   // ② la cloche de l'app, redirigée
let VERW;

describe("20261224003200", () => {
  it("AVANT : la fuite est là, par les deux chemins", async () => {
    const { kopie, app } = await beide(); expect(kopie).toHaveLength(5); expect(app).toHaveLength(5); expect(JSON.stringify(kopie)).toMatch(/Ada Beispiel · Bahnarzt/); expect(JSON.stringify(app)).toMatch(/Ada Beispiel · Bahnarzt/); VERW = (await post("verwaltung")).map((x) => ({ ...x, created_at: null }));
    expect(VERW).toHaveLength(5);
  });
  it("la migration ne touche aucune cloche déjà arrivée, même renvoyée mot pour mot ; deux fois : pareil", async () => {
    const alle = () => q("select * from public.notifications order by id"), vor = await alle(); expect(vor.length).toBeGreaterThan(9);
    for (let i = 0; i < 2; i++) await W.exec(lies(`supabase/migrations/${M}.sql`)); expect(await alle()).toEqual(vor);
    await q("update public.notifications set titel = titel, text = text, daten = daten, ziel = ziel"); const wort = (l) => l.map((x) => [x.id, x.titel, x.text, x.daten, x.ziel]); expect(wort(await alle())).toEqual(wort(vor));
    expect((await post("verwaltung")).map((x) => ({ ...x, created_at: null }))).toEqual(VERW);
  });
  it("APRÈS : médical, inconnu, ou médical par son nom : « Ein Nachweis läuft ab », rien d'autre ; le SiPo-Schein garde son nom", async () => {
    const { kopie, app } = await beide(); expect(kopie).toHaveLength(5); expect(app).toHaveLength(5);
    for (const [l, t] of [[kopie, "In Vertretung für Verwaltung"], [app, null]]) { const offen = l.filter((x) => /SiPo-Schein/.test(JSON.stringify(x))), zu = l.filter((x) => !offen.includes(x));
      expect(offen).toHaveLength(1); expect(zu).toHaveLength(4); for (const x of zu) { expect(x).toMatchObject({ titel: "Ein Nachweis läuft ab", text: t, daten: null, ziel: { view: "dokumente" } }); expect(JSON.stringify({ ...x, quelle_id: "" })).not.toMatch(GEHEIM); } }
    expect((await post("verwaltung")).map((x) => ({ ...x, created_at: null }))).toEqual(VERW);   // le titulaire : mot pour mot comme hier
  });
  it("la même cloche renvoyée : pas une deuxième, elle ne sonne pas de nouveau", async () => {
    const vor = await post("qm"); await senden("chefin", Object.keys(NAME).map((d) => karte(d, `konto:${id("qm")}`))); await tick(); await tick();
    const nach = (await post("qm")).filter((x) => x.quelle_id.startsWith("dok-ablauf:")); expect(nach).toEqual(vor.filter((x) => x.quelle_id.startsWith("dok-ablauf:")));
  });
  it("chaque profil : seuls ceux qui ont le droit lisent le nom ; la personne lit le sien ; aucun droit changé", async () => {
    await leer(); const rp = (await q("select md5(string_agg(rolle::text || permission, ',' order by rolle::text, permission)) m from public.role_permissions"))[0].m;
    await W.exec(lies(`supabase/migrations/${M}.sql`)); expect((await q("select md5(string_agg(rolle::text || permission, ',' order by rolle::text, permission)) m from public.role_permissions"))[0].m).toBe(rp);
    const liest = {}; for (const w of Object.keys(KONTEN).filter((k) => !["ma", "inaktiv", "ohne", "anon"].includes(k))) { await q("insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id) values ($1, $2, 'dokument_ablauf', 'wichtig', 'Dokument läuft ab', 'Ada Beispiel · Bahnarzt-Untersuchung — bis 30.12.2026', 'dok-ablauf:d-med:2026-12-30:14')", [id(w), "konto:" + id(w)]); liest[w] = /Bahnarzt/.test((await post(w))[0].text || ""); }
    expect(Object.keys(liest).filter((w) => liest[w]).sort()).toEqual(["chefin", "master", "verwaltung"]);
    await q("insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id) values ($1, 'ma:ma-x', 'dokument_ablauf', 'wichtig', 'Dein Dokument läuft ab', 'Bahnarzt-Untersuchung — gültig bis 30.12.2026', 'dok-ablauf-ma:d-med:2026-12-30:14')", [id("ma")]); expect((await post("ma"))[0].text).toContain("Bahnarzt-Untersuchung");
  });
  it("les autres cloches ne bougent pas ; une copie de Vertretung avec un mot médical, elle, se tait", async () => {
    await leer(); await weg("verwaltung"); for (const [typ, titel, text] of [["aufgabe_probe", "Frist heute", "Bitte prüfen"], ["schulung_probe", "Termin", "Ada Beispiel · Sehtest"]]) await q("insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id) values ($1, 'dispo:verwaltung', $2, 'wichtig', $3, $4, $2)", [id("verwaltung"), typ, titel, text]);
    await tick(); const k = (await post("qm")).filter((x) => x.quelle_id.startsWith("vertretung:")); expect(k.map((x) => [x.titel, x.text]).sort()).toEqual([["Ein geschützter Hinweis", "In Vertretung für Verwaltung"], ["Frist heute", "In Vertretung für Verwaltung · Bitte prüfen"]]);
  });
  it("inverse, puis re-aller", async () => {
    await leer(); await W.exec(lies(`supabase/rollback/${M}_inverse.sql`)); const { kopie, app } = await beide(); expect(JSON.stringify(kopie)).toMatch(/Ada Beispiel · Bahnarzt/); expect(JSON.stringify(app)).toMatch(/Ada Beispiel · Bahnarzt/);
    expect((await q("select count(*)::int n from pg_proc where proname in ('nachweis_glocke_medizinisch_1224', 'nachweis_glocke_ohne_gesundheit_1224')"))[0].n).toBe(0); expect((await q("select count(*)::int n from pg_trigger where tgname = 'trg_03_nachweis_ohne_gesundheit'"))[0].n).toBe(0);
    await W.exec(lies(`supabase/migrations/${M}.sql`)); expect((await q("select count(*)::int n from pg_trigger where tgname = 'trg_03_nachweis_ohne_gesundheit'"))[0].n).toBe(1);
  });
});
