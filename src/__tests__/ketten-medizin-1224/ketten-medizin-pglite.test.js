// 20261224000400 · state:ketten ohne den Namen einer Untersuchung (PGlite, ganzer Baum). ERFUNDENE DATEN.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN, LESETUER_STAGING } from "../../../scripts/r33/boot-bank/welt.mjs";
import { geheim } from "../../modules/zwillingNeu/kern/nachweisName.js";
import { kurzHash } from "../../modules/zwillingZustand/kurzHash.js";
import { gleichesDossier } from "../../lib/ketten/erneuerung.js";

const N = "20261224000400_ketten_medizin_1224", J = JSON.stringify, LECK = /bahnarzt|tragetest|dt-g25|2026-12-02/i;
const N2 = "20261224003100_ketten_typ_unbekannt_1224", NEU2 = fs.readFileSync(`supabase/migrations/${N2}.sql`, "utf8"), ZURUECK2 = fs.readFileSync(`supabase/rollback/${N2}_inverse.sql`, "utf8");
const NEU = fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8") + "\n" + NEU2, ZURUECK = fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8");
const ZAEHLEN = fs.readFileSync("docs/plan-1217/compte4/kette-medizin-1224-zaehlen.sql", "utf8");
let db; const q = async (s, p) => (await db.query(s, p)).rows;
const kette = (code, rest, name, mehr = {}) => ({ id: `${code}:nachweislaeuftab:${rest.toLowerCase()}`, kette: code, kontext: { objektId: `nachweisLaeuftAb:${rest}`, quelle: "nachweisLaeuftAb", name, person: "Jo Probe", baustelle: "", frist: "2026-12-02" }, schritte: [{ code: "nachweis_erneuern", stand: "offen" }], abgebrochen: null, ...mehr });
const BESTAND = [
  kette("erneuerung_nachweis", "dokument:person-p1:dt-g25", "Bahnarzt-Untersuchung"), kette("ersatz_schichten", "dokument:person-p1:dt-g25", "Bahnarzt-Untersuchung", { abgebrochen: { am: "x" } }),
  kette("erneuerung_nachweis", "p2|madokument|Tragetest Stufe Ä", "Tragetest Stufe Ä"), kette("erneuerung_nachweis", "dokument:person-p1:dt-g25x", "SiPo-Schein"),
  { id: "erneuerung_tuev:fahrzeugtuevlaeuftab:f1", kette: "erneuerung_tuev", kontext: { quelle: "fahrzeugTuevLaeuftAb", objektId: "fahrzeugTuevLaeuftAb:f1", name: "B-AA 1" }, schritte: [] },
];
const AUFG = { todos: BESTAND.map((k) => ({ id: `kette:${k.id}:nachweis_erneuern`, refTabelle: "ketten", refId: k.id, titel: "Erneuerung des Nachweises anstoßen" })) };
const lies = async (k) => JSON.parse((await q("select value from public.app_state where key = $1", [k]))[0].value);
const setze = (k, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, typeof v === "string" ? v : J(v)]);
async function als(drole, sql, p) {
  const k = KONTEN.find((x) => x.drole === drole); await db.exec("begin");
  try { await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: k.id, role: "authenticated" })]); await db.exec("set local role authenticated"); const r = await q(sql, p); await db.exec("rollback"); return r; }
  catch (e) { await db.exec("rollback"); return { code: e.code, text: e.message }; }
}
const zaehlen = async () => { const r = await db.exec(ZAEHLEN); return r.find((x) => x.rows && x.rows.length).rows[0]; };

beforeAll(async () => {
  db = (await weltBauen({ lesetuer: LESETUER_STAGING })).db; await db.exec(ZURUECK); await db.exec(ZURUECK);
  const da = (await q("select value from public.app_state where key = 'state:verwaltung'"))[0], v = JSON.parse((da && da.value) || "{}");
  await setze("state:verwaltung", { ...v, dokumentTypen: [...(v.dokumentTypen || []), { id: "dt-g25x", name: "SiPo-Schein", kategorie: "qualifikation" }, { id: "dt-stufe-ae", name: "Tragetest Stufe Ä", kategorie: "medizinisch" }] });
  await setze("state:ketten", BESTAND); await setze("state:koordination", AUFG);
  for (const k of BESTAND) await q("insert into public.planung_kv_eintraege (quelle, teil, eintrag_id, daten) values ('state:ketten', '', $1, $2::jsonb) on conflict (quelle, teil, eintrag_id) do update set daten = excluded.daten", [k.id, J(k)]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("state:ketten ohne medizinischen Namen", () => {
  it("vorher : die Einsatzleitung liest das Leck ; die Zählung findet es, ohne einen Namen zu nennen", async () => {
    expect(J(await als("einsatzleiter", "select value from public.app_state where key = 'state:ketten'"))).toMatch(LECK);
    const z = await zaehlen(); expect(z).toMatchObject({ nachweis_ketten: 4, mit_medizinischem_namen: 3, davon_mit_person: 3, davon_nicht_abgebrochen: 2, mit_alter_kennung: 3, zeilen_aufgaben_glocken: 1 }); expect(J(z)).not.toMatch(LECK);
  });
  it("die Datei zweimal gespielt ändert am Bestand nichts ; ohne true zählt das Aufräumen nur", async () => {
    await db.exec(NEU); await db.exec(NEU);
    expect(await lies("state:ketten")).toEqual(BESTAND);
    const r = (await q("select public.ketten_medizin_bereinigen() r"))[0].r;
    expect(r).toMatchObject({ geschrieben: false, namen: 3, kennungen: 3, zeilen: 2, spiegel: 3 }); expect(J(r)).not.toMatch(LECK); expect(await lies("state:ketten")).toEqual(BESTAND);
  });
  it("niemand aus der App darf aufräumen oder die Helfer rufen", async () => {
    for (const p of ["einsatzleiter", "master"]) for (const f of ["ketten_medizin_bereinigen(true)", "ketten_medizin_geheim('x')", "kette_ohne_medizin('{}', '{}')", "ketten_medizin_typen('[]')"]) expect((await als(p, `select public.${f}`)).code, p + f).toBe("42501");
  });
  it("aufräumen : Name, Frist und Kennung weg, in Ketten, Aufgaben, Spiegel ; der Rest wortgleich", async () => {
    const r = (await q("select public.ketten_medizin_bereinigen(true) r"))[0].r; expect(r).toMatchObject({ geschrieben: true, alte_kennung_in: {} });
    const l = await lies("state:ketten"), a = await lies("state:koordination");
    expect(l.slice(3)).toEqual(BESTAND.slice(3));   // « dt-g25x » bleibt, obwohl « dt-g25 » ersetzt ist
    l.slice(0, 3).forEach((k, i) => {
      expect(k.kontext).toMatchObject({ name: "Pflichtnachweis", frist: null, person: "Jo Probe" }); expect(gleichesDossier(BESTAND[i].id, k.id), k.id).toBe(true); expect(k.schritte).toEqual(BESTAND[i].schritte);
      expect(k.id.endsWith(k.kontext.objektId.split(":")[1])).toBe(true); expect(a.todos[i]).toMatchObject({ refId: k.id, id: `kette:${k.id}:nachweis_erneuern` });
    });
    expect(a.todos.slice(3)).toEqual(AUFG.todos.slice(3));
    const sp = await q("select eintrag_id, daten from public.planung_kv_eintraege where quelle = 'state:ketten' order by eintrag_id"); expect(sp.length).toBe(5); for (const z of sp) expect(z.daten.id).toBe(z.eintrag_id);
    for (const p of ["einsatzleiter", "teamleiter", "qm"]) expect(J(await als(p, "select value from public.app_state where key in ('state:ketten', 'state:koordination')")).replaceAll("dt-g25x", "").replaceAll("SiPo", "").replace(/"frist[^,}]*/g, ""), p).not.toMatch(/bahnarzt|tragetest|dt-g25/i);
    expect((await q("select public.ketten_medizin_bereinigen(true) r"))[0].r).toMatchObject({ namen: 0, kennungen: 0, zeilen: 0, spiegel: 0 });
    expect(await zaehlen()).toMatchObject({ mit_medizinischem_namen: 0, mit_alter_kennung: 0 });
  });
  it("die Kopie : kein Konto liest sie ; zurücksetzen gibt alles wortgleich zurück, auch neben neuen Zeilen ; dann wieder sauber", async () => {
    expect((await q("select count(*)::int n, count(name)::int m, count(neue_id)::int k from public.ketten_medizin_kopie_1224"))[0]).toEqual({ n: 3, m: 3, k: 3 });
    for (const p of ["master", "einsatzleiter", "verwaltung"]) for (const f of ["select * from public.ketten_medizin_kopie_1224", "select public.ketten_medizin_zuruecksetzen(true)", "select public.ketten_medizin_kopie_weg()"]) expect((await als(p, f)).code, p + f).toBe("42501");
    const neu = { id: "erneuerung_tuev:x", kette: "erneuerung_tuev", kontext: {}, schritte: [] }, sauber = await lies("state:ketten"); await setze("state:ketten", [...sauber, neu]);
    const nur = (await q("select public.ketten_medizin_zuruecksetzen() r"))[0].r; expect(nur).toMatchObject({ geschrieben: false, namen: 3, kennungen: 3, zeilen: 2, spiegel: 3 }); expect(await lies("state:ketten")).toEqual([...sauber, neu]);
    await q("select public.ketten_medizin_zuruecksetzen(true)");
    expect(await lies("state:ketten")).toEqual([...BESTAND, neu]); expect(await lies("state:koordination")).toEqual(AUFG);
    const sp = await q("select eintrag_id, daten from public.planung_kv_eintraege where quelle = 'state:ketten'"); for (const k of BESTAND) expect(sp.find((z) => z.eintrag_id === k.id).daten).toEqual(k);
    await setze("state:ketten", BESTAND); expect((await lies("state:ketten"))[0].kontext.name).toBe("Pflichtnachweis");   // die Wache steht wieder
    await q("select public.ketten_medizin_bereinigen(true)"); expect(await lies("state:ketten")).toEqual(sauber);
    expect((await q("select count(*)::int n, count(name)::int m from public.ketten_medizin_kopie_1224"))[0]).toEqual({ n: 3, m: 3 });   // der Name bleibt in der Kopie, obwohl die Wache vor dem Aufräumen lief
  });
  it("eine alte App schreibt den Namen : der Server legt ihn nicht ab, auch nicht im Spiegel ; ihre Kennung bleibt, damit ihre Kette sich findet", async () => {
    await setze("state:ketten", [...await lies("state:ketten"), kette("erneuerung_nachweis", "dokument:person-p9:dt-g25", "Bahnarzt-Untersuchung")]);
    const k = (await lies("state:ketten")).at(-1); expect(k.kontext.name).toBe("Pflichtnachweis"); expect(k.id).toMatch(/person-p9:dt-g25$/);
    await q("insert into public.planung_kv_eintraege (quelle, teil, eintrag_id, daten) values ('state:ketten', '', 'x', $1::jsonb)", [J(kette("erneuerung_nachweis", "dokument:person-p9:dt-g25", "Bahnarzt-Untersuchung"))]);
    expect((await q("select daten #>> '{kontext,name}' n from public.planung_kv_eintraege where eintrag_id = 'x'"))[0].n).toBe("Pflichtnachweis");
  });
  it("die Wache stört nichts : leere, kaputte und andere Werte gehen wortgleich durch", async () => {
    for (const v of ["[]", "null", "{nachweisLaeuftAb", '{"nachweisLaeuftAb":1}', '[{"kontext":null},7]', J([BESTAND[3], BESTAND[4]])]) { await setze("state:ketten", v); expect((await q("select value v from public.app_state where key = 'state:ketten'"))[0].v).toBe(v); }
  });
  it("die Kategorie des Typs entscheidet, nicht das Wort ; ein unbekannter Typ heißt « Dokument » mit Datum", async () => {
    const da = (await q("select value from public.app_state where key = 'state:verwaltung'"))[0], alt = (da && da.value) || "{}", v = JSON.parse(alt);
    const T = [["dt-licht", "Lichtbild", "sonstiges"], ["dt-bank", "Bankverbindung", "sonstiges"], ["dt-hoch", "Hochspannung Zulassung", "qualifikation"], ["dt-blut", "Blutgruppenkarte", "sonstiges"], ["dt-stufe", "Nachweis Stufe 2", "medizinisch"], ["dt-leer", "Ausweis X", ""]];
    await setze("state:verwaltung", { ...v, dokumentTypen: [...(v.dokumentTypen || []), ...T.map(([id, name, kategorie]) => ({ id, name, kategorie }))], maDokumente: [...(v.maDokumente || []), { id: "md-77", typId: "dt-stufe", mitarbeiterId: "p1" }, { id: "md-78", typId: "dt-licht", mitarbeiterId: "p1" }] });
    const K = [...T.map(([id, n]) => kette("erneuerung_nachweis", `dokument:person-p1:${id}`, n)), kette("erneuerung_nachweis", "p1|dokument|md-77", "Nachweis Stufe 2 (alt)"), kette("erneuerung_nachweis", "p1|dokument|md-78", "Lichtbild (alt)"),
      kette("erneuerung_nachweis", "p1|dokument|Lichtbild", "Lichtbild"), kette("erneuerung_nachweis", "p1|dokument|weg", "Bahnarzt-Untersuchung"), kette("erneuerung_nachweis", "p1|dokument|weg2", "Ersthelfer")];
    const soll = ["Lichtbild", "Bankverbindung", "Hochspannung Zulassung", "Blutgruppenkarte", "Pflichtnachweis", "Pflichtnachweis", "Pflichtnachweis", "Lichtbild (alt)", "Lichtbild", "Pflichtnachweis", "Dokument"];
    await setze("state:ketten", K); const l = await lies("state:ketten"); expect(l.map((k) => k.kontext.name)).toEqual(soll); l.forEach((k, i) => expect(k.kontext.frist).toBe(soll[i] === "Pflichtnachweis" ? null : "2026-12-02"));
    await db.exec("set session_replication_role = replica"); await setze("state:ketten", K); await db.exec("set session_replication_role = origin");   // an der Wache vorbei
    expect((await q("select public.ketten_medizin_bereinigen(true) r"))[0].r).toMatchObject({ namen: 5, kennungen: 5 }); const b = await lies("state:ketten"); expect(b.map((k) => k.kontext.name)).toEqual(soll);
    b.forEach((k, i) => expect(k.id === K[i].id, k.id).toBe(!["Pflichtnachweis", "Dokument"].includes(soll[i])));
    await setze("state:ketten", b); expect(await lies("state:ketten")).toEqual(b);   // zweimal schreiben ändert nichts
    await q("select public.ketten_medizin_zuruecksetzen(true)"); expect((await lies("state:ketten")).at(-1)).toEqual(K.at(-1)); await setze("state:ketten", b);
    await setze("state:verwaltung", alt);
  });
  it("20261224003100 : die Umkehr gibt das Verhalten von 000400 zurück, zweimal ; noch einmal gesetzt gilt wieder « Dokument »", async () => {
    const K = [kette("erneuerung_nachweis", "p1|dokument|weg2", "Ersthelfer")], name = async () => { await setze("state:ketten", K); return (await lies("state:ketten"))[0].kontext.name; };
    await db.exec(ZURUECK2); await db.exec(ZURUECK2); expect(await name()).toBe("Ersthelfer"); expect((await als("einsatzleiter", "select public.ketten_medizin_bereinigen(true)")).code).toBe("42501");
    await db.exec(NEU2); await db.exec(NEU2); expect(await name()).toBe("Dokument"); expect((await als("einsatzleiter", "select public.ketten_medizin_bereinigen(true)")).code).toBe("42501");
  });
  it("dieselbe Erkennung und derselbe Abdruck wie die App", async () => {
    for (const n of ["Bahnarzt-Untersuchung", "G25", "Tragetest Stufe 2", "SiPo-Schein", "Führerschein", "Aufenthaltstitel", "ÄRZTLICHES Attest", "Erste Hilfe", "", "AU"]) expect((await q("select public.ketten_medizin_geheim($1) r", [n]))[0].r, n).toBe(geheim(n, false));
    for (const n of ["", "dokument:person-p1:dt-g25", "p2|madokument|prüfung äöüß €", "x".repeat(300)]) expect((await q("select public.ketten_kurz_hash($1) r", [n]))[0].r).toBe(kurzHash(n));
  });
  it("nach der Umkehr geht das Zurück noch ; die Kopie geht nach 30 Tagen, dann nimmt die Umkehr alles weg, zweimal", async () => {
    await setze("state:ketten", BESTAND); await q("select public.ketten_medizin_bereinigen(true)"); await db.exec(ZURUECK);
    await q("select public.ketten_medizin_zuruecksetzen(true)"); expect(await lies("state:ketten")).toEqual(BESTAND);
    expect((await q("select public.ketten_medizin_kopie_weg(now() + interval '29 days') n"))[0].n).toBe(0); expect((await q("select public.ketten_medizin_kopie_weg(now() + interval '31 days') n"))[0].n).toBeGreaterThan(2);
    await db.exec(ZURUECK); await db.exec(ZURUECK); expect((await q("select to_regclass('public.ketten_medizin_kopie_1224')::text t"))[0].t).toBe(null);
    expect((await q("select count(*)::int n from pg_proc where proname ~ 'medizin' and proname ~ '^kette|ketten_kurz'"))[0].n).toBe(0); expect((await q("select count(*)::int n from pg_trigger where tgname = 'trg_12_ketten_medizin'"))[0].n).toBe(0);
  });
});
