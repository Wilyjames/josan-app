// JUMEAU-2 (25.12.2026, ZWILLING-AGIT) — 20261224020900 : un ordre « faellig » déjà fait autrement est rangé par le serveur, sans message. Tout est inventé.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../m2-s-droits/_welt.js";

const N = "20261224020900_zwilling_auftrag_ueberholt_1225", lies = (p) => fs.readFileSync(p, "utf8"), DOK = "vw.nachweisAblauf.dokumentAnfordern", ORG = "pl.koordination.organisationVorschlagen.organisationVorschlagen";
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows, schalter = (o) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify(o)]);
let n = 0;
const auftrag = async (o) => (await q("insert into public.zwilling_auftraege (schluessel, geste, ablauf, stufe, status, entwurf, erstellt_am, ergebnis, reserviert_mal, entschieden_von) values ($1, $2, $3, $4, $5, $6::jsonb, now() - make_interval(hours => $7), $8::jsonb, $9, null) returning id",
  [`probe:${n += 1}`, o.geste || DOK, o.ablauf || "D2.nachweisAblauf", o.stufe || 4, o.status || "faellig", JSON.stringify(o.entwurf || {}), o.std ?? 0, o.ergebnis ? JSON.stringify(o.ergebnis) : null, o.mal || 0]))[0].id;
const stand = async (id) => (await q("select status, grund, ergebnis from public.zwilling_auftraege where id = $1", [id]))[0], raeumen = async () => (await q("select public.zwilling_auftrag_aufraeumen(now()) r"))[0].r;
const glocken = async () => Number((await q("select count(*) n from public.notifications"))[0].n);
beforeAll(async () => { W = await weltAufbauen(); await W.exec(lies(`supabase/migrations/${N}.sql`)); }, 1_800_000);
afterAll(async () => { if (W) await W.close(); });

describe("ordres déjà faits autrement", () => {
  it("69 anciens paliers, un plus récent fait : rangés sans message ; le reste ne bouge pas ; clé AUS : rien", async () => {
    await q("delete from public.zwilling_auftraege"); const alt = [];
    for (let i = 0; i < 69; i += 1) { alt.push(await auftrag({ entwurf: { ma: `m${i}`, typ: "t1", dok: `d${i}`, stufe: "30" }, std: 96 })); await auftrag({ status: "ausgefuehrt", entwurf: { ma: `m${i}`, typ: "t1", dok: `d${i}`, stufe: "14" }, std: 20 }); }
    const allein = await auftrag({ entwurf: { ma: "x", typ: "t1" }, std: 96 }), andereArt = await auftrag({ entwurf: { ma: "m1", typ: "t2" }, std: 96 }), begonnen = await auftrag({ entwurf: { ma: "m2", typ: "t1" }, std: 96, mal: 1 });
    const neuer = await auftrag({ entwurf: { ma: "m3", typ: "t1" }, std: 1 }), abgelehnt = await auftrag({ status: "abgelehnt", entwurf: { ma: "x", typ: "t1" }, std: 1 }), vor = await glocken();
    await schalter({ "zwilling:selbst_aufraeumen_1223": "aus" }); expect(await raeumen()).toEqual({ aus: true }); expect((await stand(alt[0])).status).toBe("faellig");
    await schalter({ "zwilling:selbst_aufraeumen_1223": "an" }); expect(await raeumen()).toEqual({ ersetzt: 69, fakt_weg: 0 });
    expect(await stand(alt[0])).toMatchObject({ status: "verworfen", ergebnis: { selbst_zu: "ueberholt" }, grund: expect.stringContaining("Überholt") });
    for (const x of [allein, andereArt, begonnen, neuer]) expect((await stand(x)).status).toBe("faellig"); expect((await stand(abgelehnt)).status).toBe("abgelehnt");
    expect(await glocken()).toBe(vor); expect(await raeumen()).toEqual({ ersetzt: 0, fakt_weg: 0 });
  }, 600_000);
  it("le fait manque depuis plus de 24 h : fermé sans écran ouvert ; la paie jamais ; une note illisible ne casse rien", async () => {
    await q("delete from public.zwilling_auftraege"); const seit = (h) => ({ fakt_fehlt_seit: new Date(Date.now() - h * 36e5).toISOString() });
    const alt = await auftrag({ geste: "dc.zeigerSchliessen", ergebnis: seit(30) }), jung = await auftrag({ geste: "dc.zeigerSchliessen", ergebnis: seit(3) }), lohn = await auftrag({ geste: "lo.probe", ablauf: "DL.lohn.probe", ergebnis: seit(30) }), kaputt = await auftrag({ ergebnis: { fakt_fehlt_seit: "gestern" } });
    expect(await raeumen()).toEqual({ ersetzt: 0, fakt_weg: 1 }); expect(await stand(alt)).toMatchObject({ status: "verworfen", ergebnis: { selbst_zu: "fakt_weg" } }); for (const x of [jung, lohn, kaputt]) expect((await stand(x)).status).toBe("faellig");
  }, 600_000);
  it("« Organisation vorschlagen » sans terme en erreur : retiré avec sa raison ; avec un terme, l'erreur reste à une personne", async () => {
    await q("delete from public.zwilling_auftraege"); const f = { fehler: "ausfuehren" }, ohne = await auftrag({ geste: ORG, status: "fehler", stufe: 4, entwurf: { id: "a1", organisationDeadline: "" }, ergebnis: f }), mit = await auftrag({ geste: ORG, status: "fehler", entwurf: { id: "a2", organisationDeadline: "2026-12-30" }, ergebnis: f });
    expect(await raeumen()).toEqual({ ersetzt: 0, fakt_weg: 1 }); expect((await stand(ohne)).grund).toContain("Termin"); expect((await stand(mit)).status).toBe("fehler");
  }, 600_000);
  it("l'inverse rend la règle d'hier, puis le fichier se rejoue", async () => {
    await q("delete from public.zwilling_auftraege"); await W.exec(lies(`supabase/rollback/${N}_inverse.sql`)); await auftrag({ entwurf: { ma: "a", typ: "t" }, std: 9 }); await auftrag({ entwurf: { ma: "a", typ: "t" }, status: "ausgefuehrt" });
    expect(await raeumen()).toEqual({ ersetzt: 0, fakt_weg: 0 }); await W.exec(lies(`supabase/migrations/${N}.sql`)); expect(await raeumen()).toEqual({ ersetzt: 1, fakt_weg: 0 });
  }, 600_000);
});
