// ============================================================
//  20261223674000 · DER NAME EINES MEDIZINISCHEN DOKUMENT-TYPS in state:verwaltung (PGlite, ganzer Baum, alle Profile). ERFUNDENE DATEN.
//   ① ohne die Migration (Umkehr gespielt) liest jedes Profil « Bahnarzt-Untersuchung » : das Leck ;
//   ② mit ihr nur, wer dokumente.medizinisch.select hat ; der Mitarbeiter den Typ seines eigenen Dokuments ; sonst « Pflichtuntersuchung », alles andere gleich ;
//   ③ wer das Recht nicht hat und etwas anderes speichert, lässt den echten Namen stehen ; ④ jeder Weg, den Ersatznamen hineinzuschreiben, ist zu (42501) ;
//   ⑤ mit dem Recht : lesen und umbenennen wie gestern ; ⑥ zweimal spielbar, die Umkehr gibt jeden Körper zurück.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN, LESETUER_STAGING } from "../../../scripts/r33/boot-bank/welt.mjs";

const N = "20261223674000_verwaltung_typ_name_medizin_1223", J = JSON.stringify, KEY = "state:verwaltung", MASKE = "Pflichtuntersuchung";
const NEU = fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8"), ZURUECK = fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8");
const DARF = ["master", "chefin", "verwaltung"], ALLE = KONTEN.map((k) => k.drole), DISPO = ALLE.filter((d) => d !== "mitarbeiter"), OHNE = DISPO.filter((d) => !DARF.includes(d));
const LECK = /bahnarzt|psycholog|tragetest|blutbild/i;
let db, ma, echt;
const q = async (s, p) => (await db.query(s, p)).rows;
async function als(drole, fn) {
  const k = KONTEN.find((x) => x.drole === drole); await db.exec("begin");
  try { await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: k.id, role: "authenticated" })]); await db.exec("set local role authenticated"); return await fn(); }
  catch (e) { return { code: e.code, text: e.message }; } finally { await db.exec("rollback"); }
}
const L = "select public.app_state_eigen_lesen($1) r", S = "select public.app_state_eigen_schreiben($1, $2, $3) r";
const lesen = (d) => als(d, async () => { const r = (await q(L, [KEY]))[0].r; return r && { v: JSON.parse(r.value), n: r.version }; });
/** liest, ändert, speichert ; gibt zurück, was danach WIRKLICH in der Bank steht (alles wird zurückgerollt). */
const speichern = (d, f) => als(d, async () => {
  const r = (await q(L, [KEY]))[0].r, v = JSON.parse(r.value); f(v); const a = (await q(S, [KEY, J(v), r.version]))[0].r;
  await db.exec("reset role"); return { a, bank: JSON.parse((await q("select value from public.app_state where key = $1", [KEY]))[0].value) };
});
const typ = (id, name, kategorie, x = {}) => ({ id, name, ...(kategorie ? { kategorie } : {}), pflicht: true, warnungTage: [30, 7], voraussetzungFuerFunktionen: ["100"], ...x });
const korper = async () => Object.fromEntries((await q("select p.oid::regprocedure::text n, md5(pg_get_functiondef(p.oid)) || coalesce(p.proacl::text, '') d from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind = 'f' and p.proname ~ '^app_state_' order by 1")).map((x) => [x.n, x.d]));

let vor = {}, nach = {}, urKorper;
beforeAll(async () => {
  const w = await weltBauen({ lesetuer: LESETUER_STAGING }); db = w.db; ma = (await q("select mitarbeiter_id m from public.profiles where id = $1", [KONTEN.find((k) => k.drole === "mitarbeiter").id]))[0].m;
  echt = { dokumentTypen: [typ("t-arzt", "Bahnarzt-Untersuchung", "medizinisch"), typ("t-psy", "Psychologische Untersuchung", "medizinisch"), typ("t-ohne", "Tragetest", null), typ("t-auf", "Aufenthaltstitel und Arbeitserlaubnis", "aufenthalt_arbeit"), typ("t-fs", "Führerschein", "schein")],
    dokumentTypenPapierkorb: [typ("t-blut", "Blutbild", "medizinisch", { geloescht: true }), typ("t-alt", "Alter Schein", "schein", { geloescht: true })],
    maDokumente: [{ id: "d1", mitarbeiterId: ma, typId: "t-arzt", ablaufAm: "2027-01-01" }, { id: "d2", mitarbeiterId: "p-fremd", typId: "t-psy", ablaufAm: "2027-01-01" }, { id: "d3", mitarbeiterId: "p-fremd", typId: "t-fs", ablaufAm: "2027-01-01" }],
    schulungen: [{ id: "s1", mitarbeiterId: "p-fremd", thema: "Unterweisung", datum: "2026-12-01" }], maFunktionen: { "p-fremd": ["100"] } };
  await db.exec("set session_replication_role = replica"); await q("insert into public.app_state (key, value, version, updated_at) values ($1, $2, 1, now()) on conflict (key) do update set value = excluded.value, version = 1", [KEY, J(echt)]); await db.exec("set session_replication_role = origin");
  await db.exec(ZURUECK); urKorper = await korper(); await db.exec(ZURUECK); expect(await korper()).toEqual(urKorper);
  for (const d of ALLE) vor[d] = await lesen(d); await db.exec(NEU); await db.exec(NEU); for (const d of ALLE) nach[d] = await lesen(d);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("state:verwaltung: Name eines medizinischen Typs", () => {
  it("① ohne die Migration liest ihn jedes der sechzehn Profile", () => { expect(ALLE.length).toBe(16); for (const d of ALLE) expect(J(vor[d].v.dokumentTypen), d).toMatch(LECK); });
  it("⑦ die Geräte lesen neu: jede Pose hebt die Version um eins, der Wert und das Protokoll bleiben", async () => {
    const z = async () => (await q("select version::int v, value, (select count(*)::int from public.event_log) l from public.app_state where key = $1", [KEY]))[0];
    await db.exec("begin"); try { const a = await z(); await db.exec(NEU); const b = await z(); expect([b.v, b.value, b.l]).toEqual([a.v + 1, a.value, a.l]); } finally { await db.exec("rollback"); }
  });
  it("② mit ihr nur, wer das Recht hat ; alles außer dem Namen bleibt", () => {
    for (const d of DARF) expect(nach[d].v, d).toEqual(vor[d].v);
    for (const d of OHNE) {
      expect(J(nach[d]), d).not.toMatch(LECK); expect(nach[d].v.dokumentTypen.map((t) => t.name), d).toEqual([MASKE, MASKE, MASKE, "Aufenthaltstitel und Arbeitserlaubnis", "Führerschein"]);
      expect(nach[d].v.dokumentTypen.map((t) => t.pflichtAusnahme), d).toEqual([true, true, undefined, undefined, undefined]);   // Bahnarzt und Psycho, sonst keiner
      const o = (x) => ({ ...x.v, dokumentTypen: x.v.dokumentTypen.map(({ name, pflichtAusnahme, ...t }) => t), ...(x.v.dokumentTypenPapierkorb ? { dokumentTypenPapierkorb: x.v.dokumentTypenPapierkorb.map(({ name, ...t }) => t) } : null) }); expect(o(nach[d]), d).toEqual(o(vor[d])); expect(nach[d].n).toBe(vor[d].n + 2);   // zweimal gespielt
    }
    const m = nach.mitarbeiter.v; expect(m.dokumentTypen.map((t) => t.name)).toEqual(["Bahnarzt-Untersuchung", MASKE, MASKE, "Aufenthaltstitel und Arbeitserlaubnis", "Führerschein"]); expect(m.maDokumente).toEqual(vor.mitarbeiter.v.maDokumente);
  });
  it("③ wer etwas anderes speichert, lässt die echten Namen stehen", async () => {
    let n = 0; for (const d of OHNE) {
      const r = await speichern(d, (v) => { v.schulungen = [...(v.schulungen || []), { id: "s2", mitarbeiterId: "p-fremd", thema: "Neu", datum: "2026-12-02" }]; }); if (r.code) { expect(r.code, d).toBe("42501"); continue; }   // kein Schreibrecht, wie gestern
      n += 1; expect(r.bank.schulungen.length, d).toBe(2); for (const k of ["dokumentTypen", "dokumentTypenPapierkorb", "maDokumente"]) expect(r.bank[k], `${d} ${k}`).toEqual(echt[k]);
    }
    const eigen = await speichern("einsatzleiter", (v) => { v.dokumentTypen.find((t) => t.id === "t-arzt").warnungTage = [45]; });   // am verdeckten Typ selbst : entweder nur dieses Feld, oder gar nichts
    if (eigen.code) expect(eigen.code).toBe("42501"); else expect(eigen.bank.dokumentTypen).toEqual(echt.dokumentTypen.map((t) => (t.id === "t-arzt" ? { ...t, warnungTage: [45] } : t)));
    expect(n).toBeGreaterThanOrEqual(3);   // Teamleiter, Einsatzleitung, Lohn schreiben hier heute schon
    const harmlos = await speichern("einsatzleiter", (v) => { v.dokumentTypen.find((t) => t.id === "t-fs").warnungTage = [60]; }); expect(harmlos.bank.dokumentTypen.map((t) => t.name)).toEqual(echt.dokumentTypen.map((t) => t.name)); expect(harmlos.bank.dokumentTypen[4].warnungTage).toEqual([60]);
  });
  it("④ kein Weg schreibt den Ersatznamen hinein", async () => {
    const zu = async (was, f) => { const r = await speichern("einsatzleiter", f); expect(r.code, `${was}: ${J(r).slice(0, 200)}`).toBe("42501"); };
    await zu("umbenennen", (v) => { v.dokumentTypen[0].name = "Etwas anderes"; }); await zu("entfernen", (v) => { v.dokumentTypen.shift(); });
    await zu("aus dem Papierkorb zurück", (v) => { v.dokumentTypen.push({ ...v.dokumentTypenPapierkorb[0], geloescht: undefined }); v.dokumentTypenPapierkorb.shift(); });
    await zu("Papierkorb umbenennen", (v) => { v.dokumentTypenPapierkorb[0].name = "X"; }); await zu("in den Papierkorb", (v) => { v.dokumentTypenPapierkorb.push(v.dokumentTypen.shift()); });
    await zu("Kategorie", (v) => { v.dokumentTypen[0].kategorie = "schein"; });
    // die Zeile direkt schreiben, mit dem gelesenen Wert : wie gestern kein Weg
    const direkt = (d) => als(d, async () => { const r = (await q(L, [KEY]))[0].r; const u = await q("update public.app_state set value = $1 where key = $2 returning key", [r.value, KEY]); return u.length; });
    for (const d of [...OHNE, "mitarbeiter"]) { const r = await direkt(d); expect(r === 0 || (r && r.code), `${d} ${J(r)}`).toBeTruthy(); }
    const m = await speichern("mitarbeiter", () => {}); if (!m.code) expect(m.bank).toEqual(echt);
    // Typen ohne Nummer : die Liste wird als Ganzes verglichen
    const g = async (a, b) => { try { await q("select public.app_state_verwaltung_typ_garde($1::jsonb, $2::jsonb)", [J({ dokumentTypen: a }), J({ dokumentTypen: b })]); return "ok"; } catch (e) { return e.code; } };
    expect(await g([{ name: "Bahnarzt", kategorie: "medizinisch" }], [{ name: MASKE, kategorie: "medizinisch" }])).toBe("42501"); expect(await g([{ name: "Bahnarzt", kategorie: "medizinisch" }], [{ name: "Bahnarzt", kategorie: "medizinisch" }, typ("n", "Neu", "schein")])).toBe("ok");
  });
  it("⑤ mit dem Recht : umbenennen geht wie gestern", async () => {
    const r = await als("verwaltung", async () => { const v = structuredClone(echt); v.dokumentTypen[0].name = "Betriebsarzt"; const u = await q("update public.app_state set value = $1, version = version + 1 where key = $2 returning value", [J(v), KEY]); return u.length ? JSON.parse(u[0].value).dokumentTypen[0].name : null; }); expect(r).toBe("Betriebsarzt");
  });
  it("⑥ leere und fremde Werte ; die Helfer sind zu ; die Umkehr gibt jeden Körper zurück, dann geht es wieder", async () => {
    for (const w of ["null", "[]", '"x"', "{}", '{"dokumentTypen":null}', '{"dokumentTypen":[]}', '{"dokumentTypen":[1,"a",null]}']) expect((await q("select public.app_state_verwaltung_typ_maske($1::jsonb, '{}'::text[]) r", [w]))[0].r).toEqual(JSON.parse(w));
    for (const f of ["app_state_verwaltung_typ_maske('{}'::jsonb, '{}'::text[], '{}'::text[])", "app_state_verwaltung_typ_garde('{}'::jsonb, '{}'::jsonb)"]) expect((await als("chefin", () => q(`select public.${f}`))).code, f).toBe("42501");
    await db.exec("begin"); try { const mit = await korper(); await db.exec(ZURUECK); expect(await korper()).toEqual(urKorper); await db.exec(NEU); expect(await korper()).toEqual(mit); } finally { await db.exec("rollback"); }
  });
});
