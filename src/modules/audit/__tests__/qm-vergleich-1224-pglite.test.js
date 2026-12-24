// QM, 24.12.2026 : « la semaine d'avant à côté ». La fonction du serveur sur l'arbre ENTIER des migrations, puis les mots. Données INVENTÉES.
import fs from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { KONTEN, weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";
import { qmVergleich, vergleichSumme, vergleichText } from "../qmVergleich.js";
import { qmBericht } from "../qmBericht.js";
import { qmLeitwerk } from "../qmLeitwerk.js";
import { qmForm } from "../../planspielFassung/direkt/form/qm.js";

const N = "20261224003300_planspiel_qm_woche_1224", J = JSON.stringify; let W;
const als = async (k) => { await W.exec("begin"); try { await W.query("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]); await W.exec("set local role authenticated"); const r = (await W.query("select public.planspiel_qm_woche_lesen() r")).rows[0].r; await W.exec("commit"); return r; } catch (e) { await W.exec("rollback"); return { code: e.code }; } };
/** Une heure de cette semaine à Berlin : lundi 00:00 + (jours, heures) ; `alt` = la même, la semaine d'avant. Le temps écoulé depuis lundi borne le banc : tout se passe dans la première moitié. */
const ein = (id, regel, x) => W.query(`insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, frist, inhaber, offen, ende, erste_am, geschlossen_am)
  select $1, 'kompass', 'probe', $2, 'Person Übung', case when $3::text is null then null else ($3::text)::date end, $4::text[], $5, $6, ($7::text)::timestamptz, ($8::text)::timestamptz`, [id, regel, x.frist ?? null, x.inhaber || ["qm"], x.offen ?? false, x.offen ? null : x.ende || "geschlossen", x.erste, x.zu ?? null]);
let Z;
beforeAll(async () => {
  W = await weltAufbauen(); await W.exec("set session_replication_role = replica"); await W.exec("delete from public.zwilling_fakt_klingel; delete from public.zwilling_fakten");
  Z = (await W.query(`with t as (select now() at time zone 'Europe/Berlin' j, date_trunc('week', now() at time zone 'Europe/Berlin') m)
    select ((m + (j - m) / 2) at time zone 'Europe/Berlin')::text jetzt, ((m + (j - m) / 2 - interval '7 days') at time zone 'Europe/Berlin')::text davor, ((m - interval '12 days') at time zone 'Europe/Berlin')::text alt,
           (m + (j - m) / 2)::date::text tag, ((m + (j - m) / 2)::date - 7)::text tagdavor, (m::date - 5)::text spaetdavor, ((j - interval '7 days' + (m - (j - interval '7 days')) / 2) at time zone 'Europe/Berlin')::text nachher from t`)).rows[0];
}, 300000);
afterAll(async () => { if (W) await W.close(); });

describe("planspiel_qm_woche_lesen", () => {
  it("compte cette semaine et la même partie de la semaine d'avant", async () => {
    await ein("a:1", "rechnung_fehlt", { erste: Z.alt, zu: Z.jetzt, frist: Z.tag }); await ein("a:2", "rechnung_fehlt", { erste: Z.alt, zu: Z.jetzt, frist: Z.tagdavor });   // le second : trop tard, et sa Frist est tombée la semaine d'avant
    await ein("a:3", "rechnung_fehlt", { erste: Z.alt, zu: Z.davor, frist: Z.tagdavor }); await ein("a:4", "rechnung_fehlt", { erste: Z.jetzt, offen: true });
    await ein("a:5", "rechnung_fehlt", { erste: Z.alt, zu: Z.jetzt, ende: "nicht_mehr_gemeldet" });   // n'est pas une réussite
    await ein("a:6", "rechnung_fehlt", { erste: Z.alt, zu: Z.nachher });   // la semaine d'avant, mais plus tard dans la semaine : n'entre dans aucune des deux
    await ein("a:7", "ln_fehlt", { erste: Z.alt, offen: true, inhaber: ["lnb"] }); await ein("a:8", "lohn_freigabe", { erste: Z.alt, offen: true });   // le cas d'un autre, et la paie
    const r = await als("qm"); expect(r.regeln.map((x) => x[0])).toEqual(["rechnung_fehlt"]); const [, a, b] = r.regeln[0];
    expect(a.slice(0, 4)).toEqual([1, 2, 2, 1]); expect(a[5]).toBe(1); expect(b.slice(0, 4)).toEqual([0, 1, 1, 1]); expect(b[5]).toBe(4);
    expect(J(r)).not.toContain("Person"); expect(await als("chefin")).toMatchObject({ regeln: r.regeln });
  });
  it("les autres profils : refusés", async () => { for (const k of Object.keys(KONTEN).filter((x) => !["qm", "chefin", "master"].includes(x))) expect((await als(k)).code, k).toBe("42501"); });
  it("rejouable, et l'inverse l'enlève", async () => {
    await W.exec(fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8")); expect((await als("qm")).regeln).toHaveLength(1);
    await W.exec(fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8")); expect((await als("qm")).code).toBe("42883"); await W.exec(fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8"));
  });
});

describe("les mots", () => {
  const roh = { montag: "2026-12-21", seit: "2026-11-01T00:00:00Z", regeln: [["rechnung_fehlt", [1, 2, 2, 2, 0, 9], [0, 1, 1, 1, 0, 8]], ["pflicht_vor_einsatz", [1, 0, 0, 0, 3, 3], [0, 4, 4, 4, 1, 2]]] }, V = qmVergleich(roh);
  it("le plus faible d'abord, avec les deux semaines", () => {
    expect(V.zeilen.map((z) => z.name)).toEqual(["Nachweis fehlt vor der Schicht", "Rechnung fehlt"]); expect(vergleichSumme(V)).toBe("3 Fristen verpasst, letzte Woche 1");
    expect(vergleichText(V.zeilen[0], true)).toBe("3 verpasst, letzte Woche 1 · 0 erledigt, letzte Woche 4 · 3 offen, letzte Woche 2");
    const D = qmForm(qmLeitwerk([], { heute: "2026-12-24", abweichungen: [] }), { s: String, bsI: () => -1, maI: () => -1, schirm: String, offen: () => true, weg: () => "/x", zwei: { vergleich: V, teile: [] } }); expect(D.vg).toEqual({ da: 1, s: [[2, 2, 2, 2, 3, 12], [0, 5, 5, 5, 1, 10]], l: [["Nachweis fehlt vor der Schicht", 1, [1, 0, 0, 0, 3, 3], [0, 4, 4, 4, 1, 2]], ["Rechnung fehlt", 2, [1, 2, 2, 2, 0, 9], [0, 1, 1, 1, 0, 8]]] });
    const b = J(qmBericht({ leitwerk: qmLeitwerk([], { heute: "2026-12-24", abweichungen: [] }), vergleich: V, heute: "2026-12-24" }).bloecke); expect(b).toContain('"3 (1)"'); expect(b).toContain("Zusammen");
  });
  it("mesuré depuis cette semaine seulement : aucune comparaison ; illisible ou pas lu : null", () => {
    const jung = qmVergleich({ ...roh, seit: "2026-12-20T00:00:00Z" }); expect(jung.davorDa).toBe(false); expect(vergleichSumme(jung)).toBe("3 Fristen verpasst");
    for (const x of [null, {}, { ...roh, regeln: [["a", [1], [2]]] }, { ...roh, regeln: null }]) expect(qmVergleich(x)).toBe(null);
  });
});
