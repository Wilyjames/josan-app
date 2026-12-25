// 20261224017300 : die vierte Liste « loesungen » im Gedächtnis des Kontos, unter einem echten Postgres (PGlite), mit dem echten Client. Konten erfunden.
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { als, KONTEN, weltAufbauen } from "../team-t2k/_welt.js";
import { druckMerken, druckPlan, druckVergessen, merkzettel, speicherSetzen, speicherWarten } from "../../lib/zwilling/loesen/gelernt-speicher.js";
import { alleLoesungen, loesungenSetzen } from "../../lib/zwilling/loesen/register.js";
import { dossierSetzen } from "../../lib/zwilling/loesen/beweis-lauf.js";

const DATEI = "20261224017300_gedaechtnis_loesungen_1225", hin = readFileSync(`supabase/migrations/${DATEI}.sql`, "utf8"), her = readFileSync(`supabase/rollback/${DATEI}_inverse.sql`, "utf8");
let db; const echt = alleLoesungen();
const rpc = (wer) => (name, args) => als(db, wer, () => db.query(`select public.${name}(${Object.keys(args).map((k, i) => `${k} => $${i + 1}`).join(", ")}) r`, Object.values(args).map((v) => (v !== null && typeof v === "object" ? JSON.stringify(v) : v)))).then((x) => x.rows[0].r);
const code = (p) => p.then(() => "ok", (e) => e.code), legen = (wert, stand = 0, wer = "tom") => rpc(wer)("josan_gedaechtnis_schreiben", { p_art: "loesungen", p_wert: wert, p_stand: stand, p_leeren: false });
const koerper = async () => (await db.query("select proname, md5(prosrc) h from pg_proc where proname like 'josan_gedaechtnis%' order by 1")).rows;
beforeAll(async () => {
  db = await weltAufbauen({ ohne: [`${DATEI}.sql`, "20261224017600_gedaechtnis_geprueft_1225.sql"] });
  await db.query("insert into public.app_config (key, value) values ('read_from', '{\"josan.gedaechtnis\":\"ein\"}') on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value");
  loesungenSetzen(["a", "b"].map((id) => ({ id, ursache: "zusage", recht: null, haupt: id === "a", knopf: () => id, kurz: id, wirkung: () => "W.", porte: id, einzeln: true })));
}, 600000);
afterAll(async () => { dossierSetzen(null); loesungenSetzen(echt); speicherSetzen(); await db?.close(); });

describe("20261224017300", () => {
  it("vorher unbekannt, danach da ; zweimal hin geht ; zurück stellt die alten Türen wieder her", async () => {
    const alt = await koerper(); expect(await code(legen([]))).toBe("22023"); await db.exec(hin); await db.exec(hin); expect(await legen([{ id: "chefin~zusage~a~b", n: 1, am: "t" }])).toEqual({ stand: 1 });
    await db.exec(her); expect(await koerper()).toEqual(alt); expect(await code(legen([]))).toBe("22023"); await db.exec(hin);
  });
  it("nur Nummern und eine Zahl ; ein Name, ein fremdes Feld, zu viele Zeilen oder ein alter Stand werden abgelehnt", async () => {
    for (const w of [[{ id: "chefin~zusage~Anna Muster", n: 1 }], [{ id: "a~b~c~d", n: 0 }], [{ id: "a~b~c~d", n: 1, wer: "x" }], ["x"], Array.from({ length: 201 }, (_, i) => ({ id: `a~b~${i}`, n: 1 }))]) expect(await code(legen(w))).toBe("22023");
    expect(await code(legen([], 7))).toBe("PT409"); expect(await code(legen([], 0, null))).toBe("42501");
    expect(await code(rpc("tom")("josan_gedaechtnis_schreiben", { p_art: "favoriten", p_wert: ["Wer fehlt morgen?"], p_stand: 0, p_leeren: false }))).toBe("ok");
  });
  it("der echte Client : drei Drücke liegen auf dem Konto, ein anderes Konto sieht nichts, « Vergessen » leert", async () => {
    dossierSetzen(true); speicherSetzen({ rpc: rpc("tom"), kontoAn: () => true }); const wer = { drole: "chefin", id: KONTEN.tom.sub, jetzt: new Date() }, dinge = [{ id: "schicht:0-1" }];
    for (let i = 0; i < 3; i += 1) druckMerken(druckPlan({ ursache: "zusage", loesung: "b", dinge, wer }), wer); await speicherWarten(); const lies = (w) => rpc(w)("josan_gedaechtnis_lesen", { p_art: "loesungen" });
    expect((await lies("tom")).wert).toMatchObject([{ id: "chefin~zusage~a~b", n: 3 }]); expect(merkzettel(wer)).toHaveLength(1); await speicherWarten();   // eine Verbindung im Prüfstand: erst fertig lesen, dann das andere Konto
    expect((await lies(Object.keys(KONTEN).find((k) => k !== "tom"))).wert).toEqual([]);
    druckVergessen({ ursache: "zusage", dinge, wer }); await speicherWarten(); expect((await lies("tom")).wert).toEqual([]);
  });
});
