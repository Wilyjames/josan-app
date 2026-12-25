// Z4 (25.12.2026) · 20261224020000 (PGlite, erfundene Daten) : kein Auftrag der Planung oder des Lohns läuft nach einer Frist, auch kein alter ; ein neuer wird ein Vorschlag statt abgelehnt.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../m2-s-droits/_welt.js";

const F = "20261224020000_planung_lohn_angekuendigt_1225", lies = (p) => fs.readFileSync(path.join(process.cwd(), "supabase", p), "utf8"), HIN = lies(`migrations/${F}.sql`), ZURUECK = lies(`rollback/${F}_inverse.sql`), K = "planung:nur_einsatzleitung_1225";
const PLAN = "D1.bestaetigung.abwesenheitKonflikt", LOHN = "DL.lohn.vorschussAbziehen", ANDER = "D2.ln.anfordern";
let W; const q = async (s, p) => (await W.query(s, p)).rows;
const schalter = (o) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify(o)]);
let n = 0; const auftrag = async (ablauf, x = {}) => { n += 1; const a = { status: "einspruch_frist", stufe: 4, bis: "-1 minute", res: null, ...x }; return (await q("insert into public.zwilling_auftraege (schluessel, geste, ablauf, entwurf, stufe, status, einspruch_bis, reserviert_bis) values ($1, 'x', $2, '{}'::jsonb, $3, $4, now() + $5::interval, now() + $6::interval) returning id", [`t:${n}`, ablauf, a.stufe, a.status, a.bis, a.res]))[0].id; };
const stand = async (id) => (await q("select status, stufe, einspruch_bis is null as ohne from public.zwilling_auftraege where id = $1", [id]))[0], tick = () => q("select public.vernetzung_tick()"), JA = { status: "wartet_ja", stufe: 3, ohne: true };
beforeAll(async () => { W = await weltAufbauen(); await schalter({ "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "zwilling:regler_1213": "an", [K]: "aus" }); await W.exec(lies("rollback/20261224020700_auto_nur_wenn_gewollt_1225_inverse.sql")); await W.exec(lies("rollback/20261224020400_nur_vorschlag_haelt_1225_inverse.sql")); await W.exec(HIN); }, 900000);   // COORD : hier zählt 020000 allein ; 020400 (derselbe Wille, als Trigger) hat ihren eigenen Versuch
afterAll(async () => { if (W) await W.close(); });

describe("20261224020000 · eine Ankündigung der Planung oder des Lohns wartet auf ein Ja", () => {
  it("Schlüssel aus : wie gestern, die Frist macht fällig", async () => { const id = await auftrag(PLAN); await tick(); expect((await stand(id)).status).toBe("faellig"); });
  it("Schlüssel an : angekündigt, abgelaufen oder schon fällig, alles wartet auf ein Ja ; anderes läuft weiter", async () => {
    const alt = await auftrag(PLAN, { bis: "20 hours" }), um = await auftrag(PLAN), geld = await auftrag(LOHN), faellig = await auftrag(PLAN, { status: "faellig" }), ln = await auftrag(ANDER), lnSpaeter = await auftrag(ANDER, { bis: "5 hours" });
    await schalter({ [K]: "an" }); await tick();
    for (const id of [alt, um, geld, faellig]) expect(await stand(id)).toEqual(JA);
    expect((await stand(ln)).status).toBe("faellig"); expect((await stand(lnSpaeter)).status).toBe("einspruch_frist");
  });
  it("wer Ja gesagt hat, und was gerade geschrieben wird, bleibt unberührt ; vor dem Durchgang hält die Reservierung", async () => {
    const ja = await auftrag(PLAN, { status: "faellig", stufe: 3 }), laeuft = await auftrag(PLAN, { status: "faellig", res: "1 minute" }), frisch = await auftrag(PLAN, { status: "faellig" }), ln = await auftrag(ANDER, { status: "faellig" });
    const haelt = async (id) => (await q("select public.zwilling_stopp_haelt(a) h from public.zwilling_auftraege a where id = $1", [id]))[0].h;
    expect([await haelt(ja), await haelt(frisch), await haelt(ln)]).toEqual([false, true, false]); await tick();
    expect((await stand(ja)).status).toBe("faellig"); expect((await stand(laeuft)).status).toBe("faellig"); expect(await stand(frisch)).toEqual(JA);
  });
  it("zurück : wie gestern ; zweimal zurück und wieder hin geht", async () => {
    await W.exec(ZURUECK); await W.exec(ZURUECK); const id = await auftrag(PLAN); await tick(); expect((await stand(id)).status).toBe("faellig"); await W.exec(HIN); expect(await stand(id)).toEqual(JA); await W.exec(HIN);
  });
});
